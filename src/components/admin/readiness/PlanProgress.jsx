import React from "react";
import { PHASES, PLAN_ITEMS } from "@/lib/readinessPlan";

function countFor(phaseId, records) {
  const items = PLAN_ITEMS.filter((p) => p.phase === phaseId);
  const done = items.filter((p) => records[p.slug]?.status === "done").length;
  return { total: items.length, done };
}

export default function PlanProgress({ records = {} }) {
  const total = PLAN_ITEMS.length;
  const done = PLAN_ITEMS.filter((p) => records[p.slug]?.status === "done").length;
  const started = PLAN_ITEMS.filter((p) => records[p.slug]?.status === "in_progress").length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="rounded-[1.75rem] bg-card border border-border p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-700 uppercase tracking-wider text-muted-foreground">Overall readiness</p>
          <p className="font-heading text-4xl font-400 mt-1">
            {pct}<span className="text-xl text-muted-foreground">%</span>
          </p>
        </div>
        <div className="flex gap-6 text-sm">
          <div>
            <p className="text-2xl font-heading">{done}</p>
            <p className="text-xs text-muted-foreground">completed</p>
          </div>
          <div>
            <p className="text-2xl font-heading">{started}</p>
            <p className="text-xs text-muted-foreground">in progress</p>
          </div>
          <div>
            <p className="text-2xl font-heading">{total - done - started}</p>
            <p className="text-xs text-muted-foreground">not started</p>
          </div>
        </div>
      </div>

      <div className="h-2.5 rounded-full bg-secondary overflow-hidden mb-8">
        <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {PHASES.map((phase) => {
          const { total: t, done: d } = countFor(phase.id, records);
          const p = t ? Math.round((d / t) * 100) : 0;
          return (
            <div key={phase.id}>
              <p className="text-[11px] font-700 uppercase tracking-wider text-muted-foreground mb-1.5">
                Phase {phase.id}
              </p>
              <p className="text-sm font-600 leading-snug mb-2 min-h-[2.5rem]">{phase.name}</p>
              <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                <div className="h-full rounded-full bg-olive transition-all duration-700" style={{ width: `${p}%` }} />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5">{d} of {t} done</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}