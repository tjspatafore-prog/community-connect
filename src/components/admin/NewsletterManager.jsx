import React, { useEffect, useState } from "react";
import { Mail, Upload, Loader2, CheckCircle2, Clock, FileText, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function NewsletterManager() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [subscriberCount, setSubscriberCount] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [all, leads] = await Promise.all([
        base44.entities.Newsletter.list("-created_date", 100),
        base44.entities.Lead.filter({ topic: "newsletter" }, "-created_date", 5000),
      ]);
      setIssues(all);
      const unique = new Set(leads.map((l) => (l.email || "").trim().toLowerCase()).filter(Boolean));
      setSubscriberCount(unique.size);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setFileUrl(file_url);
    } catch (e) {
      alert("Could not upload the file. Please try again.");
    }
    setUploading(false);
  };

  const create = async (e) => {
    e.preventDefault();
    if (!title.trim() || !fileUrl) return;
    setCreating(true);
    try {
      await base44.entities.Newsletter.create({ title: title.trim(), file_url: fileUrl, status: "pending" });
      setTitle("");
      setFileUrl("");
      // Give the auto-send workflow a moment before refreshing the list
      setTimeout(load, 2500);
    } catch (e) {
      alert("Could not save the newsletter. Please try again.");
    }
    setCreating(false);
  };

  return (
    <div>
      <div className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-xl mb-8">
        <h2 className="font-heading text-xl font-600 mb-1 flex items-center gap-2"><Mail className="w-5 h-5 text-accent" /> Send a new newsletter</h2>
        <p className="text-muted-foreground text-sm mb-5">
          Upload this month's PDF and it will automatically email to all {subscriberCount ?? "…"} newsletter subscribers, exactly once for this issue.
        </p>
        <form onSubmit={create} className="space-y-3">
          <input className="adm-in" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Newsletter title (e.g. September 2026 Newsletter)" required />
          <label className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-border px-4 py-4 cursor-pointer hover:bg-secondary/40 transition-all">
            <input type="file" accept="application/pdf" className="hidden" onChange={handleFile} />
            {uploading ? <Loader2 className="w-5 h-5 animate-spin text-accent" /> : <Upload className="w-5 h-5 text-accent" />}
            <span className="text-sm text-foreground/80">
              {uploading ? "Uploading…" : fileUrl ? "PDF uploaded — click to replace" : "Click to upload the newsletter PDF"}
            </span>
          </label>
          <button type="submit" disabled={creating || uploading || !fileUrl || !title.trim()} className="btn-warm disabled:opacity-60">
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            {creating ? "Saving…" : "Save & Send to Subscribers"}
          </button>
        </form>
      </div>

      <h3 className="font-heading text-lg font-600 mb-3">Past issues</h3>
      {loading ? (
        <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>
      ) : issues.length === 0 ? (
        <p className="text-muted-foreground text-sm">No newsletters sent yet.</p>
      ) : (
        <div className="space-y-2.5 max-w-xl">
          {issues.map((n) => (
            <div key={n.id} className="rounded-2xl bg-secondary/40 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="w-4 h-4 text-accent shrink-0" />
                <div className="min-w-0">
                  <a href={n.file_url} target="_blank" rel="noreferrer" className="font-600 text-sm hover:underline truncate block">{n.title}</a>
                  <p className="text-xs text-muted-foreground">{new Date(n.created_date).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="shrink-0">
                {n.status === "sent" ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-olive/15 text-olive text-xs font-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Sent to {n.recipient_count}
                  </span>
                ) : n.status === "failed" ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-destructive/15 text-destructive text-xs font-700">Failed</span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent/15 text-accent text-xs font-700">
                    <Clock className="w-3.5 h-3.5" /> Sending…
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground mt-6 flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {subscriberCount ?? "…"} people currently signed up for the newsletter.</p>
    </div>
  );
}