import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, X, Loader2, Check, ExternalLink, Target, Calendar } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import ImageUpload from "@/components/admin/ImageUpload";
import { formatCurrency, calcProgress, daysLeft } from "@/lib/impact";

const EMPTY = {
  title: "",
  description: "",
  story: "",
  image_url: "",
  goal_amount: 5000,
  raised_amount: 0,
  organizer_name: "DEGCA",
  organizer_message: "",
  deadline: "",
  status: "active",
  category: "Education",
};
const CATEGORIES = ["Education", "Health", "Nutrition", "Facilities", "Emergency", "Community"];
const STATUSES = ["active", "funded", "closed"];

export default function CampaignManager() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.Campaign.list("-created_date", 200);
      setCampaigns(all);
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
        goal_amount: Number(editing.goal_amount) || 0,
        raised_amount: Number(editing.raised_amount) || 0,
      };
      if (!data.deadline) delete data.deadline;
      if (editing.id) {
        await base44.entities.Campaign.update(editing.id, data);
      } else {
        await base44.entities.Campaign.create(data);
      }
      setEditing(null);
      load();
    } catch (err) {
      alert("Could not save campaign: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (c) => {
    if (!confirm(`Delete "${c.title}"? This cannot be undone.`)) return;
    try {
      await base44.entities.Campaign.delete(c.id);
      load();
    } catch (e) { alert("Could not delete."); }
  };

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit campaign" : "New campaign"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title" full><input className="adm-in" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required /></Field>
          <Field label="Short description" full><textarea className="adm-in" rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} required /></Field>
          <Field label="Story (long text)" full><textarea className="adm-in" rows={6} value={editing.story || ""} onChange={(e) => setEditing({ ...editing, story: e.target.value })} /></Field>
          <Field label="Campaign image" full><ImageUpload value={editing.image_url} onChange={(url) => setEditing({ ...editing, image_url: url })} hideLabel /></Field>
          <Field label="Goal ($)"><input type="number" min="1" className="adm-in" value={editing.goal_amount} onChange={(e) => setEditing({ ...editing, goal_amount: e.target.value })} required /></Field>
          <Field label="Raised so far ($)"><input type="number" min="0" className="adm-in" value={editing.raised_amount} onChange={(e) => setEditing({ ...editing, raised_amount: e.target.value })} /></Field>
          <Field label="Category">
            <select className="adm-in" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select className="adm-in" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
              {STATUSES.map((s) => <option key={s} value={s}>{s === "active" ? "Active" : s === "funded" ? "Fully funded" : "Closed"}</option>)}
            </select>
          </Field>
          <Field label="Deadline"><input type="date" className="adm-in" value={editing.deadline || ""} onChange={(e) => setEditing({ ...editing, deadline: e.target.value })} /></Field>
          <Field label="Organizer name"><input className="adm-in" value={editing.organizer_name} onChange={(e) => setEditing({ ...editing, organizer_name: e.target.value })} required /></Field>
          <Field label="Organizer message" full><input className="adm-in" value={editing.organizer_message || ""} onChange={(e) => setEditing({ ...editing, organizer_message: e.target.value })} /></Field>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save campaign
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{campaigns.length} campaign{campaigns.length !== 1 ? "s" : ""}</p>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> New campaign</button>
      </div>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : campaigns.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <p className="font-heading text-xl mb-2">No campaigns yet.</p>
          <p className="text-muted-foreground text-sm">Create one here, or let supporters start their own from the campaigns page.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {campaigns.map((c) => {
            const pct = calcProgress(c.raised_amount, c.goal_amount);
            const left = daysLeft(c.deadline);
            return (
              <div key={c.id} className="rounded-2xl bg-card border border-border p-4 flex flex-col sm:flex-row gap-4 sm:items-center">
                <div className="w-full sm:w-28 shrink-0 aspect-[16/10] rounded-xl overflow-hidden bg-secondary">
                  {c.image_url ? <Image src={c.image_url} alt={c.title} fittingType="fill" className="w-full h-full object-cover" /> : null}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="font-600 text-sm">{c.title}</p>
                    <span className={`text-[10px] font-700 uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      c.status === "funded" ? "bg-olive/15 text-olive" : c.status === "closed" ? "bg-secondary text-muted-foreground" : "bg-accent/15 text-accent"
                    }`}>{c.status}</span>
                    <span className="text-[10px] text-muted-foreground bg-secondary/60 px-2 py-0.5 rounded-full">{c.category}</span>
                  </div>
                  <p className="text-muted-foreground text-xs line-clamp-1 mb-2">{c.description}</p>
                  <div className="flex items-center gap-4 text-xs flex-wrap">
                    <span className="inline-flex items-center gap-1 font-600"><Target className="w-3.5 h-3.5 text-accent" /> {formatCurrency(c.raised_amount)} of {formatCurrency(c.goal_amount)} · {pct}%</span>
                    {c.deadline && (
                      <span className="inline-flex items-center gap-1 text-muted-foreground"><Calendar className="w-3.5 h-3.5" /> {new Date(c.deadline).toLocaleDateString()}{left != null && left > 0 ? ` · ${left} days left` : ""}</span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-secondary overflow-hidden max-w-xs">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Link to={`/campaigns/${c.id}`} className="p-2 rounded-lg hover:bg-secondary text-muted-foreground" title="View public page"><ExternalLink className="w-3.5 h-3.5" /></Link>
                  <button onClick={() => setEditing({ ...c })} className="p-2 rounded-lg hover:bg-secondary" title="Edit"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => remove(c)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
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
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}