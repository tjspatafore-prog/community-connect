import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Check, AlertCircle, Flag } from "lucide-react";
import { base44 } from "@/api/base44Client";

const EMPTY = { title: "", description: "", category: "Website", status: "not_started", priority: "medium", owner: "", due_date: "", dependency_notes: "", completed_date: "", sort_order: 0 };

const CATEGORIES = ["Website", "Content", "Marketing", "Fundraising", "Operations", "Other"];
const STATUSES = ["not_started", "in_progress", "blocked", "completed"];
const PRIORITIES = ["low", "medium", "high", "critical"];

const STATUS_STYLES = { not_started: "bg-secondary text-muted-foreground", in_progress: "bg-accent/15 text-accent", blocked: "bg-destructive/15 text-destructive", completed: "bg-olive/15 text-olive" };
const PRIORITY_STYLES = { low: "bg-secondary text-muted-foreground", medium: "bg-accent/10 text-accent", high: "bg-accent/20 text-accent", critical: "bg-destructive/15 text-destructive" };

const fmtStatus = (s) => s.replace(/_/g, " ");

export default function RequirementManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setLoading(true);
    try { setItems(await base44.entities.ClientRequirement.list("sort_order", 200)); } catch (e) {}
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const d = { ...editing, sort_order: Number(editing.sort_order) || 0 };
      if (!d.due_date) delete d.due_date;
      if (!d.completed_date) delete d.completed_date;
      if (editing.id) await base44.entities.ClientRequirement.update(editing.id, d);
      else await base44.entities.ClientRequirement.create(d);
      setEditing(null); load();
    } catch (err) { alert("Could not save: " + (err.message || "error")); }
    setSaving(false);
  };

  const remove = async (item) => {
    if (!confirm(`Delete "${item.title}"?`)) return;
    try { await base44.entities.ClientRequirement.delete(item.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const isOverdue = (item) => item.due_date && item.status !== "completed" && new Date(item.due_date) < new Date(new Date().toDateString());
  const filtered = filter === "all" ? items : items.filter(i => i.status === filter);
  const blockedCount = items.filter(i => i.status === "blocked").length;
  const overdueCount = items.filter(isOverdue).length;

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit requirement" : "New client requirement"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title" full><input className="adm-in" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required /></Field>
          <Field label="Description" full><textarea className="adm-in" rows={3} value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
          <Field label="Category"><select className="adm-in" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Priority"><select className="adm-in" value={editing.priority} onChange={(e) => setEditing({ ...editing, priority: e.target.value })}>{PRIORITIES.map(p => <option key={p}>{p}</option>)}</select></Field>
          <Field label="Status"><select className="adm-in" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>{STATUSES.map(s => <option key={s} value={s}>{fmtStatus(s)}</option>)}</select></Field>
          <Field label="Owner"><input className="adm-in" value={editing.owner || ""} onChange={(e) => setEditing({ ...editing, owner: e.target.value })} placeholder="Team member" /></Field>
          <Field label="Due date"><input type="date" className="adm-in" value={editing.due_date || ""} onChange={(e) => setEditing({ ...editing, due_date: e.target.value })} /></Field>
          <Field label="Completed date"><input type="date" className="adm-in" value={editing.completed_date || ""} onChange={(e) => setEditing({ ...editing, completed_date: e.target.value })} /></Field>
          <Field label="Dependency / blocker notes" full><textarea className="adm-in" rows={2} value={editing.dependency_notes || ""} onChange={(e) => setEditing({ ...editing, dependency_notes: e.target.value })} placeholder="What does this depend on? What is blocking it?" /></Field>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save requirement</button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <p className="text-muted-foreground text-sm">{items.length} requirement{items.length !== 1 ? "s" : ""}{blockedCount > 0 && ` · ${blockedCount} blocked`}{overdueCount > 0 && ` · ${overdueCount} overdue`}</p>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add requirement</button>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        <FilterPill active={filter === "all"} onClick={() => setFilter("all")}>All</FilterPill>
        {STATUSES.map(s => <FilterPill key={s} active={filter === s} onClick={() => setFilter(s)}>{fmtStatus(s)}</FilterPill>)}
      </div>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40"><Flag className="w-9 h-9 text-accent/50 mx-auto mb-3" /><p className="font-heading text-xl mb-2">No requirements yet.</p><p className="text-muted-foreground text-sm">Add a client requirement to start tracking.</p></div>
      ) : (
        <div className="space-y-3">
          {filtered.map(item => (
            <div key={item.id} className={`rounded-2xl bg-card border p-4 ${isOverdue(item) ? "border-destructive/40" : "border-border"}`}>
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="font-600 text-sm">{item.title}</p>
                    <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${STATUS_STYLES[item.status]}`}>{fmtStatus(item.status)}</span>
                    <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${PRIORITY_STYLES[item.priority]}`}>{item.priority}</span>
                    {isOverdue(item) && <span className="text-[10px] font-600 px-2 py-0.5 rounded-full bg-destructive/15 text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" /> overdue</span>}
                  </div>
                  {item.description && <p className="text-muted-foreground text-xs line-clamp-2 mb-2">{item.description}</p>}
                  <div className="flex items-center gap-3 text-xs flex-wrap">
                    <span className="text-muted-foreground">{item.category}</span>
                    {item.owner && <span className="text-muted-foreground">· {item.owner}</span>}
                    {item.due_date && <span className={isOverdue(item) ? "text-destructive font-600" : "text-muted-foreground"}>· Due {new Date(item.due_date).toLocaleDateString()}</span>}
                  </div>
                  {item.dependency_notes && <p className="text-xs text-destructive/80 mt-2 flex items-start gap-1.5"><AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" /> {item.dependency_notes}</p>}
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