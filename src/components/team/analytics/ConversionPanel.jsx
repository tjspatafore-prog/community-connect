import React from "react";
import { Baby, Mail, Users, Heart } from "lucide-react";

export default function ConversionPanel({ data }) {
  const donationTypes = data.donations?.by_type || [];
  const campaigns = data.campaigns || [];
  const totalRaised = campaigns.reduce((s, c) => s + (c.raised || 0), 0);

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="rounded-2xl bg-card border border-border p-5">
        <p className="font-heading text-sm font-600 mb-4">Donations by Type (30 days)</p>
        {donationTypes.length > 0 ? (
          <div className="space-y-3">
            {donationTypes.map((d) => (
              <div key={d.type} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-600 capitalize">{d.type}</p>
                  <p className="text-xs text-muted-foreground">{d.count} donations</p>
                </div>
                <p className="font-heading text-lg font-600 text-accent">${(d.total || 0).toLocaleString()}</p>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-muted-foreground text-center py-8">No donations in the last 30 days.</p>}
      </div>

      <div className="rounded-2xl bg-card border border-border p-5">
        <p className="font-heading text-sm font-600 mb-4">Campaign Performance</p>
        {campaigns.length > 0 ? (
          <div className="space-y-3">
            {campaigns.map((c) => (
              <div key={c.status} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-600 capitalize">{c.status}</p>
                  <p className="text-xs text-muted-foreground">{c.count} campaigns</p>
                </div>
                <p className="font-heading text-lg font-600 text-olive">${(c.raised || 0).toLocaleString()}</p>
              </div>
            ))}
            <div className="pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">Total raised across all campaigns</p>
              <p className="font-heading text-xl font-600">${totalRaised.toLocaleString()}</p>
            </div>
          </div>
        ) : <p className="text-sm text-muted-foreground text-center py-8">No campaign data yet.</p>}
      </div>

      <div className="rounded-2xl bg-card border border-border p-5 lg:col-span-2">
        <p className="font-heading text-sm font-600 mb-4">Engagement & Conversions</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <Metric icon={Baby} label="New Sponsorships" value={data.sponsorships?.new_this_month || 0} sub="last 30 days" color="text-accent" />
          <Metric icon={Mail} label="New Newsletter" value={data.newsletter?.new_this_month || 0} sub="last 30 days" color="text-olive" />
          <Metric icon={Users} label="New Volunteers" value={data.volunteers?.new_this_month || 0} sub="last 30 days" color="text-accent" />
          <Metric icon={Heart} label="Approved Prayers" value={data.prayers?.approved || 0} sub="total" color="text-olive" />
          <Metric icon={Heart} label="Pending Prayers" value={data.prayers?.pending || 0} sub="awaiting review" color="text-destructive" />
        </div>
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="text-center">
      <Icon className={`w-5 h-5 ${color} mx-auto mb-1.5`} />
      <p className="font-heading text-2xl font-600">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      <p className="text-[10px] text-muted-foreground/70">{sub}</p>
    </div>
  );
}