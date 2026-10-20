import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from "base44:runtime";

// Opens the Stripe billing portal for the signed-in sponsor.
// The email always comes from the verified session, never from the request,
// so nobody can open another person's billing account.

const ALLOWED_ORIGIN_HOSTS = ["degca.org", "www.degca.org", "degca.base44.app"];
const FALLBACK_ORIGIN = "https://degca.org";

function resolveReturnUrl(req, clientReturnUrl, allowedEmail) {
  try {
    const url = new URL(String(clientReturnUrl || ""));
    const host = url.hostname.toLowerCase();
    const trusted =
      ALLOWED_ORIGIN_HOSTS.includes(host) || host.endsWith(".base44.app") || host === "localhost";
    if (trusted && url.pathname === "/portal") return `${url.origin}/portal`;
  } catch (e) {}
  try {
    const headerUrl = req.headers.get("x-base44-app-url");
    if (headerUrl) return `${new URL(headerUrl).origin}/portal`;
  } catch (e) {}
  return `${FALLBACK_ORIGIN}/portal`;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || !user.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const returnUrl = resolveReturnUrl(req, body?.return_url, user.email);

    const key = secrets.get("STRIPE_API_KEY_DEGCA");
    if (!key) {
      console.error("STRIPE_API_KEY_DEGCA not set");
      return Response.json({ error: "Payments not configured" }, { status: 500 });
    }

    // Prefer the customer id we stored with the sponsorship; fall back to a
    // Stripe lookup by the signed-in user's own email.
    let customerId = "";
    try {
      const sponsorships = await base44.asServiceRole.entities.Sponsorship.filter(
        { sponsor_email: String(user.email).toLowerCase() },
        "-created_date",
        5
      );
      customerId = sponsorships.find((s) => s.stripe_customer_id)?.stripe_customer_id || "";
    } catch (e) {}

    const headers = {
      Authorization: `Bearer ${key}`,
      "Stripe-Version": "2025-10-29.clover",
    };

    if (!customerId) {
      const custRes = await fetch(
        `https://api.stripe.com/v1/customers?email=${encodeURIComponent(user.email)}&limit=1`,
        { headers }
      );
      const custData = await custRes.json();
      customerId = custData?.data?.[0]?.id || "";
    }

    if (!customerId) {
      return Response.json({ error: "No billing account found for this email." }, { status: 404 });
    }

    const params = new URLSearchParams();
    params.append("customer", customerId);
    params.append("return_url", returnUrl);

    const res = await fetch("https://api.stripe.com/v1/billing_portal/sessions", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/x-www-form-urlencoded", "Idempotency-Key": crypto.randomUUID() },
      body: params,
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("Billing portal error:", JSON.stringify(data));
      return Response.json({ error: data?.error?.message || "Stripe error" }, { status: 400 });
    }

    return Response.json({ url: data.url });
  } catch (error) {
    console.error("createBillingPortalSession error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}