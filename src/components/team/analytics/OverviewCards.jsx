import React from "react";
import { Eye, Baby, DollarSign, Mail } from "lucide-react";

export default function OverviewCards({ data }) {
  const cards = [
    { label: "Page Views Today", value: (data.page_views?.today || 0).toLocaleString(), sub: `${(data.page_views?.this_month || 0).toLocaleString()} this month`, icon: Eye, color: "text-accent" },
    { label: "Active Sponsorships", value: (data.sponsorships?.active || 0).toLocaleString(), sub: `${data.sponsorships?.new_this_month || 0} new this month`, icon: Baby, color: "text-olive" },
    { label: "Donations (30 days)", value: `$${(data.donations?.total_amount || 0).toLocaleString()}`, sub: `${data.donations?.this_week_count || 0} this week`, icon: DollarSign, color: "text-accent" },
    { label: "Newsletter Subscribers", value: (data.newsletter?.total || 0).toLocaleString(), sub: `${data.newsletter?.new_this_month || 0} new this month`, icon: Mail, color: "text-olive" },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((c) => (
        <div key={c.label} className="rounded-2xl bg-card border border-border p-4">
          <c.icon className={`w-5 h-5 ${c.color} mb-2`} />
          <p className="font-heading text-2xl font-600">{c.value}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{c.label}</p>
          <p className="text-[10px] text-muted-foreground/70 mt-1">{c.sub}</p>
        </div>
      ))}
    </div>
  );
}