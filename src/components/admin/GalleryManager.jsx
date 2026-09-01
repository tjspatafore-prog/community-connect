import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import ImageUpload from "@/components/admin/ImageUpload";

const EMPTY = { image_url: "", caption: "", caption_position: "below", posted_date: "", active: true, sort_order: 0 };

export default function GalleryManager() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.GalleryImage.list("sort_order", 200);
      setImages(all);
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
        sort_order: Number(editing.sort_order) || 0,
        posted_date: editing.posted_date ? new Date(editing.posted_date).toISOString() : new Date().toISOString(),
      };
      if (editing.id) {
        await base44.entities.GalleryImage.update(editing.id, data);
      } else {
        await base44.entities.GalleryImage.create(data);
      }
      setEditing(null);
      load();
    } catch (err) {
      alert("Could not save image: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (img) => {
    if (!confirm("Delete this gallery image?")) return;
    try { await base44.entities.GalleryImage.delete(img.id); load(); } catch (e) { alert("Could not delete."); }
  };

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit photo" : "New gallery photo"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Image" full><ImageUpload value={editing.image_url} onChange={(url) => setEditing({ ...editing, image_url: url })} /></Field>
          <Field label="Caption (supports *italic* and line breaks)" full><textarea className="adm-in" rows={3} value={editing.caption} onChange={(e) => setEditing({ ...editing, caption: e.target.value })} required /></Field>
          <Field label="Caption position"><select className="adm-in" value={editing.caption_position} onChange={(e) => setEditing({ ...editing, caption_position: e.target.value })}><option value="below">Below image</option><option value="above">Above image</option></select></Field>
          <Field label="Sort order"><input type="number" className="adm-in" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: e.target.value })} /></Field>
          <Field label="Visible"><select className="adm-in" value={editing.active ? "true" : "false"} onChange={(e) => setEditing({ ...editing, active: e.target.value === "true" })}><option value="true">Published</option><option value="false">Hidden</option></select></Field>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save photo
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{images.length} photo{images.length !== 1 ? "s" : ""} in the gallery</p>
        <button onClick={() => setEditing({ ...EMPTY, posted_date: new Date().toISOString() })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add photo</button>
      </div>
      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : images.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <p className="font-heading text-xl mb-2">No photos yet.</p>
          <p className="text-muted-foreground text-sm">Add your first photo to start the gallery.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img.id} className="rounded-2xl bg-card border border-border overflow-hidden">
              <div className="aspect-square overflow-hidden bg-secondary">
                {img.image_url ? <Image src={img.image_url} alt={img.caption} fittingType="fill" className="w-full h-full object-cover" /> : null}
              </div>
              <div className="p-3">
                <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{img.caption}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-600 text-muted-foreground">{img.caption_position}{img.active === false ? " · hidden" : ""}</span>
                  <div className="flex gap-1">
                    <button onClick={() => setEditing({ ...img })} className="p-2 rounded-lg hover:bg-secondary"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => remove(img)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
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