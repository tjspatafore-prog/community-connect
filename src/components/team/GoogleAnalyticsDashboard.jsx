import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, RefreshCw, Eye, Users, MousePointerClick, Percent, Clock, Globe, Smartphone, Monitor, Tablet, TrendingUp, ExternalLink } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function GoogleAnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchGA = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await base44.functions.invoke("getGoogleAnalytics", {});
      if (res?.data?.error) throw new Error(res.data.error);
      setData(res.data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Failed to load Google Analytics data");
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchGA(); }, [fetchGA]);

  if (loading && !data) {
    return (
      <div className="py-20 grid place-items-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
        <p className="text-muted-foreground text-sm mt-3">Fetching Google Analytics data…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40 max-w-md mx-auto">
        <p className="font-heading text-xl mb-2 text-destructive">Could not load Google Analytics</p>
        <p className="text-muted-foreground text-sm mb-4">{error}</p>
        <button onClick={fetchGA} className="btn-warm !py-2.5 !px-5 !text-sm"><RefreshCw className="w-4 h-4" /> Try again</button>
      </div>
    );
  }

  if (!data) return null;

  const fmt = (n) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return (n / 1000).toFixed(1) + "K";
    return Math.round(n).toLocaleString();
  };

  const fmtDuration = (s) => {
    const mins = Math.floor(s / 60);
    const secs = Math.round(s % 60);
    return `${mins}m ${secs}s`;
  };

  const o7 = data.overview_7d || {};
  const o30 = data.overview_30d || {};

  return (
    <div className="space-y-6">
      {/* Status bar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="text-xs text-muted-foreground">
          {lastUpdated ? `Last updated ${lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · Powered by Google Analytics` : "Powered by Google Analytics"}
        </p>
        <button onClick={fetchGA} disabled={loading} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-xs font-600 hover:bg-secondary/70 disabled:opacity-50">
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />} Refresh
        </button>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard icon={Users} label="Users (7 days)" value={fmt(o7.users || 0)} sub={`${fmt(o7.new_users || 0)} new users`} />
        <MetricCard icon={MousePointerClick} label="Sessions (7 days)" value={fmt(o7.sessions || 0)} sub={`${fmt(o30.sessions || 0)} in 30 days`} />
        <MetricCard icon={Eye} label="Page Views (7 days)" value={fmt(o7.pageviews || 0)} sub={`${fmt(o30.pageviews || 0)} in 30 days`} />
        <MetricCard icon={Percent} label="Bounce Rate" value={`${(o7.bounce_rate || 0).toFixed(1)}%`} sub={`Avg session: ${fmtDuration(o7.avg_session_duration || 0)}`} />
      </div>

      {/* 30-day trend chart */}
      {(data.daily_trend || []).length > 0 && (
        <div className="rounded-[1.5rem] bg-card border border-border p-5 sm:p-6">
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-700 mb-4 flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5 text-accent" /> Daily Traffic (30 days)
          </p>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.daily_trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(d) => d ? d.slice(5) : ""} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: "12px" }} />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line type="monotone" dataKey="users" stroke="#E67E22" strokeWidth={2} dot={false} name="Users" />
              <Line type="monotone" dataKey="sessions" stroke="#4A5D23" strokeWidth={2} dot={false} name="Sessions" />
              <Line type="monotone" dataKey="pageviews" stroke="#8B4513" strokeWidth={2} dot={false} name="Page Views" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Top pages + Top sources */}
      <div className="grid lg:grid-cols-2 gap-5">
        <PanelTable title="Top Pages (30 days)" icon={Eye} rows={(data.top_pages || []).map(p => [p.title || p.path || "(unknown)", fmt(p.views), fmt(p.users)])} headers={["Page", "Views", "Users"]} />
        <PanelTable title="Top Traffic Sources (30 days)" icon={Globe} rows={(data.top_sources || []).map(s => [s.source || "(direct)", fmt(s.sessions), fmt(s.users)])} headers={["Source", "Sessions", "Users"]} />
      </div>

      {/* Countries + Devices */}
      <div className="grid lg:grid-cols-2 gap-5">
        <PanelTable title="Top Countries (30 days)" icon={Globe} rows={(data.top_countries || []).map(c => [c.country, fmt(c.users), fmt(c.sessions)])} headers={["Country", "Users", "Sessions"]} />
        <DeviceBreakdown devices={data.top_devices || []} />
      </div>

      {/* Link to GA dashboard */}
      <div className="text-center pt-2">
        <a href="https://analytics.google.com" target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline font-600">
          Open Google Analytics <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="rounded-2xl bg-card border border-border p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-accent/12 grid place-items-center">
          <Icon className="w-4 h-4 text-accent" />
        </div>
      </div>
      <p className="font-heading text-2xl font-600 leading-none mb-1">{value}</p>
      <p className="text-xs font-600 text-foreground">{label}</p>
      <p className="text-[11px] text-muted-foreground mt-0.5">{sub}</p>
    </div>
  );
}

function PanelTable({ title, icon: Icon, rows, headers }) {
  return (
    <div className="rounded-[1.5rem] bg-card border border-border p-5 sm:p-6">
      <p className="text-xs uppercase tracking-wider text-muted-foreground font-700 mb-4 flex items-center gap-2">
        <Icon className="w-3.5 h-3.5 text-accent" /> {title}
      </p>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">No data yet.</p>
      ) : (
        <div className="space-y-1">
          <div className="grid grid-cols-3 gap-2 text-[10px] uppercase tracking-wider text-muted-foreground font-600 pb-1.5 border-b border-border/50">
            <span>{headers[0]}</span>
            <span className="text-right">{headers[1]}</span>
            <span className="text-right">{headers[2]}</span>
          </div>
          {rows.map((row, i) => (
            <div key={i} className="grid grid-cols-3 gap-2 text-sm py-1.5 border-b border-border/30 last:border-0">
              <span className="truncate font-500" title={row[0]}>{row[0]}</span>
              <span className="text-right font-600">{row[1]}</span>
              <span className="text-right text-muted-foreground">{row[2]}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DeviceBreakdown({ devices }) {
  const icons = { mobile: Smartphone, desktop: Monitor, tablet: Tablet };
  const total = devices.reduce((sum, d) => sum + (d.users || 0), 0);
  return (
    <div className="rounded-[1.5rem] bg-card border border-border p-5 sm:p-6">
      <p className="text-xs uppercase tracking-wider text-muted-foreground font-700 mb-4 flex items-center gap-2">
        <Smartphone className="w-3.5 h-3.5 text-accent" /> Device Breakdown (30 days)
      </p>
      {devices.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">No data yet.</p>
      ) : (
        <div className="space-y-3">
          {devices.map((d, i) => {
            const Icon = icons[d.device] || Monitor;
            const pct = total > 0 ? ((d.users / total) * 100).toFixed(1) : 0;
            return (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-600 flex items-center gap-2 capitalize">
                    <Icon className="w-4 h-4 text-muted-foreground" /> {d.device}
                  </span>
                  <span className="text-sm text-muted-foreground">{Math.round(d.users || 0).toLocaleString()} users · {pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}