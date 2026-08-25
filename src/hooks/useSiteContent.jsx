import React, { createContext, useContext, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { defaultMap } from "@/lib/contentRegistry";

const Ctx = createContext(null);

export function SiteContentProvider({ children }) {
  const [overrides, setOverrides] = useState({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const rows = await base44.entities.SiteContent.list("-created_date", 500);
        const map = {};
        rows.forEach((r) => { if (r.key) map[r.key] = r.value; });
        if (!cancelled) setOverrides(map);
      } catch (e) {
        // fall back to defaults — site still renders
      }
      if (!cancelled) setLoaded(true);
    })();
    return () => { cancelled = true; };
  }, []);

  const getContent = (key) => {
    const v = overrides[key];
    if (v !== undefined && v !== null && v !== "") return v;
    return defaultMap[key] !== undefined ? defaultMap[key] : "";
  };

  return <Ctx.Provider value={{ getContent, loaded }}>{children}</Ctx.Provider>;
}

export function useSiteContent() {
  const ctx = useContext(Ctx);
  if (!ctx) {
    // Used outside the provider (e.g. standalone auth pages) — defaults only.
    const getContent = (key) => (defaultMap[key] !== undefined ? defaultMap[key] : "");
    return { getContent, loaded: true };
  }
  return ctx;
}