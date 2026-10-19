import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Check, Mail, RotateCcw, FileCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";

const EMPTY = { title: "", description: "", content_type: "Blog Post", status: "draft", owner: "", due_date: "", approval_email: "", approval_date: "", revision_count: 0, publish_date: "", notes: "", sort_order: 0 };

const CONTENT_TYPES = ["Blog Post", "Social Media", "Newsletter", "Email Campaign", "Video", "Graphic", "Landing Page", "Other"];
const STATUSES = ["draft", "pending_approval", "approved", "needs_revision", "published"];

const STATUS_STYLES = { draft: "bg-secondary text-muted-foreground", pending_approval: "bg-accent/15 text-accent", approved: "bg-olive/15 text-olive", needs_revision: "bg-destructive/15 text-destructive", published: "bg-olive/20 text-olive" };
const fmtStatus = (s) => s.replace(/_/g, " ");

export default function DeliverableManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setLoading(true);
    try { setItems(await base44.entities.ContentDeliverable.list("sort_order", 200)); } catch (e) {}
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const d = { ...editing, sort_order: Number(editing.sort_order) || 0, revision_count: Number(editing.revision_count) || 0 };
      ["due_date", "approval_date", "publish_date"].forEach(f => { if (!d[f]) delete d[f]; });
      if (editing.id) await base44.entities.ContentDeliverable.update(editing.id, d);
      else await base44.entities.ContentDeliverable.create(d);
      setEditing(null); load();
    } catch (err) { alert("Could not save: " + (err.message || "error")); }
    setSaving(false);
  };

  const remove = async (item) => {
    if (!confirm(`Delete "${item.title}"?`)) return;
    try { await base44.entities.ContentDeliverable.delete(item.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const isOverdue = (item) => item.due_date && item.status !== "published" && item.status !== "approved" && new Date(item.due_date) < new Date(new Date().toDateString());
  const filtered = filter === "all" ? items : items.filter(i => i.status === filter);
  const pendingApproval = items.filter(i => i.status === "pending_approval").length;

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit deliverable" : "New content deliverable"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title" full><input className="adm-in" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required /></Field>
          <Field label="Description" full><textarea className="adm-in" rows={2} value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
          <Field label="Content type"><select className="adm-in" value={editing.content_type} onChange={(e) => setEditing({ ...editing, content_type: e.target.value })}>{CONTENT_TYPES.map(c => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Status"><select className="adm-in" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>{STATUSES.map(s => <option key={s} value={s}>{fmtStatus(s)}</option>)}</select></Field>
          <Field label="Owner"><input className="adm-in" value={editing.owner || ""} onChange={(e) => setEditing({ ...editing, owner: e.target.value })} /></Field>
          <Field label="Due date"><input type="date" className="adm-in" value={editing.due_date || ""} onChange={(e) => setEditing({ ...editing, due_date: e.target.value })} /></Field>
          <Field label="Approval email"><input type="email" className="adm-in" value={editing.approval_email || ""} onChange={(e) => setEditing({ ...editing, approval_email: e.target.value })} placeholder="Who needs to approve" /></Field>
          <Field label="Approval date"><input type="date" className="adm-in" value={editing.approval_date || ""} onChange={(e) => setEditing({ ...editing, approval_date: e.target.value })} /></Field>
          <Field label="Revision count"><input type="number" className="adm-in" value={editing.revision_count} onChange={(e) => setEditing({ ...editing, revision_count: e.target.value })} min="0" /></Field>
          <Field label="Publish date"><input type="date" className="adm-in" value={editing.publish_date || ""} onChange={(e) => setEditing({ ...editing, publish_date: e.target.value })} /></Field>
          <Field label="Notes" full><textarea className="adm-in" rows={2} value={editing.notes || ""} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} /></Field>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save deliverable</button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <p className="text-muted-foreground text-sm">{items.length} deliverable{items.length !== 1 ? "s" : ""}{pendingApproval > 0 && ` · ${pendingApproval} pending approval`}</p>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add deliverable</button>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        <FilterPill active={filter === "all"} onClick={() => setFilter("all")}>All</FilterPill>
        {STATUSES.map(s => <FilterPill key={s} active={filter === s} onClick={() => setFilter(s)}>{fmtStatus(s)}</FilterPill>)}
      </div>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40"><FileCheck className="w-9 h-9 text-accent/50 mx-auto mb-3" /><p className="font-heading text-xl mb-2">No deliverables yet.</p><p className="text-muted-foreground text-sm">Add a content deliverable to track approvals.</p></div>
      ) : (
        <div className="space-y-3">
          {filtered.map(item => (
            <div key={item.id} className={`rounded-2xl bg-card border p-4 ${isOverdue(item) ? "border-destructive/40" : "border-border"}`}>
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="font-600 text-sm">{item.title}</p>
                    <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${STATUS_STYLES[item.status]}`}>{fmtStatus(item.status)}</span>
                    <span className="text-[10px] text-muted-foreground bg-secondary/60 px-2 py-0.5 rounded-full">{item.content_type}</span>
                    {(item.revision_count || 0) > 0 && <span className="text-[10px] font-600 px-2 py-0.5 rounded-full bg-destructive/10 text-destructive flex items-center gap-1"><RotateCcw className="w-3 h-3" /> {item.revision_count} rev</span>}
                  </div>
                  {item.description && <p className="text-muted-foreground text-xs line-clamp-2 mb-2">{item.description}</p>}
                  <div className="flex items-center gap-3 text-xs flex-wrap">
                    {item.owner && <span className="text-muted-foreground">{item.owner}</span>}
                    {item.due_date && <span className={isOverdue(item) ? "text-destructive font-600" : "text-muted-foreground"}>· Due {new Date(item.due_date).toLocaleDateString()}</span>}
                    {item.approval_email && <span className="text-accent flex items-center gap-1">· <Mail className="w-3 h-3" /> {item.approval_email}</span>}
                    {item.publish_date && <span className="text-olive">· Published {new Date(item.publish_date).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => setEditing({ ...item })} className="p-2 rounded-lg hover:bg-secondary"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => remove(item)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterPill({ active, onClick, children }) {
  return <button onClick={onClick} className={`px-3 py-1.5 rounded-full text-xs font-600 transition-all ${active ? "bg-accent text-accent-foreground" : "bg-secondary text-foreground hover:bg-secondary/70"}`}>{children}</button>;
}

function Field({ label, full, children }) {
  return <label className={`block ${full ? "sm:col-span-2" : ""}`}><span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">{label}</span><div className="mt-1.5">{children}</div></label>;
}