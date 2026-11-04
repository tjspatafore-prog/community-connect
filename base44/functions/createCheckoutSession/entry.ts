import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from "base44:runtime";
import { recordAuditEvent } from "../../shared/audit.ts";

const PRODUCT_NAMES = {
  sponsorship: "Child Sponsorship — DEGCA",
  campaign: "Campaign Gift — DEGCA",
  donation: "One-Time Gift — DEGCA",
  gift: "Gift Catalog — DEGCA",
};

const ALLOWED_TYPES = ["sponsorship", "campaign", "donation", "gift"];
const ALLOWED_FREQUENCIES = ["one_time", "monthly"];
// Where a gift started, so accounting can categorize it (e.g. PenPal gifts).
const ALLOWED_SOURCES = ["penpal", "portal", "catalog", "campaign", "sponsorship", "website"];
const MIN_AMOUNT = 1;
const MAX_AMOUNT = 50000;

// Only these destinations may receive a donor after checkout, so a crafted
// request cannot bounce a donor to an outside site.
const ALLOWED_ORIGIN_HOSTS = ["degca.org", "www.degca.org", "degca.base44.app"];
const ALLOWED_RETURN_BASES = ["donate", "give", "catalog", "children", "campaigns", "sponsor-a-child", "penpal"];
const FALLBACK_ORIGIN = "https://degca.org";

function round2(value) {
  return Math.round(value * 100) / 100;
}

function calcFee(amount) {
  return round2(amount * 0.029 + 0.3);
}

// The platform sets the app URL header; the browser-supplied origin is only
// accepted when it is the app's own domain or an app platform host.
function resolveOrigin(req, clientOrigin) {
  const candidates = [req.headers.get("x-base44-app-url"), clientOrigin];
  for (const candidate of candidates) {
    try {
      const url = new URL(String(candidate || ""));
      const host = url.hostname.toLowerCase();
      const trusted =
        ALLOWED_ORIGIN_HOSTS.includes(host) ||
        host.endsWith(".base44.app") ||
        host === "localhost" ||
        host === "127.0.0.1";
      if (url.protocol === "https:" || host === "localhost" || host === "127.0.0.1") {
        if (trusted) return url.origin;
      }
    } catch (e) {}
  }
  return FALLBACK_ORIGIN;
}

// Same-app path only: a leading slash, at most two safe segments, no protocol.
function safeReturnPath(raw) {
  const bare = String(raw || "").split("?")[0].split("#")[0];
  if (!/^\/[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)?$/.test(bare)) return "/donate";
  const base = bare.split("/")[1];
  return ALLOWED_RETURN_BASES.includes(base) ? bare : "/donate";
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const {
      amount,
      type = "donation",
      frequency = "one_time",
      child_id,
      campaign_id,
      gift_id,
      gift_title,
      honor,
      honor_name,
      honor_email,
      honor_occasion,
      donor_name,
      donor_email,
      message,
      cover_fee,
      origin,
      return_path,
      source,
    } = body;

    const isMonthly = frequency === "monthly";
    let total = Number(amount);
    let rejectReason = "";

    if (!ALLOWED_TYPES.includes(type)) rejectReason = "Unsupported payment type";
    else if (!ALLOWED_FREQUENCIES.includes(frequency)) rejectReason = "Unsupported payment frequency";
    else if (!Number.isFinite(total)) rejectReason = "Invalid amount";

    // Gift catalog: the price comes from the catalog record, not the browser.
    if (!rejectReason && type === "gift") {
      let gift = null;
      try {
        gift = await base44.asServiceRole.entities.Gift.get(gift_id);
      } catch (e) {}
      if (!gift || !Number(gift.price)) {
        rejectReason = "Gift not found";
      } else {
        const expected = cover_fee ? round2(Number(gift.price) + calcFee(Number(gift.price))) : Number(gift.price);
        if (Math.abs(round2(total) - expected) > 0.01) rejectReason = "Amount does not match the gift price";
      }
    }

    // Sponsorship: the monthly rate is taken from the child's record, so a
    // sponsorship cannot be started below the real sponsorship amount.
    if (!rejectReason && type === "sponsorship") {
      let child = null;
      try {
        child = child_id ? await base44.asServiceRole.entities.Child.get(child_id) : null;
      } catch (e) {}
      if (!child) {
        rejectReason = "Child not found";
      } else {
        const rate = Number(child.sponsorship_amount) || 39;
        const base = cover_fee ? round2(total - calcFee(total)) : total;
        if (base < rate - 0.01) rejectReason = "Amount is below the sponsorship amount";
        else if (base > MAX_AMOUNT) rejectReason = "Amount is too large";
      }
    }

    if (!rejectReason && type === "campaign") {
      let campaign = null;
      try {
        campaign = campaign_id ? await base44.asServiceRole.entities.Campaign.get(campaign_id) : null;
      } catch (e) {}
      if (!campaign) rejectReason = "Campaign not found";
    }

    if (!rejectReason && (total < MIN_AMOUNT || total > MAX_AMOUNT)) {
      rejectReason = "Amount is outside the allowed range";
    }

    const actor = await base44.auth.me().catch(() => null);

    if (rejectReason) {
      await recordAuditEvent(base44, {
        actor_email: actor?.email || "",
        actor_name: actor?.full_name || "",
        actor_role: actor?.role || "visitor",
        action: "checkout_rejected",
        category: "payment",
        target_type: type,
        target_id: child_id || campaign_id || gift_id || "",
        target_label: "",
        outcome: "blocked",
        details: rejectReason,
      });
      return Response.json({ error: rejectReason }, { status: 400 });
    }

    const unitAmount = Math.round(total * 100);
    const appId = Deno.env.get("BASE44_APP_ID");
    const key = secrets.get("STRIPE_API_KEY_DEGCA");
    if (!key) {
      console.error("STRIPE_API_KEY_DEGCA not set");
      return Response.json({ error: "Payments not configured" }, { status: 500 });
    }

    const safePath = safeReturnPath(return_path);
    const safeOrigin = resolveOrigin(req, origin);
    const successUrl = `${safeOrigin}${safePath}?donation=success`;
    const cancelUrl = `${safeOrigin}${safePath}?donation=cancelled`;
    const productName = PRODUCT_NAMES[type] || PRODUCT_NAMES.donation;

    const params = new URLSearchParams();
    params.append("mode", isMonthly ? "subscription" : "payment");
    params.append("success_url", successUrl);
    params.append("cancel_url", cancelUrl);
    params.append("payment_method_types[0]", "card");
    params.append("line_items[0][quantity]", "1");
    params.append("line_items[0][price_data][currency]", "usd");
    params.append("line_items[0][price_data][unit_amount]", String(unitAmount));
    params.append("line_items[0][price_data][product_data][name]", productName);
    if (isMonthly) {
      params.append("line_items[0][price_data][recurring][interval]", "month");
    }

    if (donor_email) params.append("customer_email", String(donor_email).trim().slice(0, 320));

    // metadata for tracking + fulfillment
    params.append("metadata[base44_app_id]", appId || "");
    params.append("metadata[type]", type);
    if (child_id) params.append("metadata[child_id]", child_id);
    if (campaign_id) params.append("metadata[campaign_id]", campaign_id);
    if (gift_id) params.append("metadata[gift_id]", gift_id);
    if (gift_title) params.append("metadata[gift_title]", String(gift_title).slice(0, 500));
    params.append("metadata[honor]", honor ? "true" : "false");
    if (honor) {
      if (honor_name) params.append("metadata[honor_name]", String(honor_name).slice(0, 500));
      if (honor_email) params.append("metadata[honor_email]", String(honor_email).slice(0, 500));
      if (honor_occasion) params.append("metadata[honor_occasion]", String(honor_occasion).slice(0, 500));
    }
    if (donor_name) params.append("metadata[donor_name]", String(donor_name).slice(0, 500));
    if (donor_email) params.append("metadata[donor_email]", String(donor_email).trim().slice(0, 500));
    if (message) params.append("metadata[message]", String(message).slice(0, 500));
    params.append("metadata[cover_fee]", cover_fee ? "true" : "false");
    params.append("metadata[frequency]", isMonthly ? "monthly" : "one_time");
    const cleanSource = ALLOWED_SOURCES.includes(String(source || "").toLowerCase()) ? String(source).toLowerCase() : "";
    if (cleanSource) params.append("metadata[source]", cleanSource);

    if (isMonthly) {
      params.append("subscription_data[metadata][base44_app_id]", appId || "");
      params.append("subscription_data[metadata][type]", type);
      if (child_id) params.append("subscription_data[metadata][child_id]", child_id);
      if (campaign_id) params.append("subscription_data[metadata][campaign_id]", campaign_id);
    }

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Stripe-Version": "2025-10-29.clover",
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": crypto.randomUUID(),
      },
      body: params,
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("Stripe checkout error:", JSON.stringify(data));
      await recordAuditEvent(base44, {
        actor_email: actor?.email || "",
        actor_role: actor?.role || "visitor",
        action: "checkout_failed",
        category: "payment",
        target_type: type,
        target_id: child_id || campaign_id || gift_id || "",
        outcome: "failure",
        details: "Stripe refused the session",
      });
      return Response.json({ error: data?.error?.message || "Stripe error" }, { status: 400 });
    }

    await recordAuditEvent(base44, {
      actor_email: actor?.email || "",
      actor_name: actor?.full_name || "",
      actor_role: actor?.role || "visitor",
      action: "checkout_started",
      category: "payment",
      target_type: type,
      target_id: child_id || campaign_id || gift_id || "",
      target_label: productName,
      outcome: "success",
      details: `${isMonthly ? "monthly" : "one-time"} · $${total.toFixed(2)}`,
    });

    return Response.json({ url: data.url, id: data.id });
  } catch (error) {
    console.error("createCheckoutSession error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}