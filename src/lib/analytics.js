// Google Analytics 4 + Google Ads conversion tracking helpers.
// The gtag script is loaded in index.html. Replace G-XXXXXXXXXX with your
// real GA4 Measurement ID and AW-XXXXXXXX with your Google Ads conversion ID.
import { getStoredUtm } from "@/lib/utm";

// Google Ads conversion ID + label for a completed donation/sponsorship.
// Replace these with your real conversion ID/label from Google Ads.
export const ADS_CONVERSION_ID = "AW-XXXXXXXXX";
export const ADS_CONVERSION_LABEL = "donation";

/**
 * Fire a GA4 event with stored UTM attribution merged in.
 */
export function trackEvent(eventName, params = {}) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    const utm = getStoredUtm();
    window.gtag("event", eventName, { ...utm, ...params });
  }
}

/**
 * Fire a Google Ads conversion (for completed donations/sponsorships).
 * Call this on the donation success screen.
 */
export function trackAdConversion(value, currency = "USD") {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", "conversion", {
      send_to: `${ADS_CONVERSION_ID}/${ADS_CONVERSION_LABEL}`,
      value,
      currency,
      transaction_id: crypto.randomUUID?.() || String(Date.now()),
    });
  }
}

/**
 * Fire a GA4 purchase event (standard ecommerce) for completed gifts.
 */
export function trackPurchase({ value, type, frequency, currency = "USD" }) {
  trackEvent("purchase", {
    currency,
    value,
    transaction_id: crypto.randomUUID?.() || String(Date.now()),
    items: [{ item_name: type, item_category: type, price: value, quantity: 1 }],
    item_category: type,
    frequency,
  });
}