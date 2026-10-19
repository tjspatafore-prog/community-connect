import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, RefreshCw, AlertCircle } from "lucide-react";
import OverviewCards from "./analytics/OverviewCards";
import PageBreakdown from "./analytics/PageBreakdown";
import ConversionPanel from "./analytics/ConversionPanel";
import TrendCharts from "./analytics/TrendCharts";

export default function AnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await base44.functions.invoke("getAnalytics", {});
      if (res?.data?.error) throw new Error(res.data.error);
      setData(res.data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Could not load analytics");
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  if (loading && !data) {
    return <div className="py-20 grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;
  }
  if (error) {
    return (
      <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
        <AlertCircle className="w-9 h-9 text-destructive mx-auto mb-3" />
        <p className="font-heading text-xl mb-2">Could not load analytics</p>
        <p className="text-muted-foreground text-sm mb-4">{error}</p>
        <button onClick={fetchAnalytics} className="btn-warm">Try again</button>
      </div>
    );
  }
  if (!data) return null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {lastUpdated ? `Last updated ${lastUpdated.toLocaleTimeString()}` : "Live data"} · Auto-refreshed every 30 min
        </p>
        <button onClick={fetchAnalytics} disabled={loading} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-xs font-600 hover:bg-secondary/70 disabled:opacity-50">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>
      <OverviewCards data={data} />
      <TrendCharts trends={data.trends} />
      <PageBreakdown data={data} />
      <ConversionPanel data={data} />
    </div>
  );
}