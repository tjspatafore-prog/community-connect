import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { secrets } from "base44:runtime";
import { sendDonationConfirmationEmail } from "../../shared/donationEmail.ts";
import { recordAuditEvent } from "../../shared/audit.ts";

// Manual Stripe webhook signature verification (no external dep).
async function verifyStripeSignature(rawBody: string, sigHeader: string | null, secret: string) {
  if (!sigHeader || !secret) return null;
  const parts: Record<string, string> = {};
  for (const piece of sigHeader.split(",")) {
    const [k, v] = piece.split("=");
    if (k && v) parts[k.trim()] = v.trim();
  }
  const t = parts.t;
  const v1 = parts.v1;
  if (!t || !v1) return null;

  // reject stale timestamps (>5 min) to prevent replay
  const ageMs = Math.abs(Date.now() - Number(t) * 1000);
  if (ageMs > 5 * 60 * 1000) return null;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${rawBody}`));
  const expected = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  // timing-safe-ish comparison
  if (expected.length !== v1.length) return null;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ v1.charCodeAt(i);
  if (diff !== 0) return null;

  try {
    return JSON.parse(rawBody);
  } catch {
    return null;
  }
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const sig = req.headers.get("stripe-signature");
    const raw = await req.text();
    const secret = secrets.get("STRIPE_WEBHOOK_SIGNING_SECRET");

    const event = await verifyStripeSignature(raw, sig, secret || "");
    if (!event) {
      return Response.json({ error: "Invalid signature" }, { status: 400 });
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const md = session.metadata || {};
      const amount = (session.amount_total || 0) / 100;
      const isMonthly = session.mode === "subscription";

      const donorEmail = String(md.donor_email || session.customer_details?.email || "")
        .trim()
        .toLowerCase();

      // Idempotency: Stripe retries deliveries, so an event that already became a
      // donation record must not create a second one.
      const seen = await base44.asServiceRole.entities.Donation
        .filter({ stripe_event_id: event.id })
        .catch(() => []);
      const seenRows = Array.isArray(seen) ? seen : (seen && (seen as any).items) || [];
      if (seenRows.length > 0) {
        return Response.json({ received: true, duplicate: true });
      }

      try {
        await base44.asServiceRole.entities.Donation.create({
          donor_name: md.donor_name || "Anonymous",
          donor_email: donorEmail,
          amount,
          type: md.type || "donation",
          frequency: isMonthly ? "monthly" : "one_time",
          child_id: md.child_id || "",
          campaign_id: md.campaign_id || "",
          cover_fee: md.cover_fee === "true",
          message: md.message || "",
          source: md.source || "",
          status: "completed",
          refunded_amount: 0,
          stripe_session_id: session.id || "",
          stripe_payment_intent: session.payment_intent || "",
          stripe_event_id: event.id,
        });
      } catch (e) {
        console.error("Donation record failed:", e);
      }

      // Audit trail: record the payment that cleared, without donor details.
      await recordAuditEvent(base44, {
        actor_email: "",
        actor_role: "stripe",
        action: "donation_recorded",
        category: "payment",
        target_type: md.type || "donation",
        target_id: md.child_id || md.campaign_id || md.gift_id || "",
        target_label: md.child_id || md.campaign_id || md.gift_id || "General fund",
        outcome: "success",
        details: `${isMonthly ? "monthly" : "one-time"} · $${amount.toFixed(2)}`,
      });

      // bump campaign total
      if (md.campaign_id) {
        try {
          const camp = await base44.asServiceRole.entities.Campaign.get(md.campaign_id);
          if (camp) {
            await base44.asServiceRole.entities.Campaign.update(md.campaign_id, {
              raised_amount: (camp.raised_amount || 0) + amount,
            });
          }
        } catch (e) {
          console.error("Campaign update failed:", e);
        }
      }

      // mark child sponsored for monthly sponsorships
      if (md.type === "sponsorship" && md.child_id && isMonthly) {
        try {
          await base44.asServiceRole.entities.Child.update(md.child_id, { is_sponsored: true });
        } catch (e) {
          console.error("Child update failed:", e);
        }

        // create sponsorship record + invite sponsor to register for the portal
        try {
          const sponsorEmail = String(md.donor_email || session.customer_details?.email || "")
            .trim()
            .toLowerCase();
          if (sponsorEmail) {
            await base44.asServiceRole.entities.Sponsorship.create({
              sponsor_email: sponsorEmail,
              sponsor_name: md.donor_name || "",
              child_id: md.child_id,
              status: "active",
              started_date: new Date().toISOString(),
              stripe_subscription_id: session.subscription || "",
            });
            // Confirmation email with portal instructions is sent below for all donation types
          }
        } catch (e) {
          console.error("Sponsorship/invite failed:", e);
        }
      }

      // send a digital honor card for gift-in-honor purchases
      if (md.type === "gift" && md.honor === "true" && md.honor_email) {
        try {
          const giftName = md.gift_title || "your gift";
          const cardBody = `Hi ${md.honor_name || "friend"},\n\n${md.donor_name || "Someone"} gave ${giftName} in your honor through DEGCA — a gift that helps children discover and maximize their God-given potential.\n\n${md.honor_occasion ? "Occasion: " + md.honor_occasion + "\n\n" : ""}${md.message ? "A note from them: " + md.message + "\n\n" : ""}With love,\nThe DEGCA Team`;
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: md.honor_email,
            subject: "A gift was given in your honor — DEGCA",
            body: cardBody,
          });
        } catch (e) {
          console.error("Honor card email failed:", e);
        }
      }

      // Send personalized confirmation email for ALL donations
      // (Claude-generated body + editable header/footer from Content Editor)
      try {
        await sendDonationConfirmationEmail(base44, secrets, { md, amount, isMonthly, session });
      } catch (e) {
        console.error("Confirmation email failed:", e);
      }
    }

    // Refunds and partial refunds: keep the donation record truthful so receipts
    // and the donor ledger never count money that was returned.
    if (event.type === "charge.refunded") {
      const charge = event.data.object;
      const paymentIntent = charge.payment_intent || "";
      const refundedAmount = (charge.amount_refunded || 0) / 100;
      const fullyRefunded = charge.refunded === true;

      if (paymentIntent) {
        try {
          const found = await base44.asServiceRole.entities.Donation
            .filter({ stripe_payment_intent: paymentIntent })
            .catch(() => []);
          const rows = Array.isArray(found) ? found : (found && (found as any).items) || [];

          for (const row of rows) {
            await base44.asServiceRole.entities.Donation.update(row.id, {
              status: fullyRefunded ? "refunded" : row.status || "completed",
              refunded_amount: refundedAmount,
            });
          }

          await recordAuditEvent(base44, {
            actor_email: "",
            actor_role: "stripe",
            action: "refund_recorded",
            category: "payment",
            target_type: "donation",
            target_id: rows[0]?.id || "",
            outcome: rows.length ? "success" : "failure",
            details: rows.length
              ? `${fullyRefunded ? "full" : "partial"} refund · $${refundedAmount.toFixed(2)}`
              : "Refund received for a charge with no matching donation record",
          });
        } catch (e) {
          console.error("Refund reconciliation failed:", e);
        }
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("stripeWebhook error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}