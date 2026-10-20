import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Plus, Send, X, Check, FileText, Clock } from "lucide-react";
import ImageUpload from "@/components/admin/ImageUpload";

const TYPES = ["Blog Post", "Gallery Photo", "Social Media Post"];

const STATUS = {
  pending_approval: { label: "Awaiting review", cls: "bg-accent/15 text-accent" },
  approved: { label: "Approved", cls: "bg-olive/15 text-olive" },
  revision_requested: { label: "Revision requested", cls: "bg-secondary text-foreground" },
  rejected: { label: "Declined", cls: "bg-destructive/15 text-destructive" },
};

const EMPTY = { content_type: "Blog Post", title: "", excerpt: "", body: "", image_url: "", category: "" };

export default function ContentDraftStudio() {
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const mine = await base44.entities.ContentDraft.list("-created_date", 50);
      setDrafts(mine);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      await base44.functions.invoke("submitContentDraft", editing);
      setEditing(null);
      setSent(true);
      load();
    } catch (err) {
      setError(err?.response?.data?.error || "Could not send your draft. Please try again.");
    }
    setSending(false);
  };

  if (editing) {
    return (
      <form onSubmit={submit} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">Submit a draft</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="What are you submitting?">
            <select className="adm-in" value={editing.content_type} onChange={(e) => setEditing({ ...editing, content_type: e.target.value })}>
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Category (optional)">
            <input className="adm-in" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} placeholder="e.g. Stories" />
          </Field>
          <Field label="Title" full>
            <input className="adm-in" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required placeholder="A clear headline for your draft" />
          </Field>
          <Field label="Short summary (shown on lists and cards)" full>
            <textarea className="adm-in" rows={2} value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} />
          </Field>
          <Field label="Draft text" full>
            <textarea className="adm-in" rows={8} value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })} placeholder="Write your draft here. An admin will review it before anything is published." />
          </Field>
          <Field label="Image (required for gallery photos)" full>
            <ImageUpload value={editing.image_url} onChange={(url) => setEditing({ ...editing, image_url: url })} hideLabel />
          </Field>
        </div>
        {error && <p className="text-destructive text-sm bg-destructive/10 px-4 py-3 rounded-2xl mt-4">{error}</p>}
        <button type="submit" disabled={sending} className="btn-warm mt-6 disabled:opacity-60">
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send for review
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <p className="text-muted-foreground text-sm">Drafts go to an admin for review before they appear on the website.</p>
        <button onClick={() => { setSent(false); setEditing({ ...EMPTY }); }} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> New draft</button>
      </div>

      {sent && (
        <div className="rounded-2xl bg-olive/10 border border-olive/25 p-4 mb-5 flex items-start gap-3">
          <Check className="w-5 h-5 text-olive mt-0.5" />
          <p className="text-sm text-foreground">Sent to the admins for review. You'll see the decision here.</p>
        </div>
      )}

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : drafts.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <FileText className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No drafts yet.</p>
          <p className="text-muted-foreground text-sm">Write a blog post, pick a gallery photo, or outline a social post.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {drafts.map((d) => {
            const s = STATUS[d.status] || STATUS.pending_approval;
            return (
              <div key={d.id} className="rounded-2xl bg-card border border-border p-4">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="font-600 text-sm">{d.title}</p>
                      <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${s.cls}`}>{s.label}</span>
                      <span className="text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">{d.content_type}</span>
                    </div>
                    {d.excerpt && <p className="text-muted-foreground text-xs line-clamp-2 mb-2">{d.excerpt}</p>}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" /> Sent {new Date(d.created_date).toLocaleDateString()}
                      {d.submitted_by_name && <span>· by {d.submitted_by_name}</span>}
                    </div>
                    {d.review_note && (
                      <p className="text-xs text-foreground/80 bg-secondary/60 rounded-xl px-3 py-2 mt-2">
                        <span className="font-600">Admin note:</span> {d.review_note}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Field({ label, full, children }) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}