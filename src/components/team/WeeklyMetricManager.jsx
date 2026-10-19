import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Check, Target, ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { base44 } from "@/api/base44Client";

const CHANNELS = ["Social Media", "Paid Ads", "Website", "Donations", "Partnerships", "Email"];
const EMPTY = { week_starting: "", channel: "Website", metric_name: "", baseline: 0, target: 0, actual: 0, notes: "" };

const getMonday = (d) => { const x = new Date(d); const day = x.getDay(); const diff = x.getDate() - day + (day === 0 ? -6 : 1); x.setDate(diff); return x.toISOString().split("T")[0]; };
const fmtDate = (d) => new Date(d + "T00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function WeeklyMetricManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [weekStart, setWeekStart] = useState(getMonday(new Date()));

  const load = async () => {
    setLoading(true);
    try { setItems(await base44.entities.WeeklyMetric.list("-week_starting", 500)); } catch (e) {}
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const d = { ...editing, baseline: Number(editing.baseline) || 0, target: Number(editing.target) || 0, actual: Number(editing.actual) || 0 };
      if (editing.id) await base44.entities.WeeklyMetric.update(editing.id, d);
      else await base44.entities.WeeklyMetric.create(d);
      setEditing(null); load();
    } catch (err) { alert("Could not save: " + (err.message || "error")); }
    setSaving(false);
  };

  const remove = async (item) => {
    if (!confirm(`Delete "${item.metric_name}"?`)) return;
    try { await base44.entities.WeeklyMetric.delete(item.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const shiftWeek = (dir) => { const d = new Date(weekStart + "T00:00"); d.setDate(d.getDate() + dir * 7); setWeekStart(getMonday(d)); };
  const weekMetrics = items.filter(i => i.week_starting === weekStart);
  const nextThursday = (() => { const d = new Date(); const day = d.getDay(); const diff = (4 - day + 7) % 7 || 7; d.setDate(d.getDate() + diff); return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }); })();

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit metric" : "New weekly metric"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Week starting"><input type="date" className="adm-in" value={editing.week_starting} onChange={(e) => setEditing({ ...editing, week_starting: e.target.value })} required /></Field>
          <Field label="Channel"><select className="adm-in" value={editing.channel} onChange={(e) => setEditing({ ...editing, channel: e.target.value })}>{CHANNELS.map(c => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Metric name" full><input className="adm-in" value={editing.metric_name} onChange={(e) => setEditing({ ...editing, metric_name: e.target.value })} placeholder="e.g. Instagram followers, Website visitors" required /></Field>
          <Field label="Baseline"><input type="number" className="adm-in" value={editing.baseline} onChange={(e) => setEditing({ ...editing, baseline: e.target.value })} /></Field>
          <Field label="Target"><input type="number" className="adm-in" value={editing.target} onChange={(e) => setEditing({ ...editing, target: e.target.value })} /></Field>
          <Field label="Actual"><input type="number" className="adm-in" value={editing.actual} onChange={(e) => setEditing({ ...editing, actual: e.target.value })} /></Field>
          <Field label="Notes" full><input className="adm-in" value={editing.notes || ""} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} /></Field>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save metric</button>
      </form>
    );
  }

  return (
    <div>
      {/* Thursday report banner */}
      <div className="rounded-2xl bg-accent/8 border border-accent/20 p-4 mb-5 flex items-center gap-3">
        <Calendar className="w-5 h-5 text-accent shrink-0" />
        <p className="text-sm text-foreground">Next Thursday report: <span className="font-600">{nextThursday}</span></p>
      </div>

      {/* Week navigator */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <button onClick={() => shiftWeek(-1)} className="p-2 rounded-full hover:bg-secondary"><ChevronLeft className="w-4 h-4" /></button>
          <p className="font-heading text-lg font-600">Week of {fmtDate(weekStart)}</p>
          <button onClick={() => shiftWeek(1)} className="p-2 rounded-full hover:bg-secondary"><ChevronRight className="w-4 h-4" /></button>
          {weekStart !== getMonday(new Date()) && <button onClick={() => setWeekStart(getMonday(new Date()))} className="text-xs text-accent hover:underline ml-2">Today</button>}
        </div>
        <button onClick={() => setEditing({ ...EMPTY, week_starting: weekStart })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add metric</button>
      </div>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : weekMetrics.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40"><Target className="w-9 h-9 text-accent/50 mx-auto mb-3" /><p className="font-heading text-xl mb-2">No metrics for this week.</p><p className="text-muted-foreground text-sm">Add a metric to start tracking baseline, target, and actual.</p></div>
      ) : (
        <div className="space-y-5">
          {CHANNELS.map(ch => {
            const metrics = weekMetrics.filter(m => m.channel === ch);
            if (metrics.length === 0) return null;
            return (
              <div key={ch}>
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-700 mb-2">{ch}</p>
                <div className="space-y-2">
                  {metrics.map(m => {
                    const pct = m.target > 0 ? Math.min((m.actual / m.target) * 100, 100) : 0;
                    return (
                      <div key={m.id} className="rounded-2xl bg-card border border-border p-4">
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="flex-1 min-w-0">
                            <p className="font-600 text-sm">{m.metric_name}</p>
                            {m.notes && <p className="text-xs text-muted-foreground mt-0.5">{m.notes}</p>}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button onClick={() => setEditing({ ...m })} className="p-1.5 rounded-lg hover:bg-secondary"><Pencil className="w-3.5 h-3.5" /></button>
                            <button onClick={() => remove(m)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2 mb-2">
                          <Metric label="Baseline" value={m.baseline} />
                          <Metric label="Target" value={m.target} />
                          <Metric label="Actual" value={m.actual} highlight />
                        </div>
                        <div className="h-2 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1 text-right">{pct.toFixed(0)}% of target</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Metric({ label, value, highlight }) {
  return (
    <div className={`rounded-xl p-2.5 text-center ${highlight ? "bg-accent/10" : "bg-secondary/50"}`}>
      <p className={`font-heading text-lg font-600 leading-none ${highlight ? "text-accent" : ""}`}>{Number(value || 0).toLocaleString()}</p>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">{label}</p>
    </div>
  );
}

function Field({ label, full, children }) {
  return <label className={`block ${full ? "sm:col-span-2" : ""}`}><span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">{label}</span><div className="mt-1.5">{children}</div></label>;
}