import React from "react";
import { ShieldQuestion } from "lucide-react";
import { PLAN_ITEMS, APPROVAL_META } from "@/lib/readinessPlan";

export default function PolicyDecisions({ records, onSave }) {
  const decisions = PLAN_ITEMS.filter((p) => p.requiresApproval);
  const open = decisions.filter(
    (p) => (records[p.slug]?.approval_state || "needs_approval") === "needs_approval"
  ).length;

  return (
    <section className="rounded-[1.75rem] border border-accent/30 bg-accent/5 p-5 sm:p-7">
      <div className="flex items-start gap-3 mb-4">
        <ShieldQuestion className="w-5 h-5 text-accent mt-0.5 shrink-0" />
        <div>
          <h3 className="font-heading text-xl font-600">Decisions for leadership</h3>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
            These are policy calls, not technical tasks. The app can carry out any of them once decided — {open} still waiting.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {decisions.map((plan) => {
          const state = records[plan.slug]?.approval_state || "needs_approval";
          const meta = APPROVAL_META[state] || APPROVAL_META.needs_approval;
          return (
            <div key={plan.slug} className="flex flex-wrap items-center gap-3 rounded-2xl bg-card border border-border px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-600 leading-snug">{plan.title}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Phase {plan.phase}</p>
              </div>
              <select
                className="adm-in !w-auto text-xs"
                value={state}
                onChange={(e) => onSave(plan.slug, { approval_state: e.target.value })}
              >
                {Object.entries(APPROVAL_META).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
              <span className={`px-2 py-1 rounded-full text-[10px] font-700 uppercase tracking-wider ${meta.cls}`}>
                {meta.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}