import React, { useEffect, useMemo, useState } from "react";
import { Coins, FileSpreadsheet, FileText, Loader2, Receipt, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import {
  CATEGORIES,
  categoryLabel,
  categoryOf,
  donationDate,
  filterDonations,
  formatDate,
  groupDonors,
  isoDate,
  summarizeByCategory,
  yearsPresent,
} from "@/lib/donorLedger";
import { formatCurrencyCents } from "@/lib/impact";
import { downloadCsv, downloadWorkbook } from "@/lib/spreadsheet";

const DETAIL_COLUMNS = [
  { label: "Date", width: 90 },
  { label: "Donor", width: 160 },
  { label: "Email", width: 190 },
  { label: "Category", width: 140 },
  { label: "Frequency", width: 85 },
  { label: "Amount (USD)", width: 95, type: "currency" },
  { label: "Child ID", width: 120 },
  { label: "Campaign ID", width: 120 },
  { label: "Source", width: 90 },
  { label: "Note", width: 220 },
];

const detailRow = (d) => [
  isoDate(donationDate(d)),
  d.donor_name || "Anonymous",
  d.donor_email || "",
  categoryLabel(categoryOf(d)),
  d.frequency === "monthly" ? "Monthly" : "One-time",
  Number(d.amount) || 0,
  d.child_id || "",
  d.campaign_id || "",
  d.source || "",
  d.message || "",
];

export default function ReportingManager() {
  const [loading, setLoading] = useState(true);
  const [donations, setDonations] = useState([]);
  const [mode, setMode] = useState("year");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [cats, setCats] = useState([]);

  useEffect(() => {
    (async () => {
      const dons = await base44.entities.Donation.list("-created_date", 5000).catch(() => []);
      setDonations(Array.isArray(dons) ? dons : []);
      setLoading(false);
    })();
  }, []);

  const yearOptions = useMemo(() => yearsPresent(donations), [donations]);
  const rows = useMemo(
    () =>
      filterDonations(donations, {
        year: mode === "year" ? year : "all",
        from: mode === "custom" ? from : "",
        to: mode === "custom" ? to : "",
        categories: cats,
      }),
    [donations, mode, year, from, to, cats]
  );

  const total = rows.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  const donorCount = groupDonors(rows).length;
  const byCategory = summarizeByCategory(rows);
  const periodLabel = mode === "year" ? String(year) : `${from || "start"}-to-${to || "today"}`;

  const toggleCat = (k) =>
    setCats((prev) => (prev.includes(k) ? prev.filter((c) => c !== k) : [...prev, k]));

  const exportCsv = () => {
    downloadCsv(`DEGCA-finances-${periodLabel}.csv`, DETAIL_COLUMNS, rows.map(detailRow));
  };

  const exportWorkbook = () => {
    const donors = groupDonors(rows);
    downloadWorkbook(`DEGCA-finances-${periodLabel}.xls`, [
      {
        name: "Summary",
        columns: [
          { label: "Category", width: 170 },
          { label: "Gifts", width: 70, type: "number" },
          { label: "Total (USD)", width: 110, type: "currency" },
        ],
        rows: byCategory.map((c) => [c.label, c.count, c.total]),
        totalRow: ["Total", rows.length, total],
      },
      {
        name: "Donations",
        columns: DETAIL_COLUMNS,
        rows: rows.map(detailRow),
      },
      {
        name: "Donors",
        columns: [
          { label: "Donor", width: 180 },
          { label: "Email", width: 200 },
          { label: "Gifts", width: 70, type: "number" },
          { label: "Total (USD)", width: 110, type: "currency" },
          { label: "Giving", width: 100 },
          { label: "Last gift", width: 100 },
        ],
        rows: donors.map((d) => [
          d.name,
          d.email,
          d.count,
          d.total,
          d.monthly ? "Monthly" : "One-time",
          isoDate(d.lastDate),
        ]),
      },
    ]);
  };

  if (loading) {
    return <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>;
  }

  return (
    <div>
      <div className="rounded-2xl bg-card border border-border p-4 mb-5">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] font-600 uppercase tracking-wide text-muted-foreground mb-1">Period</label>
            <div className="flex gap-1 bg-secondary rounded-full p-1">
              {[["year", "Tax year"], ["custom", "Date range"]].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setMode(k)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-700 transition-colors ${
                    mode === k ? "bg-accent text-accent-foreground" : "text-foreground/70"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {mode === "year" ? (
            <div>
              <label className="block text-[11px] font-600 uppercase tracking-wide text-muted-foreground mb-1">Year</label>
              <select value={year} onChange={(e) => setYear(e.target.value)} className="adm-in !w-auto">
                {(yearOptions.length ? yearOptions : [new Date().getFullYear()]).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-[11px] font-600 uppercase tracking-wide text-muted-foreground mb-1">From</label>
                <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="adm-in !w-auto" />
              </div>
              <div>
                <label className="block text-[11px] font-600 uppercase tracking-wide text-muted-foreground mb-1">To</label>
                <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="adm-in !w-auto" />
              </div>
            </>
          )}

          <div className="ml-auto flex flex-wrap gap-2">
            <button type="button" onClick={exportCsv} disabled={!rows.length} className="btn-outline-warm !py-2.5 !text-sm disabled:opacity-50">
              <FileText className="w-4 h-4" /> CSV
            </button>
            <button type="button" onClick={exportWorkbook} disabled={!rows.length} className="btn-warm !py-2.5 !text-sm disabled:opacity-50">
              <FileSpreadsheet className="w-4 h-4" /> Excel workbook
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-4">
          {CATEGORIES.map((c) => (
            <button
              key={c.k}
              type="button"
              onClick={() => toggleCat(c.k)}
              className={`px-3 py-1.5 rounded-full text-xs font-600 border transition-colors ${
                cats.includes(c.k)
                  ? "bg-accent text-accent-foreground border-accent"
                  : "bg-secondary/60 border-border text-foreground/80 hover:bg-secondary"
              }`}
            >
              {c.label}
            </button>
          ))}
          {cats.length > 0 && (
            <button type="button" onClick={() => setCats([])} className="px-3 py-1.5 text-xs font-600 text-accent">
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { icon: Coins, label: "Total", value: formatCurrencyCents(total) },
          { icon: Receipt, label: "Gifts", value: rows.length },
          { icon: Users, label: "Donors", value: donorCount },
          { icon: Coins, label: "Average gift", value: formatCurrencyCents(rows.length ? total / rows.length : 0) },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-card border border-border p-4">
            <s.icon className="w-4 h-4 mb-2 text-muted-foreground" />
            <p className="font-heading text-xl tabular-nums">{s.value}</p>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-600">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-card border border-border overflow-hidden mb-5">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <h3 className="font-heading text-lg">By category</h3>
          <span className="text-xs text-muted-foreground">{periodLabel}</span>
        </div>
        <div className="divide-y divide-border/60">
          {byCategory.map((c) => (
            <div key={c.k} className="px-4 py-2.5 flex items-center gap-3">
              <span className="text-sm flex-1">{c.label}</span>
              <span className="text-xs text-muted-foreground w-16 text-right">{c.count} gift{c.count !== 1 ? "s" : ""}</span>
              <span className="text-sm font-600 tabular-nums w-28 text-right">{formatCurrencyCents(c.total)}</span>
              <span className="hidden sm:block w-28 h-1.5 rounded-full bg-secondary overflow-hidden">
                <span
                  className="block h-full bg-accent"
                  style={{ width: `${total ? Math.round((c.total / total) * 100) : 0}%` }}
                />
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-card border border-border overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <h3 className="font-heading text-lg">Recent gifts</h3>
        </div>
        <div className="divide-y divide-border/60">
          {rows.slice(0, 12).map((d) => (
            <div key={d.id} className="px-4 py-2.5 flex items-center gap-3 text-sm">
              <span className="text-muted-foreground text-xs w-24 shrink-0">{formatDate(donationDate(d))}</span>
              <span className="flex-1 truncate">{d.donor_name || "Anonymous"}</span>
              <span className="hidden sm:block text-xs text-muted-foreground w-36 truncate">{categoryLabel(categoryOf(d))}</span>
              <span className="font-600 tabular-nums">{formatCurrencyCents(Number(d.amount) || 0)}</span>
            </div>
          ))}
          {rows.length === 0 && <p className="px-4 py-8 text-sm text-muted-foreground text-center">No gifts in this period.</p>}
        </div>
      </div>

      <p className="mt-6 text-[11px] text-muted-foreground leading-relaxed">
        These exports are DEGCA's internal financial records, prepared to support your 501(c)(3) filing. They are not a
        filed return, and contribution totals should be reconciled with Stripe payouts before filing.
      </p>
    </div>
  );
}