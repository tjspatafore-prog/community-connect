import React from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const SECTION_LABELS = {
  home: "Home", children: "Children", donate: "Donate/Give", catalog: "Gift Catalog",
  campaigns: "Campaigns", blog: "Blog", gallery: "Gallery", prayer: "Prayer Wall",
  volunteer: "Volunteer", about: "About", portal: "Sponsor Portal", other: "Other"
};

export default function PageBreakdown({ data }) {
  const sections = data.sections || {};
  const sectionData = Object.entries(sections)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ name: SECTION_LABELS[k] || k, views: v }))
    .sort((a, b) => b.views - a.views);

  const topPages = (data.top_pages || []).slice(0, 12);
  const referrers = (data.top_referrers || []).slice(0, 8);
  const devices = (data.device_breakdown || []);
  const maxDevice = Math.max(...devices.map(d => d.count), 1);

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="rounded-2xl bg-card border border-border p-5">
        <p className="font-heading text-sm font-600 mb-4">Views by Page Section (30 days)</p>
        {sectionData.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={sectionData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={90} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }} />
              <Bar dataKey="views" fill="hsl(var(--accent))" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : <p className="text-sm text-muted-foreground text-center py-12">No page view data yet.</p>}
      </div>

      <div className="rounded-2xl bg-card border border-border p-5">
        <p className="font-heading text-sm font-600 mb-4">Most Viewed Pages (30 days)</p>
        {topPages.length > 0 ? (
          <div className="space-y-2">
            {topPages.map((p, i) => (
              <div key={p.path} className="flex items-center justify-between text-sm">
                <span className="truncate flex-1 mr-2">
                  <span className="text-muted-foreground mr-2">{i + 1}.</span>{p.path}
                </span>
                <span className="font-600 text-accent shrink-0">{p.count}</span>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-muted-foreground text-center py-12">No page view data yet.</p>}
      </div>

      <div className="rounded-2xl bg-card border border-border p-5">
        <p className="font-heading text-sm font-600 mb-4">Top Traffic Sources (30 days)</p>
        {referrers.length > 0 ? (
          <div className="space-y-2">
            {referrers.map((r) => (
              <div key={r.referrer} className="flex items-center justify-between text-sm">
                <span className="truncate flex-1 mr-2 text-muted-foreground">{r.referrer}</span>
                <span className="font-600 shrink-0">{r.count}</span>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-muted-foreground text-center py-12">No referrer data yet.</p>}
      </div>

      <div className="rounded-2xl bg-card border border-border p-5">
        <p className="font-heading text-sm font-600 mb-4">Device Breakdown (7 days)</p>
        {devices.length > 0 ? (
          <div className="space-y-3">
            {devices.map((d) => (
              <div key={d.device_type} className="flex items-center gap-3">
                <span className="text-sm w-20 capitalize">{d.device_type}</span>
                <div className="flex-1 h-6 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full bg-accent rounded-full transition-all" style={{ width: `${(d.count / maxDevice) * 100}%` }} />
                </div>
                <span className="text-sm font-600 w-12 text-right">{d.count}</span>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-muted-foreground text-center py-12">No device data yet.</p>}
      </div>
    </div>
  );
}