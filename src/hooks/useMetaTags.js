import { useEffect } from "react";

const DEFAULT_TITLE = "DEGCA — David E. Gregory Christian Academy";
const DEFAULT_DESC =
  "DEGCA — David E. Gregory Christian Academy. Raising a Kingdom Generation. Sponsor a child, give once, or start a campaign to help children discover and maximize their God-given potential.";
const DEFAULT_IMAGE =
  "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/bc3480a6c_RaisingaKingdomGeneration1.png";

/**
 * Lightweight head-management hook — sets document.title and Open Graph /
 * Twitter Card meta tags for the current page, then restores defaults on
 * unmount so navigating away doesn't leak the previous page's tags.
 */
export function useMetaTags({ title, description, image }) {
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

    const t = title || DEFAULT_TITLE;
    const d = description || DEFAULT_DESC;
    const img = image || DEFAULT_IMAGE;

    document.title = t;
    ensureMeta("name", "description", d);
    ensureMeta("property", "og:title", t);
    ensureMeta("property", "og:description", d);
    ensureMeta("property", "og:image", img);
    ensureMeta("property", "og:type", "website");
    ensureMeta("name", "twitter:card", "summary_large_image");
    ensureMeta("name", "twitter:title", t);
    ensureMeta("name", "twitter:description", d);
    ensureMeta("name", "twitter:image", img);

    return () => {
      document.title = DEFAULT_TITLE;
      ensureMeta("name", "description", DEFAULT_DESC);
      ensureMeta("property", "og:title", DEFAULT_TITLE);
      ensureMeta("property", "og:description", DEFAULT_DESC);
      ensureMeta("property", "og:image", DEFAULT_IMAGE);
      ensureMeta("name", "twitter:title", DEFAULT_TITLE);
      ensureMeta("name", "twitter:description", DEFAULT_DESC);
      ensureMeta("name", "twitter:image", DEFAULT_IMAGE);
    };
  }, [title, description, image]);
}