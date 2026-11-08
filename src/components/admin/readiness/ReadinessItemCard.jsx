import React from "react";
import { ChevronDown, Check, ShieldQuestion, Flag } from "lucide-react";
import { STATUS_META, RISK_META, APPROVAL_META } from "@/lib/readinessPlan";

export default function ReadinessItemCard({ plan, record, open, onToggle, onSave }) {
  const status = record?.status || "not_started";
  const statusMeta = STATUS_META[status] || STATUS_META.not_started;
  const riskMeta = RISK_META[plan.risk] || RISK_META.low;
  const needsDecision = plan.requiresApproval && (record?.approval_state || "needs_approval") === "needs_approval";

  return (
    <div className={`rounded-2xl border transition-colors ${open ? "border-accent/40 bg-card" : "border-border bg-card/70 hover:border-accent/25"}`}>
      <button onClick={onToggle} className="w-full text-left p-4 sm:p-5 flex items-start gap-3">
        <span className={`mt-0.5 w-5 h-5 rounded-full grid place-items-center shrink-0 ${status === "done" ? "bg-olive text-background" : "border-2 border-border"}`}>
          {status === "done" && <Check className="w-3 h-3" strokeWidth={3} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className={`font-600 text-[15px] leading-snug ${status === "done" ? "line-through text-muted-foreground" : ""}`}>
              {plan.title}
            </span>
            {needsDecision && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/15 text-accent text-[10px] font-700 uppercase tracking-wide">
                <ShieldQuestion className="w-3 h-3" /> Decision
              </span>
            )}
          </span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px]">
            <span className={`px-2 py-0.5 rounded-full font-600 ${statusMeta.cls}`}>{statusMeta.label}</span>
            <span className={`inline-flex items-center gap-1 ${riskMeta.cls}`}>
              <Flag className="w-3 h-3" /> {riskMeta.label}
            </span>
            {record?.owner && <span className="text-muted-foreground">{record.owner}</span>}
            {record?.due_date && <span className="text-muted-foreground">due {record.due_date}</span>}
          </span>
        </span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground shrink-0 mt-1 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="px-4 sm:px-5 pb-5 pt-0 border-t border-border/60 mt-1">
          <p className="text-sm text-muted-foreground leading-relaxed mt-4">{plan.why}</p>

          <div className="grid md:grid-cols-2 gap-5 mt-5">
            <div>
              <p className="text-[11px] font-700 uppercase tracking-wider text-muted-foreground mb-2">What to do</p>
              <ul className="space-y-2">
                {plan.steps.map((step, i) => (
                  <li key={i} className="text-sm leading-relaxed flex gap-2">
                    <span className="text-accent font-700 text-xs mt-0.5">{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-700 uppercase tracking-wider text-muted-foreground mb-2">Done when</p>
              <ul className="space-y-2">
                {plan.acceptance.map((line, i) => (
                  <li key={i} className="text-sm leading-relaxed flex gap-2">
                    <Check className="w-3.5 h-3.5 text-olive mt-1 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
            <label className="block">
              <span className="text-[11px] font-700 uppercase tracking-wider text-muted-foreground">Status</span>
              <select
                className="adm-in mt-1"
                value={status}
                onChange={(e) => onSave({ status: e.target.value })}
              >
                {Object.entries(STATUS_META).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-700 uppercase tracking-wider text-muted-foreground">Owner</span>
              <input
                className="adm-in mt-1"
                defaultValue={record?.owner || ""}
                placeholder="Who owns this"
                onBlur={(e) => {
                  if (e.target.value !== (record?.owner || "")) onSave({ owner: e.target.value });
                }}
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-700 uppercase tracking-wider text-muted-foreground">Target date</span>
              <input
                type="date"
                className="adm-in mt-1"
                defaultValue={record?.due_date || ""}
                onChange={(e) => onSave({ due_date: e.target.value || null })}
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-700 uppercase tracking-wider text-muted-foreground">Approval</span>
              <select
                className="adm-in mt-1"
                value={record?.approval_state || (plan.requiresApproval ? "needs_approval" : "not_required")}
                onChange={(e) => onSave({ approval_state: e.target.value })}
              >
                {Object.entries(APPROVAL_META).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="block mt-3">
            <span className="text-[11px] font-700 uppercase tracking-wider text-muted-foreground">Notes and decisions</span>
            <textarea
              className="adm-in mt-1 min-h-[70px]"
              defaultValue={record?.notes || ""}
              placeholder="What was decided, by whom, and when"
              onBlur={(e) => {
                if (e.target.value !== (record?.notes || "")) onSave({ notes: e.target.value });
              }}
            />
          </label>
        </div>
      )}
    </div>
  );
}