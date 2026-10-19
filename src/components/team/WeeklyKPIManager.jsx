import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Plus, Pencil, Trash2, X, Loader2, Check, Calendar, TrendingUp } from "lucide-react";

const EMPTY = {
  week_starting: "",
  website_visitors: 0,
  donation_amount: 0,
  new_sponsors: 0,
  social_reach: 0,
  email_subscribers: 0,
  progress: "",
  challenges: "",
  next_steps: "",
};

function fmtMoney(n) {
  return "$" + Number(n || 0).toLocaleString();
}

function fmtNum(n) {
  return Number(n || 0).toLocaleString();
}

export default function WeeklyKPIManager({ user }) {
  const [kpis, setKpis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.WeeklyKPI.list("-week_starting", 100);
      setKpis(all);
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
        week_starting: editing.week_starting ? new Date(editing.week_starting).toISOString().slice(0, 10) : undefined,
        website_visitors: Number(editing.website_visitors) || 0,
        donation_amount: Number(editing.donation_amount) || 0,
        new_sponsors: Number(editing.new_sponsors) || 0,
        social_reach: Number(editing.social_reach) || 0,
        email_subscribers: Number(editing.email_subscribers) || 0,
      };
      if (editing.id) {
        await base44.entities.WeeklyKPI.update(editing.id, data);
      } else {
        await base44.entities.WeeklyKPI.create({ ...data, created_by_email: user?.email || "" });
      }
      setEditing(null);
      load();
    } catch (err) {
      alert("Could not save: " + (err.message || "error"));
    }
    setSaving(false);
  };

  const remove = async (kpi) => {
    if (!confirm(`Delete KPI report for ${kpi.week_starting}?`)) return;
    try { await base44.entities.WeeklyKPI.delete(kpi.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const latest = kpis[0];
  const prev = kpis[1];

  if (editing) {
    return (
      <form onSubmit={save} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-heading text-xl font-600">{editing.id ? "Edit KPI Report" : "New Weekly KPI Report"}</h2>
          <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block sm:col-span-2">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Week starting (Monday)</span>
            <input type="date" className="adm-in mt-1.5" value={editing.week_starting || ""} onChange={(e) => setEditing({ ...editing, week_starting: e.target.value })} required />
          </label>
          <label className="block">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Website Visitors</span>
            <input type="number" className="adm-in mt-1.5" value={editing.website_visitors} onChange={(e) => setEditing({ ...editing, website_visitors: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Donation Amount ($)</span>
            <input type="number" className="adm-in mt-1.5" value={editing.donation_amount} onChange={(e) => setEditing({ ...editing, donation_amount: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">New Sponsors</span>
            <input type="number" className="adm-in mt-1.5" value={editing.new_sponsors} onChange={(e) => setEditing({ ...editing, new_sponsors: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Social Reach</span>
            <input type="number" className="adm-in mt-1.5" value={editing.social_reach} onChange={(e) => setEditing({ ...editing, social_reach: e.target.value })} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Email Subscribers (total)</span>
            <input type="number" className="adm-in mt-1.5" value={editing.email_subscribers} onChange={(e) => setEditing({ ...editing, email_subscribers: e.target.value })} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Progress — what went well</span>
            <textarea className="adm-in mt-1.5" rows={2} value={editing.progress || ""} onChange={(e) => setEditing({ ...editing, progress: e.target.value })} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Challenges — what blocked us</span>
            <textarea className="adm-in mt-1.5" rows={2} value={editing.challenges || ""} onChange={(e) => setEditing({ ...editing, challenges: e.target.value })} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">Next Steps — planned for next week</span>
            <textarea className="adm-in mt-1.5" rows={2} value={editing.next_steps || ""} onChange={(e) => setEditing({ ...editing, next_steps: e.target.value })} />
          </label>
        </div>
        <button type="submit" disabled={saving} className="btn-warm mt-6 disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save KPI Report
        </button>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{kpis.length} KPI report{kpis.length !== 1 ? "s" : ""}</p>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn-warm !py-2.5 !px-5 !text-sm"><Plus className="w-4 h-4" /> Add weekly report</button>
      </div>

      {/* Latest week summary */}
      {latest && (
        <div className="rounded-[1.75rem] bg-card border border-border p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-accent" />
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-600">Latest report — week of {new Date(latest.week_starting).toLocaleDateString()}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <KpiStat label="Website Visitors" value={fmtNum(latest.website_visitors)} delta={prev ? latest.website_visitors - prev.website_visitors : null} />
            <KpiStat label="Donations" value={fmtMoney(latest.donation_amount)} delta={prev ? latest.donation_amount - prev.donation_amount : null} money />
            <KpiStat label="New Sponsors" value={fmtNum(latest.new_sponsors)} delta={prev ? latest.new_sponsors - prev.new_sponsors : null} />
            <KpiStat label="Social Reach" value={fmtNum(latest.social_reach)} delta={prev ? latest.social_reach - prev.social_reach : null} />
            <KpiStat label="Email Subs" value={fmtNum(latest.email_subscribers)} delta={prev ? latest.email_subscribers - prev.email_subscribers : null} />
          </div>
          {(latest.progress || latest.challenges || latest.next_steps) && (
            <div className="grid sm:grid-cols-3 gap-4 mt-5 pt-5 border-t border-border">
              {latest.progress && <KpiNote label="Progress" text={latest.progress} color="text-olive" />}
              {latest.challenges && <KpiNote label="Challenges" text={latest.challenges} color="text-destructive" />}
              {latest.next_steps && <KpiNote label="Next Steps" text={latest.next_steps} color="text-accent" />}
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : kpis.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <TrendingUp className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No KPI reports yet.</p>
          <p className="text-muted-foreground text-sm">Add your first weekly KPI report to start tracking progress.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {kpis.map((kpi) => (
            <div key={kpi.id} className="rounded-2xl bg-card border border-border p-4">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-600 text-sm mb-1">Week of {new Date(kpi.week_starting).toLocaleDateString()}</p>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span>Visitors: {fmtNum(kpi.website_visitors)}</span>
                    <span>Donations: {fmtMoney(kpi.donation_amount)}</span>
                    <span>Sponsors: {fmtNum(kpi.new_sponsors)}</span>
                    <span>Reach: {fmtNum(kpi.social_reach)}</span>
                    <span>Subs: {fmtNum(kpi.email_subscribers)}</span>
                  </div>
                  {(kpi.progress || kpi.challenges || kpi.next_steps) && (
                    <div className="mt-2 text-xs text-muted-foreground line-clamp-2">
                      {kpi.progress && <span>Progress: {kpi.progress} </span>}
                      {kpi.challenges && <span>· Challenges: {kpi.challenges} </span>}
                      {kpi.next_steps && <span>· Next: {kpi.next_steps}</span>}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => setEditing({ ...kpi, week_starting: kpi.week_starting ? kpi.week_starting.slice(0, 10) : "" })} className="p-2 rounded-lg hover:bg-secondary"><Pencil className="w-3.5 h-3.5" /></button>
                  <button onClick={() => remove(kpi)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function KpiStat({ label, value, delta, money }) {
  const up = delta != null && delta > 0;
  const down = delta != null && delta < 0;
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-600 mb-1">{label}</p>
      <p className="font-heading text-xl font-500">{value}</p>
      {delta != null && delta !== 0 && (
        <p className={`text-xs font-600 ${up ? "text-olive" : "text-destructive"}`}>
          {up ? "↑" : "↓"} {money ? fmtMoney(Math.abs(delta)) : fmtNum(Math.abs(delta))}
        </p>
      )}
    </div>
  );
}

function KpiNote({ label, text, color }) {
  return (
    <div>
      <p className={`text-[10px] uppercase tracking-wider font-600 mb-1 ${color}`}>{label}</p>
      <p className="text-xs text-muted-foreground leading-relaxed">{text}</p>
    </div>
  );
}