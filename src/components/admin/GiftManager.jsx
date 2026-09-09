import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import ImageUpload from "@/components/admin/ImageUpload";
import { formatCurrency } from "@/lib/impact";

const EMPTY = { title: "", description: "", image_url: "", price: 10, category: "Education", badge: "none", active: true, sort_order: 0 };
const CATEGORIES = ["Education", "Health", "Nutrition", "Facilities", "Emergency", "Community", "Spiritual"];
const BADGES = ["none", "most_needed", "popular"];

export default function GiftManager() {
  const [gifts, setGifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.Gift.list("sort_order", 200);
      setGifts(all);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { ...editing, price: Number(editing.price) || 0, sort_order: Number(editing.sort_order) || 0 };
      if (editing.id) {
        await base44.entities.Gift.update(editing.id, data);
      } else {
        await base44.entities.Gift.create(data);
      }
      setEditing(null);
      load();
    } catch (err) {
      alert("Could not save gift: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (g) => {
    if (!confirm(`Delete "${g.title}"?`)) return;
    try {
      await base44.entities.Gift.delete(g.id);
      load();
    } catch (e) { alert("Could not delete."); }
  };

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit gift" : "New gift"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title" full><input className="adm-in" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required /></Field>
          <Field label="Description" full><textarea className="adm-in" rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} required /></Field>
          <Field label="Image URL" full><ImageUpload value={editing.image_url} onChange={(url) => setEditing({ ...editing, image_url: url })} hideLabel /></Field>
          <Field label="Price ($)"><input type="number" step="1" min="1" className="adm-in" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} required /></Field>
          <Field label="Category"><select className="adm-in" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Badge"><select className="adm-in" value={editing.badge} onChange={(e) => setEditing({ ...editing, badge: e.target.value })}>{BADGES.map((b) => <option key={b} value={b}>{b === "none" ? "None" : b === "most_needed" ? "Most Needed" : "Popular"}</option>)}</select></Field>
          <Field label="Sort order"><input type="number" className="adm-in" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: e.target.value })} /></Field>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save gift
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{gifts.length} gift{gifts.length !== 1 ? "s" : ""} in the catalog</p>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add gift</button>
      </div>
      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : gifts.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <p className="font-heading text-xl mb-2">No gifts yet.</p>
          <p className="text-muted-foreground text-sm">Add your first gift to start the catalog.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gifts.map((g) => (
            <div key={g.id} className="rounded-2xl bg-card border border-border overflow-hidden">
              <div className="aspect-[4/3] overflow-hidden">
                {g.image_url ? <Image src={g.image_url} alt={g.title} fittingType="fill" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-secondary" />}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-600 text-sm leading-tight">{g.title}</h3>
                  <span className="font-700 text-sm text-accent shrink-0">{formatCurrency(g.price)}</span>
                </div>
                <p className="text-muted-foreground text-xs line-clamp-2 mb-3">{g.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-600 text-muted-foreground">{g.category}{g.badge !== "none" ? ` · ${g.badge}` : ""}{g.active === false ? " · hidden" : ""}</span>
                  <div className="flex gap-1">
                    <button onClick={() => setEditing({ ...g })} className="p-2 rounded-lg hover:bg-secondary"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => remove(g)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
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