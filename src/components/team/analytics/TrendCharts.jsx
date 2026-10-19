import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function TrendCharts({ trends }) {
  const daily = (trends?.daily || []).map(d => ({
    date: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    pageViews: d.page_views || 0,
    donations: d.donations || 0,
  }));

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <ChartCard title="Daily Page Views (30 days)">
        {daily.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={6} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }} />
              <Line type="monotone" dataKey="pageViews" stroke="hsl(var(--accent))" strokeWidth={2} dot={false} name="Page Views" />
            </LineChart>
          </ResponsiveContainer>
        ) : <Empty />}
      </ChartCard>
      <ChartCard title="Daily Donations (30 days)">
        {daily.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={6} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))", fontSize: 12 }} />
              <Line type="monotone" dataKey="donations" stroke="hsl(var(--olive))" strokeWidth={2} dot={false} name="Donations ($)" />
            </LineChart>
          </ResponsiveContainer>
        ) : <Empty />}
      </ChartCard>
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="rounded-2xl bg-card border border-border p-5">
      <p className="font-heading text-sm font-600 mb-4">{title}</p>
      {children}
    </div>
  );
}

function Empty() {
  return <p className="text-sm text-muted-foreground text-center py-12">Trend data will appear after the first snapshot runs.</p>;
}