import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, ShieldCheck, ShieldAlert, Lock, KeyRound, Trash2, Users } from "lucide-react";

const LIMITS = [
  "Donor records, gifts, and sponsorships",
  "Payments, checkout settings, and payment keys",
  "User accounts, roles, and team invitations",
  "Publishing content to the live website",
  "Newsletter sending and subscriber lists",
];

export default function TeamSecurityPanel() {
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [allUsers, allLogs] = await Promise.all([
        base44.entities.User.list("-created_date", 200),
        base44.entities.AuditLog.list("-created_date", 200),
      ]);
      setUsers(allUsers);
      setLogs(allLogs);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const lastActivity = (email) => logs.find((l) => l.actor_email === email);

  const revoke = async (member) => {
    if (!confirm(`Remove team access for ${member.email}?`)) return;
    setBusyId(member.id);
    try {
      await base44.entities.User.update(member.id, { role: "user" });
      await base44.functions.invoke("logSecurityEvent", {
        action: "access_revoked",
        target_id: member.id,
        target_label: member.email,
        details: "Team access removed from the security panel",
      });
      load();
    } catch (e) {
      alert("Could not remove access: " + (e.message || "error"));
    }
    setBusyId(null);
  };

  const team = users.filter((u) => u.role === "marketing");
  const admins = users.filter((u) => u.role === "admin");

  return (
    <div className="space-y-8">
      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : (
        <>
          <div>
            <h3 className="font-heading text-lg font-600 mb-1 flex items-center gap-2"><Users className="w-4 h-4 text-accent" /> Team access</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Team members can work in the project workspace and submit drafts. Everything else is checked on the server, not just hidden in the menu.
            </p>
            {team.length === 0 ? (
              <div className="text-center py-12 rounded-[1.5rem] bg-secondary/40">
                <ShieldCheck className="w-8 h-8 text-accent/50 mx-auto mb-2" />
                <p className="text-muted-foreground text-sm">No team members have access right now.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {team.map((u) => {
                  const last = lastActivity(u.email);
                  return (
                    <div key={u.id} className="rounded-2xl bg-card border border-border p-4 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-600 text-sm">{u.full_name || u.email}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Added {u.created_date ? new Date(u.created_date).toLocaleDateString() : "—"}
                          {last ? ` · last recorded action ${new Date(last.created_date).toLocaleDateString()}` : " · no recorded actions yet"}
                        </p>
                      </div>
                      <button onClick={() => revoke(u)} disabled={busyId === u.id} className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-destructive/10 text-destructive text-xs font-600 hover:bg-destructive/20 disabled:opacity-60">
                        {busyId === u.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />} Remove access
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            <div className="rounded-[1.5rem] bg-card border border-border p-6">
              <h3 className="font-heading text-lg font-600 mb-3 flex items-center gap-2"><Lock className="w-4 h-4 text-accent" /> Sign-in protection</h3>
              <ul className="text-sm text-muted-foreground space-y-2.5">
                <li>• Two-factor authentication is an account setting, not an app setting: each person turns it on for their own account in the platform's account preferences. If your team signs in through single sign-on, your identity provider handles it.</li>
                <li>• Sessions are managed by the platform. Signing out clears the active session for that browser.</li>
                <li>• Revoking someone's access takes effect immediately on every action, because permissions are re-checked on the server for each request — no waiting for a session to expire.</li>
                <li>• Keep at least two admins so access can always be reviewed.</li>
              </ul>
            </div>

            <div className="rounded-[1.5rem] bg-card border border-border p-6">
              <h3 className="font-heading text-lg font-600 mb-3 flex items-center gap-2"><KeyRound className="w-4 h-4 text-accent" /> What team members can never reach</h3>
              <ul className="text-sm text-muted-foreground space-y-2.5">
                {LIMITS.map((l) => <li key={l}>• {l}</li>)}
              </ul>
              <p className="text-xs text-muted-foreground mt-4">
                These limits are enforced by the database rules and server functions, so they hold even if someone calls the app directly instead of using the buttons.
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-heading text-lg font-600 mb-3 flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-accent" /> Administrators</h3>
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
        </>
      )}
    </div>
  );
}