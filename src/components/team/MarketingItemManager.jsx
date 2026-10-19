import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Plus, Pencil, Trash2, X, Loader2, Check, Calendar, User, ClipboardList } from "lucide-react";

const CATEGORIES = ["SOSTAC Plan", "RACE Plan", "Content Calendar", "Deliverable", "Partner Research", "Fundraising Research"];
const STATUSES = ["not_started", "in_progress", "completed", "blocked"];
const STATUS_LABELS = { not_started: "Not Started", in_progress: "In Progress", completed: "Completed", blocked: "Blocked" };
const STATUS_COLORS = { not_started: "bg-muted text-muted-foreground", in_progress: "bg-accent/15 text-accent", completed: "bg-olive/15 text-olive", blocked: "bg-destructive/15 text-destructive" };

const EMPTY = { title: "", category: "Deliverable", description: "", status: "not_started", assigned_to: "", due_date: "", sort_order: 0 };

export default function MarketingItemManager({ user }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.MarketingItem.list("sort_order", 200);
      setItems(all);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { ...editing, sort_order: Number(editing.sort_order) || 0 };
      if (!data.due_date) delete data.due_date;
      if (editing.id) {
        await base44.entities.MarketingItem.update(editing.id, data);
      } else {
        await base44.entities.MarketingItem.create({ ...data, created_by_email: user?.email || "" });
      }
      setEditing(null);
      load();
    } catch (err) {
      alert("Could not save: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (item) => {
    if (!confirm(`Delete "${item.title}"?`)) return;
    try { await base44.entities.MarketingItem.delete(item.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const filtered = filter === "all" ? items : items.filter((i) => i.category === filter);

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit item" : "New marketing item"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block sm:col-span-2">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Title</span>
            <input className="adm-in mt-1.5" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required />
          </label>
          <label className="block">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Category</span>
            <select className="adm-in mt-1.5" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Status</span>
            <select className="adm-in mt-1.5" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Assigned to</span>
            <input className="adm-in mt-1.5" value={editing.assigned_to || ""} onChange={(e) => setEditing({ ...editing, assigned_to: e.target.value })} placeholder="Team member name" />
          </label>
          <label className="block">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Due date</span>
            <input type="date" className="adm-in mt-1.5" value={editing.due_date || ""} onChange={(e) => setEditing({ ...editing, due_date: e.target.value })} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Description / Details</span>
            <textarea className="adm-in mt-1.5" rows={5} value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Full plan details, notes, or research findings…" />
          </label>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save item
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setFilter("all")} className={`px-3 py-1.5 rounded-full text-xs font-600 ${filter === "all" ? "bg-accent text-accent-foreground" : "bg-secondary"}`}>All</button>
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setFilter(c)} className={`px-3 py-1.5 rounded-full text-xs font-600 ${filter === c ? "bg-accent text-accent-foreground" : "bg-secondary"}`}>{c}</button>
          ))}
        </div>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add item</button>
      </div>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <ClipboardList className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No items yet.</p>
          <p className="text-muted-foreground text-sm">Add a plan, deliverable, or research item to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div key={item.id} className="rounded-2xl bg-card border border-border p-4">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="font-600 text-sm">{item.title}</p>
                    <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${STATUS_COLORS[item.status] || ""}`}>{STATUS_LABELS[item.status] || item.status}</span>
                    <span className="text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">{item.category}</span>
                  </div>
                  {item.description && <p className="text-muted-foreground text-xs line-clamp-2 mb-2">{item.description}</p>}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {item.assigned_to && <span className="flex items-center gap-1"><User className="w-3 h-3" /> {item.assigned_to}</span>}
                    {item.due_date && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(item.due_date).toLocaleDateString()}</span>}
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