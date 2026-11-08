import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Loader2, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { categoryLabel, categoryOf, formatDate, yearOf } from "@/lib/donorLedger";
import { formatCurrencyCents } from "@/lib/impact";
import { arrayBufferToBase64, buildDonorReceiptPdf, receiptFileName } from "@/lib/taxReceiptPdf";

export default function TaxReceiptDialog({ open, onClose, donor, profile, org, years, defaultYear }) {
  const [year, setYear] = useState(String(defaultYear || new Date().getFullYear()));
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setYear(String(defaultYear || years?.[0] || new Date().getFullYear()));
    setSent(false);
    setError("");
  }, [open, donor?.key]);

  const donations = useMemo(
    () => (donor?.donations || []).filter((d) => yearOf(d) === Number(year)),
    [donor, year]
  );
  const total = donations.reduce(
    (sum, d) => sum + Math.max(0, (Number(d.amount) || 0) - (Number(d.refunded_amount) || 0)),
    0
  );
  const receiptDonor = { name: donor?.name, email: donor?.email, donations, total };

  const hasAddress = Boolean(profile?.address_line1 && profile?.city);
  const warnings = [
    !hasAddress && "No mailing address on file — add it for a complete receipt.",
    !org?.ein && "Organization EIN is not set — add it under Receipt details.",
    donations.some((d) => d.goods_services_provided) &&
      "Some gifts include goods or services; deductibility language is adjusted.",
  ].filter(Boolean);

  const download = () => {
    buildDonorReceiptPdf({ donor: receiptDonor, year: Number(year), profile: profile || {}, org }).save(
      receiptFileName(receiptDonor, year)
    );
  };

  const emailReceipt = async () => {
    if (!donor?.email) {
      setError("This donor has no email address on file.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const doc = buildDonorReceiptPdf({ donor: receiptDonor, year: Number(year), profile: profile || {}, org });
      const pdf_base64 = arrayBufferToBase64(doc.output("arraybuffer"));
      const res = await base44.functions.invoke("sendDonationReceipt", {
        donor_email: donor.email,
        donor_name: donor.name,
        year: Number(year),
        total,
        count: donations.length,
        pdf_base64,
        filename: receiptFileName(receiptDonor, year),
      });
      if (res?.data?.error) throw new Error(res.data.error);
      setSent(true);
    } catch (e) {
      setError(e?.message || "Could not email this receipt.");
    }
    setSending(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl rounded-[1.5rem]">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Tax receipt — {donor?.name}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-3">
          <label className="text-[11px] font-600 uppercase tracking-wide text-muted-foreground">Tax year</label>
          <select value={year} onChange={(e) => { setYear(e.target.value); setSent(false); }} className="adm-in !w-auto">
            {(years?.length ? years : [new Date().getFullYear()]).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <span className="ml-auto text-sm font-600 tabular-nums">
            {donations.length} gift{donations.length !== 1 ? "s" : ""} · {formatCurrencyCents(total)}
          </span>
        </div>

        <div className="rounded-2xl border border-border bg-secondary/30 max-h-56 overflow-y-auto divide-y divide-border/60">
          {donations.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">No recorded gifts for {year}.</p>
          ) : (
            donations.map((d) => (
              <div key={d.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span className="text-muted-foreground">{formatDate(d.donation_date || d.created_date)}</span>
                <span className="flex-1 truncate">{categoryLabel(categoryOf(d))}{d.frequency === "monthly" ? " · monthly" : ""}</span>
                <span className="font-600 tabular-nums">
                  {formatCurrencyCents(Math.max(0, (Number(d.amount) || 0) - (Number(d.refunded_amount) || 0)))}
                </span>
              </div>
            ))
          )}
        </div>

        {warnings.length > 0 && (
          <div className="rounded-2xl bg-accent/8 border border-accent/25 p-3 space-y-1">
            {warnings.map((w) => (
              <p key={w} className="flex items-start gap-2 text-[11px] text-foreground/80">
                <AlertTriangle className="w-3.5 h-3.5 text-accent mt-0.5 shrink-0" /> {w}
              </p>
            ))}
          </div>
        )}

        <p className="text-[11px] text-muted-foreground leading-relaxed">
          The receipt carries {org?.legalName}, {org?.addressLine1}, {org?.addressLine2}, the donor's details, every gift
          with its date, and the required 501(c)(3) acknowledgement. Have your tax advisor review the wording before issuing.
        </p>

        {error && <p className="text-destructive text-xs">{error}</p>}
        {sent && (
          <p className="flex items-center gap-2 text-xs text-olive font-600">
            <CheckCircle2 className="w-4 h-4" /> Receipt emailed to {donor?.email}.
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-full text-sm font-600 text-muted-foreground hover:bg-secondary">
            Close
          </button>
          <button type="button" onClick={emailReceipt} disabled={sending || !donations.length} className="btn-outline-warm !py-2.5 !text-sm disabled:opacity-50">
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Email PDF
          </button>
          <button type="button" onClick={download} disabled={!donations.length} className="btn-warm !py-2.5 !text-sm disabled:opacity-50">
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}