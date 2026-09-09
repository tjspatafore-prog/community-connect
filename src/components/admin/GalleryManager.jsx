import React, { useEffect, useRef, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Check, UploadCloud, Film, Tag } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import ImageUpload from "@/components/admin/ImageUpload";

const EMPTY = { image_url: "", media_type: "image", categories: [], posted_date: "", active: true, sort_order: 0 };

export default function GalleryManager() {
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ done: 0, total: 0 });
  const [newCat, setNewCat] = useState("");
  const [catSaving, setCatSaving] = useState(false);
  const bulkRef = useRef(null);

  const load = async () => {
    setLoading(true);
    try {
      const [all, cats] = await Promise.all([
        base44.entities.GalleryImage.list("sort_order", 200),
        base44.entities.GalleryCategory.list("sort_order", 100),
      ]);
      setImages(all);
      setCategories(cats);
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
      alert("Could not save: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (img) => {
    if (!confirm("Delete this gallery image?")) return;
    try { await base44.entities.GalleryImage.delete(img.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    const name = newCat.trim();
    if (!name) return;
    setCatSaving(true);
    try {
      await base44.entities.GalleryCategory.create({ name, sort_order: categories.length });
      setNewCat("");
      load();
    } catch (err) {
      alert("Could not add category: " + (err.message || "error"));
    }
    setCatSaving(false);
  };

  const removeCategory = async (cat) => {
    if (!confirm(`Delete the "${cat.name}" category? Existing photos will keep their tags.`)) return;
    try { await base44.entities.GalleryCategory.delete(cat.id); load(); } catch (e) { alert("Could not delete category."); }
  };

  const handleBulk = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (bulkRef.current) bulkRef.current.value = "";
    setBulkBusy(true);
    setBulkProgress({ done: 0, total: files.length });
    let done = 0;
    for (const file of files) {
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        const media_type = file.type.startsWith("video/") ? "video" : "image";
        await base44.entities.GalleryImage.create({
          image_url: file_url,
          media_type,
          categories: [],
          posted_date: new Date().toISOString(),
          active: true,
          sort_order: 0,
        });
      } catch (err) {
        console.error("Bulk upload failed for", file.name, err);
      }
      done++;
      setBulkProgress({ done, total: files.length });
    }
    setBulkBusy(false);
    load();
  };

  const toggleCategory = (name) => {
    const has = (editing.categories || []).includes(name);
    setEditing({
      ...editing,
      categories: has ? editing.categories.filter((c) => c !== name) : [...(editing.categories || []), name],
    });
  };

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit photo" : "New gallery photo"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Media type">
            <select className="adm-in" value={editing.media_type || "image"} onChange={(e) => setEditing({ ...editing, media_type: e.target.value })}>
              <option value="image">Image</option>
              <option value="video">Video</option>
            </select>
          </Field>
          <Field label="Sort order"><input type="number" className="adm-in" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: e.target.value })} /></Field>
          <Field label="Image / video URL" full><ImageUpload value={editing.image_url} onChange={(url) => setEditing({ ...editing, image_url: url })} acceptMedia /></Field>
          <Field label="Categories (click all that apply)" full>
            {categories.length === 0 ? (
              <p className="text-sm text-muted-foreground">No categories yet — add some in the panel above the grid.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const on = (editing.categories || []).includes(cat.name);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.name)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-600 border transition-all ${
                        on ? "bg-accent text-accent-foreground border-accent" : "bg-secondary text-foreground border-border hover:bg-secondary/70"
                      }`}
                    >
                      {on && <Check className="w-3.5 h-3.5" />} {cat.name}
                    </button>
                  );
                })}
              </div>
            )}
          </Field>
          <Field label="Visible">
            <select className="adm-in" value={editing.active ? "true" : "false"} onChange={(e) => setEditing({ ...editing, active: e.target.value === "true" })}>
              <option value="true">Published</option>
              <option value="false">Hidden</option>
            </select>
          </Field>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save photo
        </button>
      </form>
    );
  }

  return (
    <div>
      {/* Category management panel */}
      <div className="rounded-[1.5rem] bg-card border border-border p-5 sm:p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Tag className="w-4 h-4 text-accent" />
          <h3 className="font-heading text-lg font-600">Categories</h3>
          <span className="text-sm text-muted-foreground">— used as filters on the gallery and checkboxes when editing a photo</span>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {categories.length === 0 && <p className="text-sm text-muted-foreground">No categories yet. Add your first one below (e.g. Students, Building, Food).</p>}
          {categories.map((cat) => (
            <span key={cat.id} className="inline-flex items-center gap-1.5 pl-3.5 pr-1.5 py-2 rounded-full bg-secondary border border-border text-sm font-600">
              {cat.name}
              <button onClick={() => removeCategory(cat)} className="grid place-items-center w-5 h-5 rounded-full hover:bg-destructive/15 text-destructive"><X className="w-3 h-3" /></button>
            </span>
          ))}
        </div>
        <form onSubmit={addCategory} className="flex gap-2 max-w-sm">
          <input
            className="adm-in flex-1"
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            placeholder="New category name…"
          />
          <button type="submit" disabled={catSaving} className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-accent text-accent-foreground text-sm font-600 hover:opacity-90 disabled:opacity-60">
            {catSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Add
          </button>
        </form>
      </div>

      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <p className="text-muted-foreground text-sm">{images.length} photo{images.length !== 1 ? "s" : ""} in the gallery</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => bulkRef.current?.click()}
            disabled={bulkBusy}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-secondary border border-border text-sm font-600 hover:bg-secondary/70 transition-colors disabled:opacity-60"
          >
            {bulkBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
            {bulkBusy ? `Uploading ${bulkProgress.done}/${bulkProgress.total}…` : "Bulk upload"}
          </button>
          <button onClick={() => setEditing({ ...EMPTY, posted_date: new Date().toISOString() })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add photo</button>
        </div>
        <input ref={bulkRef} type="file" accept="image/*,video/*" multiple className="hidden" onChange={handleBulk} />
      </div>

      {bulkBusy && (
        <div className="mb-5 rounded-2xl bg-accent/8 border border-accent/20 p-4">
          <div className="flex items-center gap-3 text-sm font-600 text-accent">
            <Loader2 className="w-4 h-4 animate-spin" />
            Uploading {bulkProgress.done} of {bulkProgress.total} files…
          </div>
          <div className="mt-2 h-2 rounded-full bg-accent/15 overflow-hidden">
            <div className="h-full bg-accent transition-all duration-300" style={{ width: `${bulkProgress.total ? (bulkProgress.done / bulkProgress.total) * 100 : 0}%` }} />
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : images.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <p className="font-heading text-xl mb-2">No photos yet.</p>
          <p className="text-muted-foreground text-sm">Add your first photo or use bulk upload to add many at once.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img.id} className="rounded-2xl bg-card border border-border overflow-hidden">
              <div className="aspect-square overflow-hidden bg-secondary relative">
                {img.image_url ? (
                  img.media_type === "video" ? (
                    <video src={img.image_url} className="w-full h-full object-cover" muted playsInline />
                  ) : (
                    <Image src={img.image_url} alt="" fittingType="fill" className="w-full h-full object-cover" />
                  )
                ) : null}
                {img.media_type === "video" && (
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-background/80 backdrop-blur text-xs font-600">
                    <Film className="w-3 h-3" /> Video
                  </span>
                )}
              </div>
              <div className="p-3">
                {(img.categories || []).length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {img.categories.map((c) => (
                      <span key={c} className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[10px] font-700 uppercase tracking-wide">{c}</span>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-600 text-muted-foreground">{img.active === false ? "Hidden" : "Published"}</span>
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