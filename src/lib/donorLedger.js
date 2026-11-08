// Helpers that turn raw Donation records into donor ledgers and category totals.

export const CATEGORIES = [
  { k: "sponsorship", label: "Child Sponsorship" },
  { k: "penpal", label: "PenPal Gift" },
  { k: "gift", label: "Gift Catalog" },
  { k: "campaign", label: "Fundraising" },
  { k: "donation", label: "General Donation" },
];

export function categoryOf(d = {}) {
  const source = String(d.source || "").toLowerCase();
  if (d.type === "sponsorship") return "sponsorship";
  if (d.type === "gift") return "gift";
  if (d.type === "campaign") return "campaign";
  if (source === "penpal") return "penpal";
  return "donation";
}

export function categoryLabel(key) {
  return CATEGORIES.find((c) => c.k === key)?.label || "General Donation";
}

export function donationDate(d = {}) {
  return d.donation_date || d.created_date || "";
}

// Refunded gifts stay in the ledger for transparency but never count toward
// totals, receipts or campaign progress.
export function refundedAmount(d = {}) {
  return Number(d.refunded_amount) || 0;
}

export function netAmount(d = {}) {
  const amount = Number(d.amount) || 0;
  return Math.max(0, amount - refundedAmount(d));
}

export function isFullyRefunded(d = {}) {
  return d.status === "refunded";
}

export function yearOf(d = {}) {
  const raw = donationDate(d);
  if (!raw) return null;
  const dt = new Date(raw);
  return Number.isNaN(dt.getTime()) ? null : dt.getFullYear();
}

export function formatDate(raw) {
  if (!raw) return "—";
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// Unambiguous date for exports and receipts.
export function isoDate(raw) {
  const dt = new Date(raw);
  if (!raw || Number.isNaN(dt.getTime())) return "";
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const day = String(dt.getDate()).padStart(2, "0");
  return `${dt.getFullYear()}-${m}-${day}`;
}

export function donorKey(d = {}) {
  const email = String(d.donor_email || "").trim().toLowerCase();
  if (email) return email;
  const name = String(d.donor_name || "").trim().toLowerCase();
  return name ? `name:${name}` : "anonymous";
}

export function groupDonors(donations = []) {
  const map = new Map();
  for (const d of donations) {
    const key = donorKey(d);
    if (!map.has(key)) {
      map.set(key, {
        key,
        name: d.donor_name || "Anonymous",
        email: String(d.donor_email || "").trim().toLowerCase(),
        donations: [],
        total: 0,
        refunded: 0,
        monthly: false,
        categories: new Set(),
        lastDate: "",
      });
    }
    const g = map.get(key);
    g.donations.push(d);
    g.total += netAmount(d);
    g.refunded += refundedAmount(d);
    if (d.frequency === "monthly") g.monthly = true;
    if (!g.name || g.name === "Anonymous") g.name = d.donor_name || g.name;
    g.categories.add(categoryOf(d));
    const date = String(donationDate(d));
    if (date > g.lastDate) g.lastDate = date;
  }

  return [...map.values()]
    .map((g) => ({
      ...g,
      count: g.donations.length,
      categories: [...g.categories],
      donations: [...g.donations].sort((a, b) =>
        String(donationDate(b)).localeCompare(String(donationDate(a)))
      ),
    }))
    .sort((a, b) => b.total - a.total);
}

export function summarizeByCategory(donations = []) {
  const rows = CATEGORIES.map((c) => ({ ...c, total: 0, count: 0 }));
  const byKey = new Map(rows.map((r) => [r.k, r]));
  for (const d of donations) {
    const row = byKey.get(categoryOf(d));
    if (!row) continue;
    row.total += netAmount(d);
    row.count += 1;
  }
  return rows;
}

export function yearsPresent(donations = []) {
  const years = new Set();
  donations.forEach((d) => {
    const y = yearOf(d);
    if (y) years.add(y);
  });
  return [...years].sort((a, b) => b - a);
}

export function filterDonations(donations = [], { year = "all", from = "", to = "", categories = [] } = {}) {
  const fromTs = from ? new Date(`${from}T00:00:00`).getTime() : null;
  const toTs = to ? new Date(`${to}T23:59:59`).getTime() : null;
  return donations.filter((d) => {
    if (year !== "all" && yearOf(d) !== Number(year)) return false;
    const ts = new Date(donationDate(d)).getTime();
    if (fromTs && ts < fromTs) return false;
    if (toTs && ts > toTs) return false;
    if (categories.length && !categories.includes(categoryOf(d))) return false;
    return true;
  });
}