import React from "react";
import ReadinessItemCard from "./ReadinessItemCard";
import { PLAN_ITEMS } from "@/lib/readinessPlan";

export default function PhaseSection({ phase, records, openSlug, onToggle, onSave }) {
  const items = PLAN_ITEMS.filter((p) => p.phase === phase.id);
  const done = items.filter((p) => records[p.slug]?.status === "done").length;

  return (
    <section className="rounded-[1.75rem] border border-border bg-secondary/25 p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-700 uppercase tracking-wider ${phase.accent}`}>
              Phase {phase.id}
            </span>
            <h3 className="font-heading text-xl font-600">{phase.name}</h3>
          </div>
          <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{phase.blurb}</p>
        </div>
        <p className="text-xs text-muted-foreground shrink-0">
          {done} of {items.length} done
        </p>
      </div>

      <div className="space-y-2.5">
        {items.map((plan) => (
          <ReadinessItemCard
            key={plan.slug}
            plan={plan}
            record={records[plan.slug]}
            open={openSlug === plan.slug}
            onToggle={() => onToggle(openSlug === plan.slug ? null : plan.slug)}
            onSave={(patch) => onSave(plan.slug, patch)}
          />
        ))}
      </div>
    </section>
  );
}