import React, { useState } from "react";
import { ShieldCheck, ShieldAlert, Loader2, CheckCircle2, AlertTriangle, Play } from "lucide-react";
import { base44 } from "@/api/base44Client";

const STATUS = {
  pass: { label: "Pass", cls: "bg-olive/15 text-olive", icon: CheckCircle2 },
  review: { label: "Review", cls: "bg-accent/15 text-accent", icon: AlertTriangle },
  fail: { label: "Fix", cls: "bg-destructive/10 text-destructive", icon: ShieldAlert },
};

export default function SafeguardingAudit() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await base44.functions.invoke("runSafeguardingAudit", {});
      if (res?.data?.error) throw new Error(res.data.error);
      setResult(res.data);
    } catch (err) {
      setError(err.message || "The check could not run.");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-card border border-border p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-600">Safeguarding check</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-xl leading-relaxed">
              Probes the pages anyone can reach without signing in, then reports what personal data is held and how much
              of it is old. It returns counts only, never names or contact details.
            </p>
          </div>
          <button onClick={run} disabled={loading} className="btn-warm !py-2.5 !px-5 !text-sm disabled:opacity-60">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {loading ? "Checking…" : "Run check"}
          </button>
        </div>
        {error && <p className="text-sm text-destructive mt-3">{error}</p>}
        {result && (
          <p className="text-xs text-muted-foreground mt-3">
            Last run {new Date(result.checked_at).toLocaleString()} · {result.counts.pass} passed,{" "}
            {result.counts.review} to review, {result.counts.fail} to fix
          </p>
        )}
      </div>

      {result && (
        <>
          <div className="space-y-2">
            {result.findings.map((f) => {
              const meta = STATUS[f.status] || STATUS.review;
              const Icon = meta.icon;
              return (
                <div key={f.id} className="rounded-2xl bg-card border border-border p-4 flex items-start gap-3">
                  <Icon className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-600 leading-snug">{f.title}</p>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-700 uppercase tracking-wide ${meta.cls}`}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{f.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-card border border-border p-5">
            <p className="text-[11px] font-700 uppercase tracking-wider text-muted-foreground mb-3">
              Personal data held right now
            </p>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
              {result.inventory.map((row) => (
                <div key={row.name} className="flex items-baseline justify-between gap-3 py-1 border-b border-border/50 last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-600 truncate">{row.label}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{row.sensitive}</p>
                  </div>
                  <p className="text-sm tabular-nums shrink-0">{row.records ?? "—"}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}