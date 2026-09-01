import { secrets } from "base44:runtime";

export default async function(req: Request): Promise<Response> {
  try {
    const body = await req.json().catch(() => ({}));
    const email = body?.email;
    const return_url = body?.return_url || "https://degca.base44.app/portal";
    if (!email) return Response.json({ error: "Missing email" }, { status: 400 });

    const key = secrets.get("STRIPE_API_KEY_DEGCA");
    if (!key) {
      console.error("STRIPE_API_KEY_DEGCA not set");
      return Response.json({ error: "Payments not configured" }, { status: 500 });
    }

    const headers = {
      Authorization: `Bearer ${key}`,
      "Stripe-Version": "2025-10-29.clover",
    };

    // Look up the Stripe customer by email.
    const custRes = await fetch(
      `https://api.stripe.com/v1/customers?email=${encodeURIComponent(email)}&limit=1`,
      { headers }
    );
    const custData = await custRes.json();
    const customer = custData?.data?.[0];
    if (!customer) {
      return Response.json({ error: "No billing account found for this email." }, { status: 404 });
    }

    const params = new URLSearchParams();
    params.append("customer", customer.id);
    params.append("return_url", return_url);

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