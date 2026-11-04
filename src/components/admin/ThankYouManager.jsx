import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, HeartHandshake, Loader2, Mail, MailCheck, Repeat } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { filterDonations, formatDate, groupDonors, yearsPresent } from "@/lib/donorLedger";
import { formatCurrencyCents } from "@/lib/impact";

const STATUS = {
  sent: { label: "Thank-you emailed", cls: "bg-olive/15 text-olive" },
  recorded: { label: "Mail recorded", cls: "bg-accent/15 text-accent" },
  pending: { label: "Not yet thanked", cls: "bg-secondary text-muted-foreground" },
};

export default function ThankYouManager() {
  const [loading, setLoading] = useState(true);
  const [donations, setDonations] = useState([]);
  const [logs, setLogs] = useState([]);
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    const [dons, thanks] = await Promise.all([
      base44.entities.Donation.list("-created_date", 5000).catch(() => []),
      base44.entities.ThankYouLog.list("-created_date", 2000).catch(() => []),
    ]);
    setDonations(Array.isArray(dons) ? dons : []);
    setLogs(Array.isArray(thanks) ? thanks : []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const yearOptions = useMemo(() => yearsPresent(donations), [donations]);
  const donors = useMemo(
    () => groupDonors(filterDonations(donations, { year })),
    [donations, year]
  );

  const logFor = (donor) =>
    logs.find(
      (l) => String(l.donor_email || "").toLowerCase() === donor.email && Number(l.gift_year) === Number(year)
    ) || null;

  const send = async (donor, method) => {
    if (!donor.email) {
      setError("That donor has no email address on file.");
      return;
    }
    setBusy(donor.key);
    setError("");
    try {
      const res = await base44.functions.invoke("sendThankYouLetter", {
        donor_email: donor.email,
        donor_name: donor.name,
        year: Number(year),
        total: donor.total,
        count: donor.count,
        monthly: donor.monthly,
        method,
      });
      if (res?.data?.error) throw new Error(res.data.error);
      await load();
    } catch (e) {
      setError(e?.message || "Could not complete that thank-you.");
    }
    setBusy(null);
  };

  if (loading) {
    return <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>;
  }

  const thanked = donors.filter((d) => logFor(d)).length;
  const monthly = donors.filter((d) => d.monthly).length;

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 mb-5">
        <div>
          <label className="block text-[11px] font-600 uppercase tracking-wide text-muted-foreground mb-1">Giving year</label>
          <select value={year} onChange={(e) => setYear(e.target.value)} className="adm-in !w-auto">
            {(yearOptions.length ? yearOptions : [new Date().getFullYear()]).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <div className="ml-auto flex flex-wrap gap-2 text-xs">
          <span className="px-3 py-2 rounded-full bg-card border border-border">{donors.length} donors</span>
          <span className="px-3 py-2 rounded-full bg-card border border-border">{monthly} monthly</span>
          <span className="px-3 py-2 rounded-full bg-olive/15 text-olive font-600">{thanked} thanked</span>
          <span className="px-3 py-2 rounded-full bg-accent/15 text-accent font-600">{donors.length - thanked} to thank</span>
        </div>
      </div>

      {error && <p className="text-destructive text-xs mb-3">{error}</p>}

      {donors.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-secondary/40">
          <HeartHandshake className="w-10 h-10 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No donors in {year}.</p>
          <p className="text-muted-foreground text-sm">Pick another year or record a gift to begin.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {donors.map((donor) => {
            const log = logFor(donor);
            const status = STATUS[log?.status] || STATUS.pending;
            return (
              <div key={donor.key} className="rounded-2xl bg-card border border-border p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-[180px]">
                    <p className="font-600 text-sm flex items-center gap-2 flex-wrap">
                      {donor.name}
                      {donor.monthly && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-700 uppercase px-2 py-0.5 rounded-full bg-olive/15 text-olive">
                          <Repeat className="w-2.5 h-2.5" /> Monthly
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">{donor.email || "No email on file"}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-600 tabular-nums text-sm">{formatCurrencyCents(donor.total)}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {donor.count} gift{donor.count !== 1 ? "s" : ""} · last {formatDate(donor.lastDate)}
                    </p>
                  </div>
                  <span className={`px-3 py-1.5 rounded-full text-[11px] font-700 ${status.cls}`}>
                    {status.label}
                    {log?.sent_date ? ` · ${formatDate(log.sent_date)}` : ""}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => send(donor, "email")}
                      disabled={busy === donor.key || !donor.email}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-700 bg-accent text-accent-foreground hover:opacity-90 disabled:opacity-50"
                    >
                      {busy === donor.key ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : log?.status === "sent" ? <MailCheck className="w-3.5 h-3.5" /> : <Mail className="w-3.5 h-3.5" />}
                      {log?.status === "sent" ? "Send again" : "Email thank-you"}
                    </button>
                    <button
                      type="button"
                      onClick={() => send(donor, "recorded")}
                      disabled={busy === donor.key}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-600 bg-card border border-border hover:bg-secondary disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mark mailed
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-6 text-[11px] text-muted-foreground leading-relaxed">
        Thank-you email letters are written from each donor's giving history for the year and sent through the app's
        transactional email. "Mark mailed" records a physical letter without sending anything.
      </p>
    </div>
  );
}