import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Plus, Trash2, X, Check, Users, Pencil } from "lucide-react";

const EMPTY = { penpal_email: "", penpal_name: "", child_id: "", source: "manual", active: true, notes: "" };

export default function PenPalManager() {
  const [matches, setMatches] = useState([]);
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const [allMatches, allChildren] = await Promise.all([
      base44.entities.PenPalMatch.list("-created_date", 300),
      base44.entities.Child.list("name", 500),
    ]);
    setMatches(allMatches || []);
    setChildren(allChildren || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const childName = (id) => children.find((c) => c.id === id)?.name || "Unmatched";

  const save = async (e) => {
    e.preventDefault();
    if (!editing.child_id) return;
    setSaving(true);
    try {
      const data = {
        penpal_email: editing.penpal_email.trim().toLowerCase(),
        penpal_name: editing.penpal_name.trim(),
        child_id: editing.child_id,
        source: editing.source || "manual",
        active: editing.active !== false,
        notes: editing.notes || "",
      };
      if (editing.id) await base44.entities.PenPalMatch.update(editing.id, data);
      else await base44.entities.PenPalMatch.create(data);
      setEditing(null);
      await load();
    } catch (err) {
      alert("Could not save this match: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const toggle = async (match) => {
    await base44.entities.PenPalMatch.update(match.id, { active: !match.active });
    await load();
  };

  const remove = async (match) => {
    if (!confirm(`Remove ${match.penpal_name || match.penpal_email}'s match with ${childName(match.child_id)}?`)) return;
    await base44.entities.PenPalMatch.delete(match.id);
    await load();
  };

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit match" : "Match a PenPal with a child"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs font-600 uppercase tracking-wider text-muted-foreground">PenPal email (their app login)</span>
            <input className="adm-in mt-1.5" type="email" value={editing.penpal_email} onChange={(e) => setEditing({ ...editing, penpal_email: e.target.value })} required />
          </label>
          <label className="block">
            <span className="text-xs font-600 uppercase tracking-wider text-muted-foreground">PenPal name</span>
            <input className="adm-in mt-1.5" value={editing.penpal_name} onChange={(e) => setEditing({ ...editing, penpal_name: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-xs font-600 uppercase tracking-wider text-muted-foreground">Child</span>
            <select className="adm-in mt-1.5" value={editing.child_id} onChange={(e) => setEditing({ ...editing, child_id: e.target.value })} required>
              <option value="">Choose a child…</option>
              {children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-600 uppercase tracking-wider text-muted-foreground">How they joined</span>
            <select className="adm-in mt-1.5" value={editing.source} onChange={(e) => setEditing({ ...editing, source: e.target.value })}>
              <option value="manual">Arranged by our team</option>
              <option value="sponsorship">Sponsor of this child</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-600 uppercase tracking-wider text-muted-foreground">Internal note</span>
            <textarea className="adm-in mt-1.5 resize-none" rows={2} value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
          </label>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-5 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save match
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
        <p className="text-muted-foreground text-sm">
          {matches.filter((m) => m.active).length} active match{matches.filter((m) => m.active).length !== 1 ? "es" : ""} · sponsors are matched automatically
        </p>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add match</button>
      </div>

      {loading ? (
        <div className="py-16 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : matches.length === 0 ? (
        <div className="text-center py-14 rounded-[1.5rem] bg-secondary/40 px-6">
          <Users className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-lg mb-1">No PenPals matched yet.</p>
          <p className="text-muted-foreground text-sm">Sponsors of a child get a PenPal conversation automatically. Add a match here to pair anyone else.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {matches.map((m) => (
            <div key={m.id} className="rounded-2xl bg-card border border-border p-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-600 text-sm flex items-center gap-2 flex-wrap">
                  {m.penpal_name || m.penpal_email}
                  {!m.active && <span className="text-[10px] font-700 px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">Paused</span>}
                  <span className="text-[10px] font-700 px-2 py-0.5 rounded-full bg-olive/12 text-olive">{m.source === "sponsorship" ? "Sponsor" : "Team arranged"}</span>
                </p>
                <p className="text-xs text-muted-foreground">{m.penpal_email} · with {childName(m.child_id)}</p>
                {m.notes && <p className="text-xs text-muted-foreground mt-1 italic">{m.notes}</p>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => toggle(m)} className="px-3 py-1.5 rounded-full bg-secondary text-xs font-600 hover:bg-secondary/70">
                  {m.active ? "Pause" : "Resume"}
                </button>
                <button onClick={() => setEditing({ ...m })} className="p-2 rounded-lg hover:bg-secondary"><Pencil className="w-3.5 h-3.5" /></button>
                <button onClick={() => remove(m)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}