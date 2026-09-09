import React, { useEffect, useState } from "react";
import { Trash2, Loader2, Check, Clock, ArrowRight, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

function fmt(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function UpdateRequestManager() {
  const [requests, setRequests] = useState([]);
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [replying, setReplying] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [all, kids] = await Promise.all([
        base44.entities.UpdateRequest.list("-created_date", 200),
        base44.entities.Child.list("-created_date", 200),
      ]);
      setRequests(all);
      setChildren(kids);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const childName = (id) => children.find((c) => c.id === id)?.name || "Unknown child";
  const childById = (id) => children.find((c) => c.id === id);

  const markCompleted = async (r) => {
    try {
      await base44.entities.UpdateRequest.update(r.id, { status: "completed" });
      load();
    } catch (e) { alert("Could not update request."); }
  };

  const remove = async (r) => {
    if (!confirm("Delete this update request?")) return;
    try { await base44.entities.UpdateRequest.delete(r.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const filtered = requests.filter((r) => filter === "all" || r.status === filter);
  const pendingCount = requests.filter((r) => r.status === "pending").length;

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <p className="text-muted-foreground text-sm">{pendingCount} pending · {requests.length} total</p>
        <div className="flex items-center gap-1 p-1 rounded-full bg-secondary w-fit">
          {[{ k: "pending", l: "Pending" }, { k: "completed", l: "Completed" }, { k: "all", l: "All" }].map((f) => (
            <button key={f.k} onClick={() => setFilter(f.k)} className={`px-4 py-1.5 rounded-full text-sm font-600 ${filter === f.k ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}>{f.l}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <Clock className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No {filter !== "all" ? filter : ""} requests.</p>
          <p className="text-muted-foreground text-sm">When a sponsor asks for an update, it'll appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => {
            const child = childById(r.child_id);
            return (
              <div key={r.id} className="rounded-2xl bg-card border border-border p-5">
                <div className="flex items-start justify-between gap-3 mb-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-700 uppercase tracking-wider px-2.5 py-1 rounded-full ${r.status === "pending" ? "bg-accent/12 text-accent" : "bg-olive/15 text-olive"}`}>
                      {r.status === "pending" ? <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> Pending</span> : <span className="inline-flex items-center gap-1"><Check className="w-3 h-3" /> Completed</span>}
                    </span>
                    <span className="font-600 text-sm">{childName(r.child_id)}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{fmt(r.created_date)}</span>
                </div>
                {r.message && (
                  <p className="text-foreground/85 text-[14px] leading-relaxed whitespace-pre-line mb-3">{r.message}</p>
                )}
                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                  <span>From: {r.sponsor_name || "Sponsor"}</span>
                  {r.sponsor_email && <span>· {r.sponsor_email}</span>}
                </div>
                <div className="flex gap-2 flex-wrap">
                  {r.status === "pending" && (
                    <>
                      <a
                        href={`/admin`}
                        onClick={(e) => { e.preventDefault(); setReplying(r.child_id); }}
                        className="inline-flex items-center gap-1.5 text-sm font-600 text-accent hover:underline"
                      >
                        <ArrowRight className="w-4 h-4" /> Post an update for {childName(r.child_id).split(" ")[0]}
                      </a>
                      <button onClick={() => markCompleted(r)} className="inline-flex items-center gap-1.5 text-sm font-600 text-olive hover:underline">
                        <Check className="w-4 h-4" /> Mark completed
                      </button>
                    </>
                  )}
                  <button onClick={() => remove(r)} className="inline-flex items-center gap-1.5 text-sm font-600 text-destructive hover:underline ml-auto">
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick-post modal — prefills the ChildUpdateManager for that child */}
      {replying && (
        <QuickPostUpdate
          childId={replying}
          childName={childName(replying)}
          onClose={() => setReplying(null)}
          onDone={() => { setReplying(null); load(); }}
        />
      )}
    </div>
  );
}

function QuickPostUpdate({ childId, childName, onClose, onDone }) {
  const [body, setBody] = useState("");
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSaving(true);
    try {
      await base44.entities.ChildUpdate.create({
        child_id: childId,
        title: title.trim(),
        body: body.trim(),
        posted_date: new Date().toISOString(),
        is_milestone: false,
        milestone_type: "general",
      });
      // Mark all pending requests for this child as completed
      const reqs = await base44.entities.UpdateRequest.filter({ child_id: childId, status: "pending" }, "-created_date", 50);
      if (reqs.length > 0) {
        await base44.entities.UpdateRequest.bulkUpdate(reqs.map((r) => ({ id: r.id, status: "completed" })));
      }
      onDone();
    } catch (err) {
      alert("Could not save update: " + (err.message || "error"));
    }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-5 bg-foreground/40 backdrop-blur-sm" onClick={onClose}>
      <form onSubmit={save} className="rounded-[1.75rem] bg-card border border-border p-6 sm:p-8 max-w-lg w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="font-hand text-accent text-lg">post an update</p>
            <h3 className="font-heading text-xl font-600">{childName}</h3>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-secondary text-muted-foreground"><X className="w-5 h-5" /></button>
        </div>
        <input
          className="adm-in mb-3"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (optional)"
        />
        <textarea
          className="adm-in resize-none mb-4"
          rows={4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Share news from the child's team…"
          required
        />
        <button type="submit" disabled={saving || !body.trim()} className="btn-warm w-full disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Post & mark requests completed
        </button>
      </form>
    </div>
  );
}