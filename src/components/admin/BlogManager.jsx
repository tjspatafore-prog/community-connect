import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import ImageUpload from "@/components/admin/ImageUpload";

const EMPTY = { title: "", excerpt: "", body: "", author: "", image_url: "", gallery_images: [], video_url: "", category: "", posted_date: "", active: true };

export default function BlogManager() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.BlogPost.list("-posted_date", 200);
      setPosts(all);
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
        gallery_images: (editing.gallery_images || []).filter((u) => u && u.trim()),
        posted_date: editing.posted_date ? new Date(editing.posted_date).toISOString() : new Date().toISOString(),
      };
      if (editing.id) {
        await base44.entities.BlogPost.update(editing.id, data);
      } else {
        await base44.entities.BlogPost.create(data);
      }
      setEditing(null);
      load();
    } catch (err) {
      alert("Could not save post: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (p) => {
    if (!confirm(`Delete "${p.title}"?`)) return;
    try { await base44.entities.BlogPost.delete(p.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const fmtDate = (d) => {
    if (!d) return "";
    try { return new Date(d).toISOString().slice(0, 16); } catch { return ""; }
  };

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit post" : "New blog post"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title" full><input className="adm-in" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required /></Field>
          <Field label="Author"><input className="adm-in" value={editing.author} onChange={(e) => setEditing({ ...editing, author: e.target.value })} /></Field>
          <Field label="Category (optional)"><input className="adm-in" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} /></Field>
          <Field label="Cover image (shown in the blog list)" full><ImageUpload value={editing.image_url} onChange={(url) => setEditing({ ...editing, image_url: url })} hideLabel /></Field>
          <Field label="Gallery images (optional — shows as a carousel on the post)" full>
            <div className="space-y-3">
              {(editing.gallery_images || []).map((img, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className="flex-1">
                    <ImageUpload value={img} onChange={(url) => { const next = [...(editing.gallery_images || [])]; next[i] = url; setEditing({ ...editing, gallery_images: next }); }} hideLabel />
                  </div>
                  <button type="button" onClick={() => setEditing({ ...editing, gallery_images: (editing.gallery_images || []).filter((_, j) => j !== i) })} className="mt-7 p-2 rounded-lg hover:bg-destructive/10 text-destructive"><X className="w-4 h-4" /></button>
                </div>
              ))}
              <button type="button" onClick={() => setEditing({ ...editing, gallery_images: [...(editing.gallery_images || []), ""] })} className="text-sm font-600 text-accent hover:underline">+ Add image</button>
            </div>
          </Field>
          <Field label="Video URL (optional — direct video link or YouTube, shown in place of the cover)" full><input className="adm-in" value={editing.video_url || ""} onChange={(e) => setEditing({ ...editing, video_url: e.target.value })} placeholder="https://…" /></Field>
          <Field label="Excerpt (short summary for the list)" full><textarea className="adm-in" rows={2} value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} /></Field>
          <Field label="Body (full story — use *italic* and line breaks)" full><textarea className="adm-in" rows={8} value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })} required /></Field>
          <Field label="Publish date"><input type="datetime-local" className="adm-in" value={editing.posted_date ? fmtDate(editing.posted_date) : fmtDate(new Date())} onChange={(e) => setEditing({ ...editing, posted_date: e.target.value })} /></Field>
          <Field label="Visible"><select className="adm-in" value={editing.active ? "true" : "false"} onChange={(e) => setEditing({ ...editing, active: e.target.value === "true" })}><option value="true">Published</option><option value="false">Hidden</option></select></Field>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save post
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{posts.length} post{posts.length !== 1 ? "s" : ""} · newest first</p>
        <button onClick={() => setEditing({ ...EMPTY, posted_date: new Date().toISOString() })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add blog post</button>
      </div>
      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <p className="font-heading text-xl mb-2">No blog posts yet.</p>
          <p className="text-muted-foreground text-sm">Add your first post to start sharing stories.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {posts.map((p) => (
            <div key={p.id} className="rounded-2xl bg-card border border-border overflow-hidden">
              <div className="aspect-[16/10] overflow-hidden bg-secondary">
                {p.image_url ? <Image src={p.image_url} alt={p.title} fittingType="fill" className="w-full h-full object-cover" /> : null}
              </div>
              <div className="p-4">
                <h3 className="font-600 text-sm leading-tight mb-1">{p.title}</h3>
                <p className="text-muted-foreground text-xs line-clamp-2 mb-2">{p.excerpt || p.body?.slice(0, 100)}</p>
                <p className="text-xs text-muted-foreground mb-3">
                  {p.author ? `${p.author} · ` : ""}{p.posted_date ? new Date(p.posted_date).toLocaleDateString() : ""}
                  {p.category ? ` · ${p.category}` : ""}{p.active === false ? " · hidden" : ""}
                </p>
                <div className="flex items-center justify-end">
                  <div className="flex gap-1">
                    <button onClick={() => setEditing({ ...p, posted_date: fmtDate(p.posted_date) })} className="p-2 rounded-lg hover:bg-secondary"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => remove(p)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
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