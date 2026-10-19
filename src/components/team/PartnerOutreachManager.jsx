import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Check, Mail, Clock, Flag, Building2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

const EMPTY = { name: "", type: "Fundraising Platform", status: "researching", contact_name: "", contact_email: "", last_contact_date: "", next_action_date: "", next_action: "", handover_ready: false, notes: "", sort_order: 0 };

const TYPES = ["Fundraising Platform", "Partner Organization", "Sponsor", "Media Outlet", "Other"];
const STATUSES = ["researching", "contacted", "in_discussion", "confirmed", "declined", "on_hold"];

const STATUS_STYLES = { researching: "bg-secondary text-muted-foreground", contacted: "bg-accent/15 text-accent", in_discussion: "bg-accent/20 text-accent", confirmed: "bg-olive/15 text-olive", declined: "bg-destructive/15 text-destructive", on_hold: "bg-secondary text-muted-foreground" };
const fmtStatus = (s) => s.replace(/_/g, " ");

const HANDOVER_DATE = new Date("2026-12-24");

export default function PartnerOutreachManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setItems(await base44.entities.PartnerOutreach.list("sort_order", 200)); } catch (e) {}
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const d = { ...editing, sort_order: Number(editing.sort_order) || 0, handover_ready: !!editing.handover_ready };
      ["last_contact_date", "next_action_date"].forEach(f => { if (!d[f]) delete d[f]; });
      if (editing.id) await base44.entities.PartnerOutreach.update(editing.id, d);
      else await base44.entities.PartnerOutreach.create(d);
      setEditing(null); load();
    } catch (err) { alert("Could not save: " + (err.message || "error")); }
    setSaving(false);
  };

  const remove = async (item) => {
    if (!confirm(`Delete "${item.name}"?`)) return;
    try { await base44.entities.PartnerOutreach.delete(item.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const daysUntilHandover = Math.ceil((HANDOVER_DATE - new Date()) / (1000 * 60 * 60 * 24));
  const handoverReadyCount = items.filter(i => i.handover_ready).length;

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit partner" : "New partner / platform"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Name"><input className="adm-in" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required /></Field>
          <Field label="Type"><select className="adm-in" value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value })}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Status"><select className="adm-in" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>{STATUSES.map(s => <option key={s} value={s}>{fmtStatus(s)}</option>)}</select></Field>
          <Field label="Contact name"><input className="adm-in" value={editing.contact_name || ""} onChange={(e) => setEditing({ ...editing, contact_name: e.target.value })} /></Field>
          <Field label="Contact email"><input type="email" className="adm-in" value={editing.contact_email || ""} onChange={(e) => setEditing({ ...editing, contact_email: e.target.value })} /></Field>
          <Field label="Last contact date"><input type="date" className="adm-in" value={editing.last_contact_date || ""} onChange={(e) => setEditing({ ...editing, last_contact_date: e.target.value })} /></Field>
          <Field label="Next action date"><input type="date" className="adm-in" value={editing.next_action_date || ""} onChange={(e) => setEditing({ ...editing, next_action_date: e.target.value })} /></Field>
          <Field label="Next action" full><input className="adm-in" value={editing.next_action || ""} onChange={(e) => setEditing({ ...editing, next_action: e.target.value })} placeholder="What needs to happen next" /></Field>
          <Field label="Notes" full><textarea className="adm-in" rows={2} value={editing.notes || ""} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} /></Field>
          <label className="flex items-center gap-2 sm:col-span-2 cursor-pointer">
            <input type="checkbox" checked={!!editing.handover_ready} onChange={(e) => setEditing({ ...editing, handover_ready: e.target.checked })} className="w-4 h-4 rounded accent-accent" />
            <span className="text-sm font-600">Handover materials prepared</span>
          </label>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save partner</button>
      </form>
    );
  }

  return (
    <div>
      {/* Handover countdown banner */}
      <div className={`rounded-2xl border p-4 mb-5 flex items-center gap-3 ${daysUntilHandover <= 30 ? "bg-destructive/8 border-destructive/30" : "bg-accent/8 border-accent/20"}`}>
        <Flag className={`w-5 h-5 shrink-0 ${daysUntilHandover <= 30 ? "text-destructive" : "text-accent"}`} />
        <div>
          <p className="text-sm font-600">Handover deadline: December 24, 2026</p>
          <p className="text-xs text-muted-foreground">{daysUntilHandover > 0 ? `${daysUntilHandover} days remaining` : "Deadline passed"} · {handoverReadyCount} of {items.length} partners ready</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{items.length} partner{items.length !== 1 ? "s" : ""} · {handoverReadyCount} handover-ready</p>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add partner</button>
      </div>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40"><Building2 className="w-9 h-9 text-accent/50 mx-auto mb-3" /><p className="font-heading text-xl mb-2">No partners yet.</p><p className="text-muted-foreground text-sm">Add a fundraising platform or partner organization to track outreach.</p></div>
      ) : (
        <div className="space-y-5">
          {TYPES.map(type => {
            const partners = items.filter(i => i.type === type);
            if (partners.length === 0) return null;
            return (
              <div key={type}>
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-700 mb-2">{type}</p>
                <div className="space-y-2">
                  {partners.map(p => {
                    const actionOverdue = p.next_action_date && p.status !== "confirmed" && p.status !== "declined" && new Date(p.next_action_date) < new Date(new Date().toDateString());
                    return (
                      <div key={p.id} className="rounded-2xl bg-card border border-border p-4">
                        <div className="flex items-start gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <p className="font-600 text-sm">{p.name}</p>
                              <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${STATUS_STYLES[p.status]}`}>{fmtStatus(p.status)}</span>
                              {p.handover_ready && <span className="text-[10px] font-600 px-2 py-0.5 rounded-full bg-olive/15 text-olive flex items-center gap-1"><Check className="w-3 h-3" /> handover ready</span>}
                            </div>
                            <div className="flex items-center gap-3 text-xs flex-wrap">
                              {p.contact_name && <span className="text-muted-foreground">{p.contact_name}</span>}
                              {p.contact_email && <span className="text-accent flex items-center gap-1"><Mail className="w-3 h-3" /> {p.contact_email}</span>}
                              {p.last_contact_date && <span className="text-muted-foreground">· Last contact {new Date(p.last_contact_date).toLocaleDateString()}</span>}
                            </div>
                            {p.next_action && <p className="text-xs text-foreground mt-2 flex items-start gap-1.5"><Clock className="w-3.5 h-3.5 mt-0.5 shrink-0 text-accent" /> {p.next_action}{p.next_action_date && <span className={actionOverdue ? "text-destructive font-600 ml-1" : "text-muted-foreground ml-1"}>· {new Date(p.next_action_date).toLocaleDateString()}{actionOverdue ? " (overdue)" : ""}</span>}</p>}
                            {p.notes && <p className="text-xs text-muted-foreground mt-1.5 italic">{p.notes}</p>}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button onClick={() => setEditing({ ...p })} className="p-2 rounded-lg hover:bg-secondary"><Pencil className="w-3.5 h-3.5" /></button>
                            <button onClick={() => remove(p)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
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

function Field({ label, full, children }) {
  return <label className={`block ${full ? "sm:col-span-2" : ""}`}><span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">{label}</span><div className="mt-1.5">{children}</div></label>;
}