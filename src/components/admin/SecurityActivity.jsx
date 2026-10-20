import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, ShieldCheck, RefreshCw } from "lucide-react";

const CATEGORIES = [
  { k: "all", l: "All activity" },
  { k: "access", l: "Access & roles" },
  { k: "content", l: "Content" },
  { k: "payment", l: "Payments" },
];

const ACTION_LABELS = {
  role_change: "Role changed",
  access_granted: "Team access granted",
  access_revoked: "Team access removed",
  draft_submitted: "Draft submitted",
  draft_approved: "Draft approved & published",
  draft_rejected: "Draft declined",
  draft_revision_requested: "Revision requested",
  checkout_started: "Checkout started",
  checkout_rejected: "Checkout refused",
  checkout_failed: "Checkout failed",
  donation_recorded: "Donation recorded",
};

const OUTCOME_CLS = {
  success: "bg-olive/15 text-olive",
  failure: "bg-destructive/15 text-destructive",
  blocked: "bg-accent/15 text-accent",
};

export default function SecurityActivity() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.AuditLog.list("-created_date", 200);
      setLogs(all);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const shown = filter === "all" ? logs : logs.filter((l) => l.category === filter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-1 p-1 rounded-full bg-secondary w-fit">
          {CATEGORIES.map((c) => (
            <button key={c.k} onClick={() => setFilter(c.k)} className={`px-4 py-1.5 rounded-full text-sm font-600 ${filter === c.k ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}>{c.l}</button>
          ))}
        </div>
        <button onClick={load} disabled={loading} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-xs font-600 hover:bg-secondary/70 disabled:opacity-50">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      <p className="text-muted-foreground text-sm mb-4">
        Every sensitive action is recorded here: access changes, content approvals, and payment activity. Entries can't be edited or removed from the team workspace.
      </p>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : shown.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <ShieldCheck className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No activity in this view yet.</p>
          <p className="text-muted-foreground text-sm">New access changes, draft decisions, and payments will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {shown.map((l) => (
            <div key={l.id} className="rounded-2xl bg-card border border-border p-4 flex items-start gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <p className="font-600 text-sm">{ACTION_LABELS[l.action] || l.action}</p>
                  <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${OUTCOME_CLS[l.outcome] || OUTCOME_CLS.success}`}>{l.outcome}</span>
                  <span className="text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">{l.category}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {l.actor_name || l.actor_email || "System"}{l.actor_role ? ` · ${l.actor_role}` : ""} · {new Date(l.created_date).toLocaleString()}
                </p>
                {(l.target_label || l.details) && (
                  <p className="text-xs text-foreground/80 mt-1">
                    {l.target_label}{l.target_label && l.details ? " · " : ""}{l.details}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}