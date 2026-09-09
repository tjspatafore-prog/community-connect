import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import ImageUpload from "@/components/admin/ImageUpload";

const EMPTY = { name: "", photo_url: "", quote: "", category: "", full_story: "", is_alumni: false, graduation_year: "", active: true, sort_order: 0 };

export default function StoryManager() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.Story.list("sort_order", 100);
      setStories(all);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { ...editing, sort_order: Number(editing.sort_order) || 0 };
      if (editing.id) {
        await base44.entities.Story.update(editing.id, data);
      } else {
        await base44.entities.Story.create(data);
      }
      setEditing(null);
      load();
    } catch (err) {
      alert("Could not save story: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (s) => {
    if (!confirm(`Delete "${s.name}"?`)) return;
    try { await base44.entities.Story.delete(s.id); load(); } catch (e) { alert("Could not delete."); }
  };

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit story" : "New story"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Name"><input className="adm-in" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required /></Field>
          <Field label="Category (optional)"><input className="adm-in" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} /></Field>
          <Field label="Photo URL" full><ImageUpload value={editing.photo_url} onChange={(url) => setEditing({ ...editing, photo_url: url })} hideLabel /></Field>
          <Field label="Quote (2-3 sentences)" full><textarea className="adm-in" rows={2} value={editing.quote} onChange={(e) => setEditing({ ...editing, quote: e.target.value })} required /></Field>
          <Field label="Full story (optional)" full><textarea className="adm-in" rows={4} value={editing.full_story} onChange={(e) => setEditing({ ...editing, full_story: e.target.value })} /></Field>
          <Field label="Graduation year (optional)"><input type="number" className="adm-in" value={editing.graduation_year || ""} onChange={(e) => setEditing({ ...editing, graduation_year: e.target.value ? Number(e.target.value) : null })} placeholder="e.g. 2024" /></Field>
          <Field label="Sort order"><input type="number" className="adm-in" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: e.target.value })} /></Field>
          <label className={`flex items-center gap-2.5 sm:col-span-2 cursor-pointer`}>
            <input
              type="checkbox"
              checked={!!editing.is_alumni}
              onChange={(e) => setEditing({ ...editing, is_alumni: e.target.checked })}
              className="w-4 h-4 rounded accent-accent"
            />
            <span className="text-sm font-600 text-foreground">Show in Alumni Stories section (graduate success story)</span>
          </label>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save story
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{stories.length} stor{stories.length !== 1 ? "ies" : "y"} · shown in the home carousel</p>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add story</button>
      </div>
      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : stories.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <p className="font-heading text-xl mb-2">No stories yet.</p>
          <p className="text-muted-foreground text-sm">Add a transformation story to feature on the home page.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stories.map((s) => (
            <div key={s.id} className="rounded-2xl bg-card border border-border overflow-hidden">
              <div className="aspect-[16/10] overflow-hidden">
                {s.photo_url ? <Image src={s.photo_url} alt={s.name} fittingType="fill" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-secondary" />}
              </div>
              <div className="p-4">
                <p className="font-600 text-sm leading-tight mb-1">{s.name}</p>
                <p className="text-muted-foreground text-xs line-clamp-3 italic mb-3">"{s.quote}"</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-600 text-muted-foreground">
                    {s.is_alumni && <span className="text-olive">Alumni{s.graduation_year ? ` ${s.graduation_year}` : ""} · </span>}
                    {s.category || "—"}{s.active === false ? " · hidden" : ""}
                  </span>
                  <div className="flex gap-1">
                    <button onClick={() => setEditing({ ...s })} className="p-2 rounded-lg hover:bg-secondary"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => remove(s)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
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