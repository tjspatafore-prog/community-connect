import React, { useState } from "react";
import { RefreshCw, Loader2, ArrowRightLeft, AlertTriangle, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { formatCurrencyCents } from "@/lib/impact";

const thisMonth = () => new Date().toISOString().slice(0, 7);

export default function ReconciliationPanel() {
  const [month, setMonth] = useState(thisMonth());
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await base44.functions.invoke("getStripeReconciliation", { month });
      if (res?.data?.error) throw new Error(res.data.error);
      setResult(res.data);
    } catch (err) {
      setError(err.message || "Reconciliation could not run.");
    }
    setLoading(false);
  };

  const clean =
    result && result.missing_in_app.length === 0 && result.missing_in_stripe.length === 0;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 mb-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-xl">
          <h3 className="font-heading text-lg font-600 flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-accent" /> Monthly reconciliation
          </h3>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
            Compares what Stripe actually charged in the month with what this app recorded. Anything listed below is a
            gift with no record, or a record with no payment — check it before closing the month.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="adm-in !w-auto"
            aria-label="Month to reconcile"
          />
          <button
            onClick={run}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-accent text-accent-foreground text-sm font-600 hover:opacity-90 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            {loading ? "Checking…" : "Reconcile"}
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-destructive mt-3">{error}</p>}

      {result && (
        <div className="mt-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: "Stripe charged", value: formatCurrencyCents(result.stripe.gross) },
              { label: "Recorded here", value: formatCurrencyCents(result.app.total) },
              { label: "Difference", value: formatCurrencyCents(result.difference) },
              { label: "Matched gifts", value: result.matched },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-secondary/50 p-3">
                <p className="font-heading text-lg tabular-nums">{s.value}</p>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-600">{s.label}</p>
              </div>
            ))}
          </div>

          <p className="text-xs text-muted-foreground mt-2">
            {result.period.from} to {result.period.to} · {result.stripe.charges} charges ·{" "}
            {formatCurrencyCents(result.stripe.refunded)} refunded
          </p>

          {clean ? (
            <p className="mt-3 inline-flex items-center gap-2 text-sm text-olive">
              <CheckCircle2 className="w-4 h-4" /> Every charge has a matching record. Nothing to chase.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {result.missing_in_app.length > 0 && (
                <div className="rounded-xl bg-accent/5 border border-accent/30 p-3.5">
                  <p className="text-xs font-700 uppercase tracking-wide text-accent flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> Charged but not recorded
                  </p>
                  <div className="mt-2 space-y-1">
                    {result.missing_in_app.map((row, i) => (
                      <p key={i} className="text-xs text-muted-foreground">
                        {row.date} · {formatCurrencyCents(row.amount)}
                        {row.email ? ` · ${row.email}` : ""}
                      </p>
                    ))}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-2">
                    Record these manually if they are genuine gifts, and check why the payment event did not arrive.
                  </p>
                </div>
              )}

              {result.missing_in_stripe.length > 0 && (
                <div className="rounded-xl bg-secondary/50 border border-border p-3.5">
                  <p className="text-xs font-700 uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> Recorded but not found in Stripe
                  </p>
                  <div className="mt-2 space-y-1">
                    {result.missing_in_stripe.map((row) => (
                      <p key={row.id} className="text-xs text-muted-foreground">
                        {row.date} · {formatCurrencyCents(row.amount)} · {row.type}
                        {row.donor_email ? ` · ${row.donor_email}` : ""}
                        {row.status === "refunded" ? " · refunded" : ""}
                      </p>
                    ))}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-2">
                    Often a duplicate or a manual entry. Confirm before deleting anything from the ledger.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}