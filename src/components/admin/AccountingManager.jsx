import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2, RefreshCw, Repeat, Search, Users, Wallet } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { mergeOrg } from "@/lib/degcaOrg";
import { filterDonations, groupDonors, netAmount, yearsPresent } from "@/lib/donorLedger";
import { formatCurrencyCents } from "@/lib/impact";
import DonorRow from "./accounting/DonorRow";
import DonorAddressForm from "./accounting/DonorAddressForm";
import TaxReceiptDialog from "./accounting/TaxReceiptDialog";
import OrgReceiptSettings from "./accounting/OrgReceiptSettings";
import ReconciliationPanel from "./accounting/ReconciliationPanel";

export default function AccountingManager() {
  const [loading, setLoading] = useState(true);
  const [donations, setDonations] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [contentRecords, setContentRecords] = useState([]);
  const [org, setOrg] = useState(mergeOrg({}));
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");
  const [expanded, setExpanded] = useState(null);
  const [addressTarget, setAddressTarget] = useState(null);
  const [receiptTarget, setReceiptTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    const [dons, profs, content] = await Promise.all([
      base44.entities.Donation.list("-created_date", 5000).catch(() => []),
      base44.entities.DonorProfile.list("-created_date", 1000).catch(() => []),
      base44.entities.SiteContent.list("-created_date", 500).catch(() => []),
    ]);
    const contentList = Array.isArray(content) ? content : [];
    const map = {};
    contentList.forEach((c) => { if (c.key) map[c.key] = c.value; });
    setDonations(Array.isArray(dons) ? dons : []);
    setProfiles(Array.isArray(profs) ? profs : []);
    setContentRecords(contentList);
    setOrg(mergeOrg(map));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const yearOptions = useMemo(() => yearsPresent(donations), [donations]);
  const scope = useMemo(() => filterDonations(donations, { year }), [donations, year]);
  const profileMap = useMemo(() => {
    const map = {};
    profiles.forEach((p) => { if (p.email) map[String(p.email).toLowerCase()] = p; });
    return map;
  }, [profiles]);

  const allDonors = useMemo(() => groupDonors(scope), [scope]);
  const donors = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allDonors;
    return allDonors.filter((d) => d.name.toLowerCase().includes(q) || d.email.includes(q));
  }, [allDonors, query]);

  const scopeTotal = scope.reduce((sum, d) => sum + netAmount(d), 0);
  const monthlyCount = allDonors.filter((d) => d.monthly).length;
  const missingAddress = allDonors.filter((d) => d.email && !profileMap[d.email]?.address_line1).length;

  if (loading) {
    return <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>;
  }

  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Wallet, label: year === "all" ? "Total recorded" : `Total in ${year}`, value: formatCurrencyCents(scopeTotal) },
          { icon: Users, label: "Donors", value: allDonors.length },
          { icon: Repeat, label: "Monthly donors", value: monthlyCount },
          { icon: AlertCircle, label: "Need an address", value: missingAddress, accent: missingAddress > 0 },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-card border border-border p-4">
            <s.icon className={`w-4 h-4 mb-2 ${s.accent ? "text-accent" : "text-muted-foreground"}`} />
            <p className="font-heading text-xl tabular-nums">{s.value}</p>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-600">{s.label}</p>
          </div>
        ))}
      </div>

      <ReconciliationPanel />

      <OrgReceiptSettings org={org} records={contentRecords} onSaved={load} />

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search donors by name or email"
            className="adm-in !pl-10"
          />
        </div>
        <select value={year} onChange={(e) => setYear(e.target.value)} className="adm-in !w-auto">
          <option value="all">All years</option>
          {(yearOptions.length ? yearOptions : [new Date().getFullYear()]).map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
        <button type="button" onClick={load} className="p-2.5 rounded-full border border-border bg-card hover:bg-secondary" title="Refresh">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {donors.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-secondary/40">
          <Wallet className="w-10 h-10 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No donations recorded yet.</p>
          <p className="text-muted-foreground text-sm">Every gift that clears through Stripe appears here automatically.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {donors.map((donor) => (
            <DonorRow
              key={donor.key}
              donor={donor}
              profile={profileMap[donor.email] || null}
              expanded={expanded === donor.key}
              onToggle={() => setExpanded(expanded === donor.key ? null : donor.key)}
              onEditAddress={(d, p) => setAddressTarget({ donor: d, profile: p })}
              onReceipt={(d, p) => setReceiptTarget({ donor: d, profile: p })}
            />
          ))}
        </div>
      )}

      <p className="mt-6 text-[11px] text-muted-foreground leading-relaxed">
        Every Donation record is included, whatever the gift type. Tax receipts are prepared from these records;
        have your tax advisor review the wording before issuing them to donors.
      </p>

      <DonorAddressForm
        open={Boolean(addressTarget)}
        donor={addressTarget?.donor}
        profile={addressTarget?.profile}
        onClose={() => setAddressTarget(null)}
        onSaved={load}
      />

      <TaxReceiptDialog
        open={Boolean(receiptTarget)}
        donor={receiptTarget?.donor}
        profile={receiptTarget?.profile}
        org={org}
        years={yearOptions}
        defaultYear={year === "all" ? yearOptions[0] : year}
        onClose={() => setReceiptTarget(null)}
      />
    </div>
  );
}