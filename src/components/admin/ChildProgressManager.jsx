import React, { useEffect, useState } from "react";
import { Plus, Trash2, X, Loader2, Check, TrendingUp } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function ChildProgressManager() {
  const [children, setChildren] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [kids, prog] = await Promise.all([
        base44.entities.Child.list("-created_date", 200),
        base44.entities.ChildProgress.list("-recorded_date", 100),
      ]);
      setChildren(kids);
      setProgress(prog);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const childName = (id) => children.find((c) => c.id === id)?.name || "Unknown child";

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing.id) {
        await base44.entities.ChildProgress.update(editing.id, editing);
      } else {
        await base44.entities.ChildProgress.create(editing);
      }
      setEditing(null);
      load();
    } catch (err) {
      alert("Could not save progress entry: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (p) => {
    if (!confirm("Delete this progress entry?")) return;
    try { await base44.entities.ChildProgress.delete(p.id); load(); } catch (e) { alert("Could not delete."); }
  };

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit progress entry" : "New progress entry"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Child" full>
            <select className="adm-in" value={editing.child_id} onChange={(e) => setEditing({ ...editing, child_id: e.target.value })} required>
              <option value="">Select a child…</option>
              {children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Recorded date"><input type="date" className="adm-in" value={editing.recorded_date || ""} onChange={(e) => setEditing({ ...editing, recorded_date: e.target.value })} required /></Field>
          <Field label="Grade / education level"><input className="adm-in" value={editing.grade_level || ""} onChange={(e) => setEditing({ ...editing, grade_level: e.target.value })} /></Field>
          <Field label="Health status" full><input className="adm-in" value={editing.health_status || ""} onChange={(e) => setEditing({ ...editing, health_status: e.target.value })} placeholder="e.g. Healthy, up to date on checkups" /></Field>
          <Field label="Academic note" full><textarea className="adm-in" rows={2} value={editing.academic_note || ""} onChange={(e) => setEditing({ ...editing, academic_note: e.target.value })} /></Field>
          <Field label="Current goal" full><input className="adm-in" value={editing.goal || ""} onChange={(e) => setEditing({ ...editing, goal: e.target.value })} placeholder="e.g. Pass end-of-term exams" /></Field>
          <Field label="Recent achievement" full><input className="adm-in" value={editing.achievement || ""} onChange={(e) => setEditing({ ...editing, achievement: e.target.value })} placeholder="e.g. Top of class in reading" /></Field>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save entry
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{progress.length} progress {progress.length !== 1 ? "entries" : "entry"} · sponsors see growth over time in their portal</p>
        <button onClick={() => setEditing({ child_id: "", recorded_date: new Date().toISOString().slice(0, 10) })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add entry</button>
      </div>
      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : progress.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <TrendingUp className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No progress entries yet.</p>
          <p className="text-muted-foreground text-sm">Track education, health, and goals so sponsors see real growth.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {progress.map((p) => (
            <div key={p.id} className="rounded-2xl bg-card border border-border p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-600 text-sm">{childName(p.child_id)} <span className="text-muted-foreground font-500">· {new Date(p.recorded_date).toLocaleDateString()}</span></p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-muted-foreground">
                    {p.grade_level && <span>Grade: <span className="text-foreground font-500">{p.grade_level}</span></span>}
                    {p.health_status && <span>Health: <span className="text-foreground font-500">{p.health_status}</span></span>}
                    {p.goal && <span>Goal: <span className="text-foreground font-500">{p.goal}</span></span>}
                  </div>
                  {p.achievement && <p className="text-xs text-accent mt-1.5">★ {p.achievement}</p>}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => setEditing(p)} className="p-2 rounded-lg hover:bg-secondary text-muted-foreground"><TrendingUp className="w-4 h-4" /></button>
                  <button onClick={() => remove(p)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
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