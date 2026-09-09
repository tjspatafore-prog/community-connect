import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Check, Users, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";

const EMPTY = { title: "", description: "", location: "", date: "", active: true, sort_order: 0 };

export default function VolunteerManager() {
  const [opportunities, setOpportunities] = useState([]);
  const [signups, setSignups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [viewSignupsFor, setViewSignupsFor] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [ops, allSignups] = await Promise.all([
        base44.entities.VolunteerOpportunity.list("sort_order", 100),
        base44.entities.VolunteerSignup.list("-signed_up_date", 200),
      ]);
      setOpportunities(ops);
      setSignups(allSignups);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { ...editing, sort_order: Number(editing.sort_order) || 0 };
      if (!data.date) delete data.date;
      if (editing.id) {
        await base44.entities.VolunteerOpportunity.update(editing.id, data);
      } else {
        await base44.entities.VolunteerOpportunity.create(data);
      }
      setEditing(null);
      load();
    } catch (err) {
      alert("Could not save: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (o) => {
    if (!confirm(`Delete "${o.title}"?`)) return;
    try { await base44.entities.VolunteerOpportunity.delete(o.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const signupCount = (oppId) => signups.filter((s) => s.opportunity_id === oppId).length;

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit opportunity" : "New volunteer opportunity"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title" full><input className="adm-in" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required /></Field>
          <Field label="Description" full><textarea className="adm-in" rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} required /></Field>
          <Field label="Location (optional)"><input className="adm-in" value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} /></Field>
          <Field label="Date (optional)"><input type="date" className="adm-in" value={editing.date || ""} onChange={(e) => setEditing({ ...editing, date: e.target.value })} /></Field>
          <Field label="Sort order"><input type="number" className="adm-in" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: e.target.value })} /></Field>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save opportunity
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{opportunities.length} opportunit{opportunities.length !== 1 ? "ies" : "y"} · {signups.length} total sign-up{signups.length !== 1 ? "s" : ""}</p>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add opportunity</button>
      </div>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : opportunities.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <Users className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No opportunities yet.</p>
          <p className="text-muted-foreground text-sm">Add a volunteer opportunity for visitors to sign up.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {opportunities.map((o) => {
            const count = signupCount(o.id);
            return (
              <div key={o.id} className="rounded-2xl bg-card border border-border p-4">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-600 text-sm">{o.title}</p>
                      {o.active === false && <span className="text-xs text-muted-foreground">· hidden</span>}
                    </div>
                    <p className="text-muted-foreground text-xs line-clamp-2 mb-2">{o.description}</p>
                    <div className="flex items-center gap-3 text-xs">
                      {o.location && <span className="text-muted-foreground">{o.location}</span>}
                      {o.date && <span className="text-muted-foreground">{new Date(o.date).toLocaleDateString()}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => setViewSignupsFor(o)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-xs font-600 hover:bg-secondary/70">
                      <Users className="w-3.5 h-3.5" /> {count} signup{count !== 1 ? "s" : ""}
                    </button>
                    <button onClick={() => setEditing({ ...o })} className="p-2 rounded-lg hover:bg-secondary"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => remove(o)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Signups modal */}
      {viewSignupsFor && (
        <div className="fixed inset-0 z-50 grid place-items-center p-5 bg-foreground/40 backdrop-blur-sm" onClick={() => setViewSignupsFor(null)}>
          <div className="rounded-[1.75rem] bg-card border border-border p-6 sm:p-8 max-w-lg w-full shadow-2xl max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="font-hand text-accent text-lg">sign-ups for</p>
                <h3 className="font-heading text-xl font-600">{viewSignupsFor.title}</h3>
              </div>
              <button onClick={() => setViewSignupsFor(null)} className="p-2 rounded-full hover:bg-secondary text-muted-foreground">✕</button>
            </div>
            {signupCount(viewSignupsFor.id) === 0 ? (
              <p className="text-center py-8 text-muted-foreground text-sm">No sign-ups yet for this opportunity.</p>
            ) : (
              <div className="space-y-3">
                {signups.filter((s) => s.opportunity_id === viewSignupsFor.id).map((s) => (
                  <div key={s.id} className="rounded-xl bg-secondary/50 p-4">
                    <p className="font-600 text-sm">{s.name}</p>
                    <a href={`mailto:${s.email}`} className="text-xs text-accent flex items-center gap-1 mt-0.5"><Mail className="w-3 h-3" /> {s.email}</a>
                    {s.interest_note && <p className="text-xs text-muted-foreground mt-2 italic">"{s.interest_note}"</p>}
                    <p className="text-[10px] text-muted-foreground mt-1.5">{new Date(s.signed_up_date).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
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