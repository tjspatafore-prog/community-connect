import { useEffect } from "react";

const DEFAULT_TITLE = "DEGCA — David E. Gregory Christian Academy";
const DEFAULT_DESC =
  "Sponsor a child in Ghana, give to the education fund, or start a campaign with the David E. Gregory Christian Academy (DEGCA). Help children discover and maximize their God-given potential.";
const DEFAULT_IMAGE =
  "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/bc3480a6c_RaisingaKingdomGeneration1.png";

/**
 * Head-management hook — sets document.title, Open Graph / Twitter Card meta
 * tags, the canonical URL, and optional JSON-LD structured data for the
 * current page, restoring defaults on unmount.
 *
 * Props:
 *  - title, description, image: page-specific meta
 *  - canonical: explicit canonical URL (defaults to the current path, query stripped)
 *  - jsonLd: a single object or array of JSON-LD objects injected as
 *    <script type="application/ld+json"> blocks (cleared on unmount/change)
 */
export function useMetaTags({ title, description, image, canonical, jsonLd } = {}) {
  useEffect(() => {
    const ensureMeta = (attr, key, content) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    const ensureLink = (rel, href) => {
      let el = document.head.querySelector(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement("link");
        el.setAttribute("rel", rel);
        document.head.appendChild(el);
      }
      el.setAttribute("href", href);
    };

    const clearJsonLd = () => {
      document.head
        .querySelectorAll('script[type="application/ld+json"][data-seo]')
        .forEach((el) => el.remove());
    };

    const setJsonLd = (blocks) => {
      clearJsonLd();
      blocks.forEach((data, i) => {
        const el = document.createElement("script");
        el.type = "application/ld+json";
        el.setAttribute("data-seo", `seo-${i}`);
        el.textContent = JSON.stringify(data);
        document.head.appendChild(el);
      });
    };

    const t = title || DEFAULT_TITLE;
    const d = description || DEFAULT_DESC;
    const img = image || DEFAULT_IMAGE;
    const canon =
      canonical ||
      (typeof window !== "undefined"
        ? window.location.origin + window.location.pathname
        : undefined);

    document.title = t;
    ensureMeta("name", "description", d);
    ensureMeta("property", "og:title", t);
    ensureMeta("property", "og:description", d);
    ensureMeta("property", "og:image", img);
    ensureMeta("property", "og:type", "website");
    ensureMeta("property", "og:site_name", "DEGCA — David E. Gregory Christian Academy");
    if (canon) {
      ensureMeta("property", "og:url", canon);
      ensureLink("canonical", canon);
    }
    ensureMeta("name", "twitter:card", "summary_large_image");
    ensureMeta("name", "twitter:title", t);
    ensureMeta("name", "twitter:description", d);
    ensureMeta("name", "twitter:image", img);

    if (jsonLd) {
      setJsonLd(Array.isArray(jsonLd) ? jsonLd : [jsonLd]);
    } else {
      clearJsonLd();
    }

    return () => {
      document.title = DEFAULT_TITLE;
      ensureMeta("name", "description", DEFAULT_DESC);
      ensureMeta("property", "og:title", DEFAULT_TITLE);
      ensureMeta("property", "og:description", DEFAULT_DESC);
      ensureMeta("property", "og:image", DEFAULT_IMAGE);
      ensureMeta("name", "twitter:title", DEFAULT_TITLE);
      ensureMeta("name", "twitter:description", DEFAULT_DESC);
      ensureMeta("name", "twitter:image", DEFAULT_IMAGE);
      clearJsonLd();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, image, canonical, jsonLd ? JSON.stringify(jsonLd) : null]);
}