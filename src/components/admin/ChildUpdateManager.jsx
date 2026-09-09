import React, { useEffect, useState } from "react";
import { Plus, Trash2, X, Loader2, Check, Baby, Star, Cake } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import ImageUpload from "@/components/admin/ImageUpload";

export default function ChildUpdateManager() {
  const [children, setChildren] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [reminding, setReminding] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [kids, ups] = await Promise.all([
        base44.entities.Child.list("-created_date", 200),
        base44.entities.ChildUpdate.list("-created_date", 100),
      ]);
      setChildren(kids);
      setUpdates(ups);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const childName = (id) => children.find((c) => c.id === id)?.name || "Unknown child";

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { ...editing, posted_date: editing.posted_date || new Date().toISOString() };
      if (editing.id) {
        await base44.entities.ChildUpdate.update(editing.id, data);
      } else {
        await base44.entities.ChildUpdate.create(data);
      }
      setEditing(null);
      load();
    } catch (err) {
      alert("Could not save update: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (u) => {
    if (!confirm("Delete this update?")) return;
    try { await base44.entities.ChildUpdate.delete(u.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const sendReminders = async () => {
    setReminding(true);
    try {
      const res = await base44.functions.invoke("sendBirthdayReminders", { days_ahead: 14, origin: window.location.origin });
      const data = res?.data;
      alert(`Sent ${data?.sent || 0} birthday reminder${(data?.sent || 0) !== 1 ? "s" : ""} (checked ${data?.checked || 0} children).`);
    } catch (e) {
      alert("Could not send reminders right now. Please try again later.");
    }
    setReminding(false);
  };

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit update" : "New child update"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Child" full>
            <select className="adm-in" value={editing.child_id} onChange={(e) => setEditing({ ...editing, child_id: e.target.value })} required>
              <option value="">Select a child…</option>
              {children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Title (optional)" full><input className="adm-in" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
          <Field label="Update message" full><textarea className="adm-in" rows={3} value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })} required /></Field>
          <Field label="Photo URL (optional)" full><ImageUpload value={editing.photo_url} onChange={(url) => setEditing({ ...editing, photo_url: url })} hideLabel /></Field>
          <Field label="Video URL (optional)" full><ImageUpload value={editing.video_url || ""} onChange={(url) => setEditing({ ...editing, video_url: url })} acceptMedia hideLabel /></Field>
          <Field label="Prayer request (optional)" full><textarea className="adm-in" rows={2} value={editing.prayer_request || ""} onChange={(e) => setEditing({ ...editing, prayer_request: e.target.value })} placeholder="A specific prayer need to share with the sponsor" /></Field>
          <Field label="Milestone">
            <select className="adm-in" value={editing.is_milestone ? "yes" : "no"} onChange={(e) => setEditing({ ...editing, is_milestone: e.target.value === "yes", milestone_type: e.target.value === "yes" ? (editing.milestone_type || "general") : "general" })}>
              <option value="no">Regular update</option>
              <option value="yes">Milestone</option>
            </select>
          </Field>
          {editing.is_milestone && (
            <Field label="Milestone type">
              <select className="adm-in" value={editing.milestone_type || "general"} onChange={(e) => setEditing({ ...editing, milestone_type: e.target.value })}>
                <option value="general">General</option>
                <option value="birthday">Birthday</option>
                <option value="graduation">Graduation</option>
                <option value="new_grade">New grade</option>
                <option value="health">Health</option>
                <option value="achievement">Achievement</option>
              </select>
            </Field>
          )}
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save update
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{updates.length} update{updates.length !== 1 ? "s" : ""} · sponsors see the latest on their portal</p>
        <div className="flex items-center gap-2">
          <button onClick={sendReminders} disabled={reminding} className="btn-outline-warm !py-2.5 !px-5 !text-sm disabled:opacity-60"><Cake className="w-4 h-4" /> {reminding ? "Sending…" : "Send birthday reminders"}</button>
          <button onClick={() => setEditing({ child_id: "", title: "", body: "", photo_url: "", video_url: "", prayer_request: "", is_milestone: false, milestone_type: "general" })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add update</button>
        </div>
      </div>
      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : updates.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <Baby className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No updates yet.</p>
          <p className="text-muted-foreground text-sm">Post an update so sponsors see news from their child.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {updates.map((u) => (
            <div key={u.id} className="rounded-2xl bg-card border border-border p-4 flex items-start gap-4">
              {u.photo_url ? (
                <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                  <Image src={u.photo_url} alt="" fittingType="fill" className="w-full h-full object-cover" />
                </div>
              ) : <div className="w-16 h-16 rounded-xl bg-secondary shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className="font-600 text-sm">
                  {childName(u.child_id)} {u.title ? <span className="text-muted-foreground font-500">· {u.title}</span> : ""}
                  {u.is_milestone && <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/15 text-accent text-[10px] font-700 uppercase tracking-wider"><Star className="w-3 h-3" />{u.milestone_type}</span>}
                  {u.prayer_request && <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-olive/15 text-olive text-[10px] font-700 uppercase tracking-wider">Prayer</span>}
                </p>
                <p className="text-muted-foreground text-xs line-clamp-2 mt-0.5">{u.body}</p>
              </div>
              <button onClick={() => remove(u)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive shrink-0"><Trash2 className="w-4 h-4" /></button>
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