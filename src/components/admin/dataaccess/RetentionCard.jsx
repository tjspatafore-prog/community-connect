import React, { useState } from "react";
import { Clock, Loader2, Play, AlertTriangle } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function RetentionCard() {
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const sweep = async (dryRun) => {
    setBusy(dryRun ? "preview" : "run");
    setError("");
    try {
      const res = await base44.functions.invoke("purgeStaleData", { dry_run: dryRun });
      if (res?.data?.error) throw new Error(res.data.error);
      if (dryRun) setPreview(res.data);
      else {
        setResult(res.data);
        setPreview(null);
      }
    } catch (err) {
      setError(err.message || "The cleanup could not run.");
    }
    setBusy("");
  };

  const shown = result || preview;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-card border border-border p-5">
        <div className="flex items-start gap-2.5">
          <Clock className="w-4 h-4 text-accent mt-0.5 shrink-0" />
          <div>
            <h3 className="font-heading text-lg font-600">Retention</h3>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed max-w-xl">
              Personal data should not be kept simply because it is easy to keep. The sweep runs on the first of every
              month and clears:
            </p>
            <ul className="text-sm text-muted-foreground mt-2 space-y-1">
              <li>• anonymous page views older than 13 months</li>
              <li>• conversations closed more than 24 months ago, with their messages</li>
            </ul>
            <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
              Donation, sponsorship, donor and child records are never touched by this sweep. How long those must be
              kept is set by your accountant and regulator, not by this app — confirm it before shortening anything.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          <button
            onClick={() => sweep(true)}
            disabled={Boolean(busy)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-secondary text-sm font-600 hover:bg-secondary/70 disabled:opacity-60"
          >
            {busy === "preview" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Preview
          </button>
          <button
            onClick={() => sweep(false)}
            disabled={Boolean(busy)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-accent text-accent-foreground text-sm font-600 hover:opacity-90 disabled:opacity-60"
          >
            {busy === "run" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Run cleanup now
          </button>
        </div>

        {error && <p className="text-sm text-destructive mt-3">{error}</p>}

        {shown && (
          <div className="mt-4 rounded-xl bg-secondary/40 p-4">
            <p className="text-[11px] font-700 uppercase tracking-wider text-muted-foreground mb-2">
              {result ? "Cleared" : "Would be cleared"}
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
              <span>{shown.page_views} page views</span>
              <span>{shown.threads} closed conversations</span>
              <span>{shown.messages} messages</span>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-accent/30 bg-accent/5 p-4 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-accent mt-0.5 shrink-0" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          These two periods are the plan's recommendation, not a legal ruling. If your advisor requires a different
          period, change it in the cleanup function and record the decision in the readiness plan.
        </p>
      </div>
    </div>
  );
}