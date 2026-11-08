import React, { useState } from "react";
import { Download, Loader2, Database, Info } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function BackupCard() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await base44.functions.invoke("exportCriticalData", {});
      if (res?.data?.error) throw new Error(res.data.error);
      const bundle = res.data;
      setResult(bundle);

      const stamp = String(bundle.generated_at || "").slice(0, 10);
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" })
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `degca-backup-${stamp}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "The backup could not be produced.");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-card border border-border p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-xl">
            <h3 className="font-heading text-lg font-600 flex items-center gap-2">
              <Database className="w-4 h-4 text-accent" /> Backup
            </h3>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              Downloads one dated file holding the records you cannot rebuild: donations, sponsorships, donor addresses,
              children, PenPal pairings, volunteer sign-ups and acknowledgements. Every export is recorded in the
              security activity trail.
            </p>
          </div>
          <button onClick={run} disabled={loading} className="btn-warm !py-2.5 !px-5 !text-sm disabled:opacity-60">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {loading ? "Preparing…" : "Download backup"}
          </button>
        </div>

        {error && <p className="text-sm text-destructive mt-3">{error}</p>}

        {result && (
          <div className="mt-4">
            <p className="text-xs text-muted-foreground mb-2">
              {result.total} records saved · generated {new Date(result.generated_at).toLocaleString()}
            </p>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1">
              {Object.entries(result.counts).map(([name, n]) => (
                <div key={name} className="flex justify-between gap-3 text-sm py-0.5">
                  <span className="text-muted-foreground">{name}</span>
                  <span className="tabular-nums">{n}</span>
                </div>
              ))}
            </div>
            {result.truncated?.length > 0 && (
              <p className="text-xs text-accent mt-2">
                Some entities hit the per-file limit ({result.limit_per_entity}) and are partial:{" "}
                {result.truncated.join(", ")}. Run the backup again next month, or use the reporting export for those.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-secondary/40 border border-border p-4 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
        <div className="text-xs text-muted-foreground leading-relaxed space-y-1">
          <p className="font-600 text-foreground">Keeping the copy safe</p>
          <p>
            Store the file somewhere two people can reach and only staff can open — never in a shared link or on one
            laptop. Open a backup on a different machine once a quarter to prove it is readable, and note the date in
            the readiness plan.
          </p>
        </div>
      </div>
    </div>
  );
}