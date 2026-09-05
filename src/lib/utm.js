// UTM / ad-attribution capture.
// Stores first-touch UTM parameters in localStorage so conversions can be
// attributed back to the campaign that brought the visitor in.

const KEY = "degca_utm_first";
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
];

/**
 * Reads UTM params from the current URL and stores them as first-touch
 * attribution. If UTM params are present, they're saved only when no prior
// attribution exists (first-touch). Call once on app load.
 */
export function captureUtm() {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = {};
    UTM_KEYS.forEach((k) => {
      const v = params.get(k);
      if (v) utm[k] = v;
    });
    if (Object.keys(utm).length) {
      if (!localStorage.getItem(KEY)) {
        localStorage.setItem(KEY, JSON.stringify(utm));
      }
    }
  } catch {
    // localStorage may be unavailable — fail silently
  }
}

/** Returns the stored first-touch UTM params (empty object if none). */
export function getStoredUtm() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}