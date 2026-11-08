import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Printer, Download, ClipboardCheck } from "lucide-react";
import { PHASES, PLAN_ITEMS, STATUS_META } from "@/lib/readinessPlan";
import PlanProgress from "./PlanProgress";
import PolicyDecisions from "./PolicyDecisions";
import PhaseSection from "./PhaseSection";

function phaseName(id) {
  return PHASES.find((p) => p.id === id)?.name || "";
}

export default function ReadinessManager() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openSlug, setOpenSlug] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const page = await base44.entities.ReadinessItem.filter({}, { sort: "created_date", limit: 300 });
        let rows = page.items || [];
        const known = new Set(rows.map((r) => r.slug));
        const missing = PLAN_ITEMS.filter((p) => !known.has(p.slug));
        if (missing.length) {
          const created = await base44.entities.ReadinessItem.bulkCreate(
            missing.map((p) => ({
              slug: p.slug,
              phase: p.phase,
              phase_name: phaseName(p.phase),
              title: p.title,
              status: "not_started",
              priority: p.priority,
              requires_approval: !!p.requiresApproval,
              approval_state: p.requiresApproval ? "needs_approval" : "not_required",
            }))
          );
          rows = [...rows, ...(created || [])];
        }
        setRecords(rows);
      } catch (error) {
        console.error("Could not load readiness tracking", error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const bySlug = useMemo(() => {
    const map = {};
    records.forEach((r) => {
      map[r.slug] = r;
    });
    return map;
  }, [records]);

  const save = async (slug, patch) => {
    const plan = PLAN_ITEMS.find((p) => p.slug === slug);
    const existing = records.find((r) => r.slug === slug);
    const data = { ...patch };
    if (patch.status === "done") data.completed_date = new Date().toISOString();
    if (patch.status && patch.status !== "done") data.completed_date = null;

    setRecords((prev) =>
      existing
        ? prev.map((r) => (r.slug === slug ? { ...r, ...data } : r))
        : [
            ...prev,
            { slug, phase: plan.phase, title: plan.title, priority: plan.priority, ...data },
          ]
    );

    if (existing) {
      await base44.entities.ReadinessItem.update(existing.id, data);
    } else {
      const created = await base44.entities.ReadinessItem.create({
        slug,
        phase: plan.phase,
        phase_name: phaseName(plan.phase),
        title: plan.title,
        priority: plan.priority,
        requires_approval: !!plan.requiresApproval,
        approval_state: plan.requiresApproval ? "needs_approval" : "not_required",
        ...data,
      });
      setRecords((prev) => prev.map((r) => (r.slug === slug ? created : r)));
    }
  };

  const exportCsv = () => {
    const header = ["Phase", "Action", "Priority", "Risk", "Approval", "Status", "Owner", "Target date", "Notes"];
    const rows = PLAN_ITEMS.map((p) => {
      const r = bySlug[p.slug] || {};
      return [
        `Phase ${p.phase} · ${phaseName(p.phase)}`,
        p.title,
        p.priority,
        p.risk,
        r.approval_state || (p.requiresApproval ? "needs_approval" : "not_required"),
        STATUS_META[r.status || "not_started"].label,
        r.owner || "",
        r.due_date || "",
        (r.notes || "").replace(/\n/g, " "),
      ];
    });
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `degca-readiness-plan-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="py-20 grid place-items-center">
        <Loader2 className="w-7 h-7 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-600 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-accent" /> Organizational readiness plan
          </h2>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl leading-relaxed">
            Five phases covering safeguarding, donation operations, reliability, accessibility, and the outstanding
            message flows. Each action has a named owner, a target date, and a plain test for when it is genuinely done.
          </p>
        </div>
        <div className="flex gap-2 print:hidden">
          <button onClick={exportCsv} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-secondary text-sm font-600 hover:bg-secondary/70 transition-colors">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-secondary text-sm font-600 hover:bg-secondary/70 transition-colors">
            <Printer className="w-4 h-4" /> Print plan
          </button>
        </div>
      </div>

      <PlanProgress records={bySlug} />
      <PolicyDecisions records={bySlug} onSave={save} />

      {PHASES.map((phase) => (
        <PhaseSection
          key={phase.id}
          phase={phase}
          records={bySlug}
          openSlug={openSlug}
          onToggle={setOpenSlug}
          onSave={save}
        />
      ))}

      <p className="text-xs text-muted-foreground leading-relaxed pt-2">
        Sequencing note: phases are ordered by consequence, not by effort. Nothing in Phase 1 changes the live site on
        its own — the decisions recorded here are what unlock the technical changes behind them.
      </p>
    </div>
  );
}