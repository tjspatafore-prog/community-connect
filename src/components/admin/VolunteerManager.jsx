import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, Check, Users, Mail, GripVertical, Send, Reply } from "lucide-react";
import { base44 } from "@/api/base44Client";

const EMPTY = { title: "", description: "", short_summary: "", theme: "Serve in Ghana", sub_items: [], location: "", date: "", active: true, sort_order: 0 };

const THEMES = ["Serve in Ghana", "Serve from Anywhere", "Prayer & Advocacy"];

export default function VolunteerManager() {
  const [opportunities, setOpportunities] = useState([]);
  const [signups, setSignups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [viewSignupsFor, setViewSignupsFor] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [replySubject, setReplySubject] = useState("");
  const [replyMessage, setReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [replyError, setReplyError] = useState("");
  const [replyNotice, setReplyNotice] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const [ops, allSignups] = await Promise.all([
        base44.entities.VolunteerOpportunity.list("sort_order", 200),
        base44.entities.VolunteerSignup.list("-signed_up_date", 300),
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
      const data = {
        ...editing,
        sub_items: (editing.sub_items || []).filter(Boolean),
        sort_order: Number(editing.sort_order) || 0,
      };
      if (!data.date) delete data.date;
      if (!data.short_summary) data.short_summary = "";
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

  const startReply = (s) => {
    setReplyTo(s);
    setReplyError("");
    setReplySubject("RE: Volunteering with DEGCA — " + (s.opportunity_title || ""));
    setReplyMessage("");
  };

  const sendReply = async (e) => {
    e.preventDefault();
    if (!replySubject.trim() || !replyMessage.trim()) return;
    setSendingReply(true);
    setReplyError("");
    try {
      const res = await base44.functions.invoke("replyToVolunteer", {
        signup_id: replyTo.id,
        subject: replySubject.trim(),
        message: replyMessage.trim(),
      });
      if (res?.data?.error) throw new Error(res.data.error);
      const data = res.data || {};
      setReplyNotice(
        data.email_status === "sent"
          ? `Reply sent to ${replyTo.name || replyTo.email}, and the conversation was added to the staff inbox.`
          : `Reply saved to the inbox, but the email did not go out${data.delivery_note ? `: ${data.delivery_note}` : "."} Write to them again from the inbox.`
      );
      setReplyTo(null);
      load();
    } catch (err) {
      setReplyError(err.message || "Could not send the reply.");
    }
    setSendingReply(false);
  };

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit opportunity" : "New volunteer opportunity"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title" full><input className="adm-in" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required /></Field>
          <Field label="Short summary (shown on card)" full><input className="adm-in" value={editing.short_summary || ""} onChange={(e) => setEditing({ ...editing, short_summary: e.target.value })} placeholder="One-line summary under the title" /></Field>
          <Field label="Description" full><textarea className="adm-in" rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} required /></Field>
          <Field label="Theme">
            <select className="adm-in" value={editing.theme || "Serve in Ghana"} onChange={(e) => setEditing({ ...editing, theme: e.target.value })}>
              {THEMES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Sort order"><input type="number" className="adm-in" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: e.target.value })} /></Field>
          <Field label="Location (optional)"><input className="adm-in" value={editing.location || ""} onChange={(e) => setEditing({ ...editing, location: e.target.value })} /></Field>
          <Field label="Date (optional)"><input type="date" className="adm-in" value={editing.date || ""} onChange={(e) => setEditing({ ...editing, date: e.target.value })} /></Field>

          <Field label="Sub-items (checkboxes on card)" full>
            <SubItemsEditor items={editing.sub_items || []} onChange={(items) => setEditing({ ...editing, sub_items: items })} />
          </Field>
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

      {replyNotice && (
        <div className="mb-4 rounded-2xl border border-olive/30 bg-olive/10 px-4 py-3 flex items-start gap-2.5">
          <Check className="w-4 h-4 text-olive mt-0.5 shrink-0" />
          <p className="text-sm text-foreground flex-1">{replyNotice}</p>
          <button onClick={() => setReplyNotice("")} className="text-xs text-muted-foreground hover:text-foreground">Dismiss</button>
        </div>
      )}

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : opportunities.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <Users className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No opportunities yet.</p>
          <p className="text-muted-foreground text-sm">Add a volunteer opportunity for visitors to sign up.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {THEMES.map((theme) => {
            const ops = opportunities.filter((o) => (o.theme || "Serve in Ghana") === theme);
            if (ops.length === 0) return null;
            return (
              <div key={theme}>
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-700 mb-2">{theme}</p>
                <div className="space-y-3">
                  {ops.map((o) => {
                    const count = signupCount(o.id);
                    return (
                      <div key={o.id} className="rounded-2xl bg-card border border-border p-4">
                        <div className="flex items-start gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <p className="font-600 text-sm">{o.title}</p>
                              {(o.sub_items || []).length > 0 && (
                                <span className="text-xs text-muted-foreground bg-secondary/60 px-2 py-0.5 rounded-full">{o.sub_items.length} sub-items</span>
                              )}
                              {o.active === false && <span className="text-xs text-muted-foreground">· hidden</span>}
                            </div>
                            <p className="text-muted-foreground text-xs line-clamp-2 mb-2">{o.short_summary || o.description}</p>
                            <div className="flex items-center gap-3 text-xs">
                              {o.location && <span className="text-muted-foreground">{o.location}</span>}
                              {o.date && <span className="text-muted-foreground">{new Date(o.date).toLocaleDateString()}</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button onClick={() => setViewSignupsFor(o)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-xs font-600 hover:bg-secondary/70">
                              <Users className="w-3.5 h-3.5" /> {count} signup{count !== 1 ? "s" : ""}
                            </button>
                            <button onClick={() => setEditing({ ...o, sub_items: o.sub_items || [] })} className="p-2 rounded-lg hover:bg-secondary"><Pencil className="w-3.5 h-3.5" /></button>
                            <button onClick={() => remove(o)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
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

      {/* Reply modal */}
      {replyTo && (
        <div className="fixed inset-0 z-[60] grid place-items-center p-5 bg-foreground/40 backdrop-blur-sm" onClick={() => setReplyTo(null)}>
          <div className="rounded-[1.75rem] bg-card border border-border p-6 sm:p-8 max-w-lg w-full shadow-2xl max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="font-hand text-accent text-lg">reply to</p>
                <h3 className="font-heading text-xl font-600">{replyTo.name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{replyTo.email}</p>
              </div>
              <button onClick={() => setReplyTo(null)} className="p-2 rounded-full hover:bg-secondary text-muted-foreground">✕</button>
            </div>
            <form onSubmit={sendReply} className="space-y-3">
              <input className="input-warm" value={replySubject} onChange={(e) => setReplySubject(e.target.value)} placeholder="Subject" required />
              <textarea className="input-warm resize-none" rows={6} value={replyMessage} onChange={(e) => setReplyMessage(e.target.value)} placeholder="Write your reply to this volunteer…" required />
              {replyError && <p className="text-sm text-destructive">{replyError}</p>}
              <button type="submit" disabled={sendingReply} className="btn-warm w-full disabled:opacity-60">
                {sendingReply ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {sendingReply ? "Sending…" : "Send Reply"}
              </button>
            </form>
          </div>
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
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-600 text-sm">{s.name}</p>
                          {s.responded_date && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-olive/12 text-olive text-[10px] font-600"><Check className="w-3 h-3" /> Replied {new Date(s.responded_date).toLocaleDateString()}</span>
                          )}
                        </div>
                        <a href={`mailto:${s.email}`} className="text-xs text-accent flex items-center gap-1 mt-0.5"><Mail className="w-3 h-3" /> {s.email}</a>
                      </div>
                      <button onClick={() => startReply(s)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent text-accent-foreground text-xs font-600 hover:opacity-90 shrink-0">
                        <Reply className="w-3.5 h-3.5" /> Reply
                      </button>
                    </div>
                    {(s.selected_items || []).length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {s.selected_items.map((it) => (
                          <span key={it} className="inline-flex items-center px-2 py-0.5 rounded-full bg-accent/12 text-accent text-[11px] font-600">{it}</span>
                        ))}
                      </div>
                    )}
                    {s.interest_note && <p className="text-xs text-muted-foreground mt-2 italic">"{s.interest_note}"</p>}
                    <p className="text-[10px] text-muted-foreground mt-1.5">Signed up {new Date(s.signed_up_date).toLocaleDateString()}</p>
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

function SubItemsEditor({ items, onChange }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...items, v]);
    setDraft("");
  };
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div>
      <div className="flex gap-2 mb-3">
        <input
          className="adm-in"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder="Add a sub-item (e.g. Mathematics and Science)"
        />
        <button type="button" onClick={add} className="btn-outline-warm !py-2.5 !px-4 !text-sm shrink-0"><Plus className="w-4 h-4" /></button>
      </div>
      {items.length > 0 && (
        <div className="space-y-1.5">
          {items.map((it, i) => (
            <div key={i} className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3 py-2">
              <span className="text-xs text-muted-foreground w-6">{i + 1}.</span>
              <span className="flex-1 text-sm">{it}</span>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="p-1 rounded hover:bg-secondary disabled:opacity-30"><GripVertical className="w-3.5 h-3.5 rotate-180" /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="p-1 rounded hover:bg-secondary disabled:opacity-30"><GripVertical className="w-3.5 h-3.5" /></button>
              <button type="button" onClick={() => onChange(items.filter((_, x) => x !== i))} className="p-1 rounded hover:bg-destructive/10 text-destructive"><X className="w-3.5 h-3.5" /></button>
            </div>
          ))}
        </div>
      )}
      {items.length === 0 && <p className="text-xs text-muted-foreground italic">No sub-items yet — visitors will see a simple Sign Up with no checkboxes.</p>}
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