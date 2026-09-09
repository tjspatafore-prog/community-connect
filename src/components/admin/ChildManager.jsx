import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Check, Star } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import ImageUpload from "@/components/admin/ImageUpload";
import { formatCurrency } from "@/lib/impact";

const EMPTY = {
  name: "", age: 5, gender: "Female", location: "", photo_url: "",
  dream: "", bio: "", story: "", sponsorship_amount: 39,
  is_sponsored: false, featured: false, birthday: "",
};

export default function ChildManager() {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.Child.list("-created_date", 200);
      setChildren(all);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        ...editing,
        age: Number(editing.age) || 0,
        sponsorship_amount: Number(editing.sponsorship_amount) || 0,
      };
      if (editing.id) {
        await base44.entities.Child.update(editing.id, data);
      } else {
        await base44.entities.Child.create(data);
      }
      setEditing(null);
      load();
    } catch (err) {
      alert("Could not save child: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (c) => {
    if (!confirm(`Delete "${c.name}"? This cannot be undone.`)) return;
    try {
      await base44.entities.Child.delete(c.id);
      load();
    } catch (e) { alert("Could not delete."); }
  };

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit child" : "New child"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Name" full><input className="adm-in" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required /></Field>
          <Field label="Age"><input type="number" min="0" className="adm-in" value={editing.age} onChange={(e) => setEditing({ ...editing, age: e.target.value })} required /></Field>
          <Field label="Gender"><select className="adm-in" value={editing.gender} onChange={(e) => setEditing({ ...editing, gender: e.target.value })}><option>Female</option><option>Male</option></select></Field>
          <Field label="Location"><input className="adm-in" value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} placeholder="Community / region" /></Field>
          <Field label="Birthday (month/day used for reminders)"><input type="date" className="adm-in" value={editing.birthday || ""} onChange={(e) => setEditing({ ...editing, birthday: e.target.value })} /></Field>
          <Field label="Photo URL" full><ImageUpload value={editing.photo_url} onChange={(url) => setEditing({ ...editing, photo_url: url })} hideLabel /></Field>
          <Field label="Dream (aspires to become)" full><input className="adm-in" value={editing.dream} onChange={(e) => setEditing({ ...editing, dream: e.target.value })} placeholder="e.g. a doctor" /></Field>
          <Field label="Bio (first-person message from the child)" full><textarea className="adm-in" rows={2} value={editing.bio} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} required placeholder="My name is… I love…" /></Field>
          <Field label="Story (longer narrative)" full><textarea className="adm-in" rows={4} value={editing.story} onChange={(e) => setEditing({ ...editing, story: e.target.value })} placeholder="Longer story about the child's life and needs" /></Field>
          <Field label="Sponsorship amount ($/mo)"><input type="number" min="1" className="adm-in" value={editing.sponsorship_amount} onChange={(e) => setEditing({ ...editing, sponsorship_amount: e.target.value })} /></Field>
          <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1">
            <Toggle label="Fully sponsored" checked={editing.is_sponsored} onChange={(v) => setEditing({ ...editing, is_sponsored: v })} />
            <Toggle label="Featured on homepage" checked={editing.featured} onChange={(v) => setEditing({ ...editing, featured: v })} />
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save child
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{children.length} child{children.length !== 1 ? "ren" : ""} · edit photos, bios, sponsorship info</p>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add child</button>
      </div>
      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : children.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <p className="font-heading text-xl mb-2">No children yet.</p>
          <p className="text-muted-foreground text-sm">Add your first child profile to start sponsorship.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {children.map((c) => (
            <div key={c.id} className="rounded-2xl bg-card border border-border overflow-hidden">
              <div className="aspect-square overflow-hidden relative">
                {c.photo_url ? <Image src={c.photo_url} alt={c.name} fittingType="fill" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-secondary" />}
                {c.is_sponsored && <span className="absolute top-2 left-2 text-[10px] font-700 uppercase tracking-wider px-2 py-1 rounded-full bg-olive text-background">Sponsored</span>}
                {c.featured && <span className="absolute top-2 right-2 grid place-items-center w-6 h-6 rounded-full bg-accent text-accent-foreground"><Star className="w-3.5 h-3.5 fill-current" /></span>}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-600 text-sm leading-tight">{c.name}</h3>
                  <span className="font-700 text-sm text-accent shrink-0">{formatCurrency(c.sponsorship_amount)}/mo</span>
                </div>
                <p className="text-muted-foreground text-xs line-clamp-2 mb-1">{c.age} yrs · {c.location || "—"}</p>
                <p className="text-muted-foreground text-xs line-clamp-2 mb-3">{c.dream ? `Dreams of ${c.dream}` : c.bio}</p>
                <div className="flex items-center justify-end gap-1">
                  <button onClick={() => setEditing({ ...c })} className="p-2 rounded-lg hover:bg-secondary"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => remove(c)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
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

function Toggle({ label, checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="inline-flex items-center gap-2 text-sm">
      <span className={`relative w-10 h-6 rounded-full transition-colors ${checked ? "bg-accent" : "bg-muted-foreground/30"}`}>
        <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${checked ? "left-5" : "left-1"}`} />
      </span>
      <span className="font-600 text-foreground">{label}</span>
    </button>
  );
}