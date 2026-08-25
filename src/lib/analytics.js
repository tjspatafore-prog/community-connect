// Google Analytics 4 event helper.
// The gtag script is loaded in index.html. This wrapper is a no-op until
// the user replaces G-XXXXXXXXXX with their real GA4 Measurement ID.
export function trackEvent(eventName, params = {}) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
  }
}