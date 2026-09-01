import { secrets } from "base44:runtime";

const PRODUCT_NAMES = {
  sponsorship: "Child Sponsorship — DEGCA",
  campaign: "Campaign Gift — DEGCA",
  donation: "One-Time Gift — DEGCA",
  gift: "Gift Catalog — DEGCA",
};

export default async function(req: Request): Promise<Response> {
  try {
    const body = await req.json();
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
    } = body;

    const total = Number(amount);
    if (!total || total < 1) {
      return Response.json({ error: "Invalid amount" }, { status: 400 });
    }

    const unitAmount = Math.round(total * 100);
    const isMonthly = frequency === "monthly";
    const appId = Deno.env.get("BASE44_APP_ID");
    const key = secrets.get("STRIPE_API_KEY_DEGCA");
    if (!key) {
      console.error("STRIPE_API_KEY_DEGCA not set");
      return Response.json({ error: "Payments not configured" }, { status: 500 });
    }

    const safePath = (return_path || "/donate").startsWith("/") ? return_path || "/donate" : "/donate";
    const successUrl = `${origin}${safePath}?donation=success`;
    const cancelUrl = `${origin}${safePath}?donation=cancelled`;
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

    if (donor_email) params.append("customer_email", String(donor_email));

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
    if (donor_email) params.append("metadata[donor_email]", String(donor_email).slice(0, 500));
    if (message) params.append("metadata[message]", String(message).slice(0, 500));
    params.append("metadata[cover_fee]", cover_fee ? "true" : "false");
    params.append("metadata[frequency]", isMonthly ? "monthly" : "one_time");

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
      return Response.json({ error: data?.error?.message || "Stripe error" }, { status: 400 });
    }

    return Response.json({ url: data.url, id: data.id });
  } catch (error) {
    console.error("createCheckoutSession error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}