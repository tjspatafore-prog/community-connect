import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { getStoredUtm } from "@/lib/utm";

function getSessionId() {
  try {
    let id = sessionStorage.getItem("degca_session_id");
    if (!id) {
      id = (crypto.randomUUID?.() || String(Date.now() + Math.random()));
      sessionStorage.setItem("degca_session_id", id);
    }
    return id;
  } catch {
    return String(Date.now() + Math.random());
  }
}

export default function PageTracker() {
  const location = useLocation();

  useEffect(() => {
    const utm = getStoredUtm();
    const sessionId = getSessionId();
    base44.functions.invoke("trackPageView", {
      path: location.pathname,
      referrer: document.referrer || "",
      session_id: sessionId,
      utm_source: utm.utm_source,
      utm_medium: utm.utm_medium,
      utm_campaign: utm.utm_campaign,
    }).catch(() => {});
  }, [location.pathname]);

  return null;
}