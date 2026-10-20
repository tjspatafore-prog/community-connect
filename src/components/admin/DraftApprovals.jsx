import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Check, X, RotateCcw, FileCheck, Image as ImageIcon } from "lucide-react";

const STATUS = {
  pending_approval: { label: "Awaiting review", cls: "bg-accent/15 text-accent" },
  approved: { label: "Approved", cls: "bg-olive/15 text-olive" },
  revision_requested: { label: "Revision requested", cls: "bg-secondary text-foreground" },
  rejected: { label: "Declined", cls: "bg-destructive/15 text-destructive" },
};

export default function DraftApprovals() {
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending_approval");
  const [reviewing, setReviewing] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.ContentDraft.list("-created_date", 200);
      setDrafts(all);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const decide = async (decision) => {
    setBusy(true);
    setError("");
    try {
      await base44.functions.invoke("reviewContentDraft", {
        draft_id: reviewing.id,
        decision,
        review_note: note.trim(),
      });
      setReviewing(null);
      setNote("");
      load();
    } catch (err) {
      setError(err?.response?.data?.error || "Could not record that decision.");
    }
    setBusy(false);
  };

  const pendingCount = drafts.filter((d) => d.status === "pending_approval").length;
  const shown = filter === "all" ? drafts : drafts.filter((d) => d.status === filter);

  if (reviewing) {
    return (
      <div className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="font-heading text-2xl font-600 mb-1">{reviewing.title}</h2>
            <p className="text-muted-foreground text-sm">
              {reviewing.content_type} · submitted by {reviewing.submitted_by_name || reviewing.submitted_by_email}
            </p>
          </div>
          <button onClick={() => { setReviewing(null); setNote(""); }} className="p-2 rounded-full hover:bg-secondary shrink-0"><X className="w-5 h-5" /></button>
        </div>

        {reviewing.image_url && (
          <img src={reviewing.image_url} alt="" className="rounded-2xl w-full max-h-72 object-cover mb-5 border border-border" />
        )}
        {reviewing.excerpt && <p className="text-foreground/80 text-sm mb-3">{reviewing.excerpt}</p>}
        <div className="rounded-2xl bg-secondary/40 border border-border p-5 text-[15px] leading-relaxed whitespace-pre-line max-h-96 overflow-y-auto">
          {reviewing.body || <span className="text-muted-foreground">No text in this draft.</span>}
        </div>

        <label className="block mt-5">
          <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Note for the submitter (optional)</span>
          <textarea className="adm-in mt-1.5" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What should they change, or why is this approved?" />
        </label>

        {error && <p className="text-destructive text-sm bg-destructive/10 px-4 py-3 rounded-2xl mt-4">{error}</p>}

        <div className="flex flex-wrap gap-3 mt-6">
          <button onClick={() => decide("approve")} disabled={busy} className="btn-warm disabled:opacity-60">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Approve & publish
          </button>
          <button onClick={() => decide("request_revision")} disabled={busy} className="btn-outline-warm disabled:opacity-60">
            <RotateCcw className="w-4 h-4" /> Request a revision
          </button>
          <button onClick={() => decide("reject")} disabled={busy} className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-base font-600 text-destructive bg-destructive/10 hover:bg-destructive/20 transition-colors disabled:opacity-60">
            <X className="w-4 h-4" /> Decline
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-1 p-1 rounded-full bg-secondary w-fit">
          {[
            { k: "pending_approval", l: `Awaiting${pendingCount ? ` (${pendingCount})` : ""}` },
            { k: "approved", l: "Approved" },
            { k: "revision_requested", l: "Revisions" },
            { k: "rejected", l: "Declined" },
            { k: "all", l: "All" },
          ].map((f) => (
            <button key={f.k} onClick={() => setFilter(f.k)} className={`px-4 py-1.5 rounded-full text-sm font-600 ${filter === f.k ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}>{f.l}</button>
          ))}
        </div>
        <p className="text-muted-foreground text-sm">Only you can publish what the team sends.</p>
      </div>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : shown.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <FileCheck className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">Nothing here right now.</p>
          <p className="text-muted-foreground text-sm">Drafts the team submits will show up for your review.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map((d) => {
            const s = STATUS[d.status] || STATUS.pending_approval;
            return (
              <div key={d.id} className="rounded-2xl bg-card border border-border p-4">
                <div className="flex items-start gap-4">
                  {d.image_url ? (
                    <img src={d.image_url} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0 border border-border" />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-secondary grid place-items-center shrink-0"><ImageIcon className="w-5 h-5 text-muted-foreground" /></div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="font-600 text-sm">{d.title}</p>
                      <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${s.cls}`}>{s.label}</span>
                      <span className="text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">{d.content_type}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">
                      {d.submitted_by_name || d.submitted_by_email} · {new Date(d.created_date).toLocaleDateString()}
                      {d.reviewed_by_name ? ` · reviewed by ${d.reviewed_by_name}` : ""}
                    </p>
                    {d.review_note && <p className="text-xs text-foreground/80 line-clamp-2">Note: {d.review_note}</p>}
                  </div>
                  <button onClick={() => { setReviewing(d); setNote(d.review_note || ""); setError(""); }} className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-secondary text-xs font-600 hover:bg-secondary/70">
                    Review
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}