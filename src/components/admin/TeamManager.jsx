import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Plus, Pencil, Trash2, X, Loader2, Check, Copy, Link2, Users, Ban, Calendar } from "lucide-react";

const EMPTY = { token: "", label: "", expires_date: "", active: true };

export default function TeamManager() {
  const [invitations, setInvitations] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [invs, allUsers] = await Promise.all([
        base44.entities.TeamInvitation.list("-created_date", 100),
        base44.entities.User.list("-created_date", 200),
      ]);
      setInvitations(invs);
      setUsers(allUsers);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const generateToken = () => {
    const arr = new Uint8Array(32);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        ...editing,
        expires_date: editing.expires_date ? new Date(editing.expires_date).toISOString() : undefined,
      };
      if (!data.expires_date) delete data.expires_date;
      if (editing.id) {
        await base44.entities.TeamInvitation.update(editing.id, data);
      } else {
        await base44.entities.TeamInvitation.create({
          ...data,
          token: generateToken(),
          use_count: 0,
          created_by_email: "",
        });
      }
      setEditing(null);
      load();
    } catch (err) {
      alert("Could not save: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (inv) => {
    if (!confirm(`Delete invitation "${inv.label}"?`)) return;
    try { await base44.entities.TeamInvitation.delete(inv.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const toggleActive = async (inv) => {
    try { await base44.entities.TeamInvitation.update(inv.id, { active: !inv.active }); load(); } catch (e) { alert("Could not update."); }
  };

  const copyLink = (inv) => {
    const link = window.location.origin + "/team/register?token=" + inv.token;
    navigator.clipboard.writeText(link);
    setCopiedId(inv.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const setRole = async (userId, newRole) => {
    try {
      const target = users.find((u) => u.id === userId);
      await base44.entities.User.update(userId, { role: newRole });
      // Record the access change in the audit trail.
      try {
        await base44.functions.invoke("logSecurityEvent", {
          action: newRole === "user" ? "access_revoked" : "access_granted",
          target_id: userId,
          target_label: target?.email || "",
          details: `Role changed to ${newRole}`,
        });
      } catch (auditErr) {}
      load();
    } catch (e) {
      alert("Could not update role: " + (e.message || "error"));
    }
  };

  const teamMembers = users.filter((u) => u.role === "marketing");
  const admins = users.filter((u) => u.role === "admin");

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit invitation" : "New invitation link"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-4">
          <label className="block">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Label</span>
            <input className="adm-in mt-1.5" value={editing.label} onChange={(e) => setEditing({ ...editing, label: e.target.value })} placeholder="e.g. Marketing Class Fall 2026" required />
          </label>
          <label className="block">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Expires (optional)</span>
            <input type="date" className="adm-in mt-1.5" value={editing.expires_date ? editing.expires_date.slice(0, 10) : ""} onChange={(e) => setEditing({ ...editing, expires_date: e.target.value })} />
          </label>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Create invitation
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{teamMembers.length} team member{teamMembers.length !== 1 ? "s" : ""} · {invitations.length} invitation link{invitations.length !== 1 ? "s" : ""}</p>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Create invitation link</button>
      </div>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : (
        <div className="space-y-8">
          {/* Invitation links */}
          <div>
            <h3 className="font-heading text-lg font-600 mb-3">Invitation Links</h3>
            {invitations.length === 0 ? (
              <div className="text-center py-12 rounded-[1.5rem] bg-secondary/40">
                <Link2 className="w-8 h-8 text-accent/50 mx-auto mb-2" />
                <p className="text-muted-foreground text-sm">No invitation links yet. Create one to share with your team.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {invitations.map((inv) => {
                  const expired = inv.expires_date && new Date(inv.expires_date).getTime() < Date.now();
                  const link = window.location.origin + "/team/register?token=" + inv.token;
                  return (
                    <div key={inv.id} className="rounded-2xl bg-card border border-border p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <p className="font-600 text-sm">{inv.label}</p>
                            {inv.active === false && <span className="text-xs text-destructive font-600">· revoked</span>}
                            {expired && <span className="text-xs text-muted-foreground">· expired</span>}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                            <Calendar className="w-3.5 h-3.5" />
                            {inv.expires_date ? `Expires ${new Date(inv.expires_date).toLocaleDateString()}` : "No expiry"}
                            <span>·</span>
                            <Users className="w-3.5 h-3.5" /> {inv.use_count || 0} joined
                          </div>
                          <div className="flex items-center gap-2">
                            <code className="text-xs text-accent bg-accent/8 px-2 py-1 rounded-lg truncate max-w-xs">{link}</code>
                            <button onClick={() => copyLink(inv)} className="p-1.5 rounded-lg hover:bg-secondary shrink-0">
                              {copiedId === inv.id ? <Check className="w-3.5 h-3.5 text-olive" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button onClick={() => toggleActive(inv)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-xs font-600 hover:bg-secondary/70">
                            <Ban className="w-3.5 h-3.5" /> {inv.active === false ? "Reactivate" : "Revoke"}
                          </button>
                          <button onClick={() => remove(inv)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Team members */}
          <div>
            <h3 className="font-heading text-lg font-600 mb-3">Team Members</h3>
            {teamMembers.length === 0 ? (
              <div className="text-center py-12 rounded-[1.5rem] bg-secondary/40">
                <Users className="w-8 h-8 text-accent/50 mx-auto mb-2" />
                <p className="text-muted-foreground text-sm">No marketing team members yet. Share an invitation link to get started.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {teamMembers.map((u) => (
                  <div key={u.id} className="rounded-xl bg-card border border-border p-3 flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="font-600 text-sm">{u.full_name || u.email}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-accent font-600 px-2 py-0.5 rounded-full bg-accent/10">marketing</span>
                      <button onClick={() => setRole(u.id, "user")} className="text-xs px-3 py-1.5 rounded-full bg-secondary font-600 hover:bg-secondary/70">Remove access</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Admins */}
          <div>
            <h3 className="font-heading text-lg font-600 mb-3">Admins</h3>
            <div className="space-y-2">
              {admins.map((u) => (
                <div key={u.id} className="rounded-xl bg-card border border-border p-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="font-600 text-sm">{u.full_name || u.email}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </div>
                  <span className="text-xs text-foreground font-600 px-2 py-0.5 rounded-full bg-secondary">admin</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}