import React from "react";
import { ChevronDown, FileText, MapPin, Repeat } from "lucide-react";
import { categoryLabel, categoryOf, formatDate } from "@/lib/donorLedger";
import { formatCurrencyCents } from "@/lib/impact";

export default function DonorRow({ donor, profile, expanded, onToggle, onEditAddress, onReceipt }) {
  const initial = (donor.name || "?").trim().charAt(0).toUpperCase();
  const address = profile?.address_line1
    ? [profile.address_line1, profile.city, profile.state].filter(Boolean).join(", ")
    : "";

  return (
    <div className="rounded-2xl bg-card border border-border overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-secondary/30 transition-colors"
      >
        <span className="grid place-items-center w-10 h-10 rounded-full bg-accent/15 text-accent font-700 shrink-0">
          {initial}
        </span>
        <span className="flex-1 min-w-0">
          <span className="flex items-center gap-2 flex-wrap">
            <span className="font-600 text-sm truncate">{donor.name}</span>
            {donor.monthly && (
              <span className="inline-flex items-center gap-1 text-[10px] font-700 uppercase tracking-wide px-2 py-0.5 rounded-full bg-olive/15 text-olive">
                <Repeat className="w-2.5 h-2.5" /> Monthly
              </span>
            )}
            {!address && donor.email && (
              <span className="text-[10px] font-700 uppercase tracking-wide px-2 py-0.5 rounded-full bg-accent/15 text-accent">
                Address needed
              </span>
            )}
          </span>
          <span className="block text-xs text-muted-foreground truncate">{donor.email || "No email on file"}</span>
        </span>
        <span className="text-right shrink-0">
          <span className="block font-600 tabular-nums text-sm">{formatCurrencyCents(donor.total)}</span>
          <span className="block text-[11px] text-muted-foreground">
            {donor.count} gift{donor.count !== 1 ? "s" : ""} · last {formatDate(donor.lastDate)}
          </span>
        </span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>

      {expanded && (
        <div className="border-t border-border/60 bg-secondary/20 px-4 py-3">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              {address || "No mailing address on file"}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onEditAddress(donor, profile)}
                className="px-3 py-2 rounded-full text-xs font-600 bg-card border border-border hover:bg-secondary"
              >
                {address ? "Edit address" : "Add address"}
              </button>
              <button
                type="button"
                onClick={() => onReceipt(donor, profile)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-700 bg-accent text-accent-foreground hover:opacity-90"
              >
                <FileText className="w-3.5 h-3.5" /> Create Tax Form
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            {donor.donations.map((d) => (
              <div key={d.id} className="flex items-center justify-between gap-3 text-xs bg-card/70 rounded-xl px-3 py-2">
                <span className="text-muted-foreground w-24 shrink-0">{formatDate(d.donation_date || d.created_date)}</span>
                <span className="flex-1 truncate">
                  {categoryLabel(categoryOf(d))}
                  {d.frequency === "monthly" ? " · monthly" : ""}
                </span>
                <span className="font-600 tabular-nums">{formatCurrencyCents(Number(d.amount) || 0)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}