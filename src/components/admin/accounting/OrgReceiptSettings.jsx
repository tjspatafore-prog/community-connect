import React, { useEffect, useState } from "react";
import { ChevronDown, Loader2, Settings2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { ORG_CONTENT_KEYS } from "@/lib/degcaOrg";

const FIELDS = [
  { k: "legalName", label: "Legal name on receipts" },
  { k: "programName", label: "Program name" },
  { k: "addressLine1", label: "Street address" },
  { k: "addressLine2", label: "City, state, ZIP" },
  { k: "ein", label: "EIN" },
  { k: "signerName", label: "Signer name" },
  { k: "signerTitle", label: "Signer title" },
];

export default function OrgReceiptSettings({ org, records, onSaved }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(org);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => setForm(org), [org]);

  const save = async () => {
    setSaving(true);
    setSaved(false);
    try {
      for (const [field, key] of Object.entries(ORG_CONTENT_KEYS)) {
        const value = String(form[field] || "");
        const existing = (records || []).find((r) => r.key === key);
        if (existing) {
          if ((existing.value || "") !== value) await base44.entities.SiteContent.update(existing.id, { value });
        } else {
          await base44.entities.SiteContent.create({
            key,
            value,
            page: "global",
            group: "Receipts",
            label: FIELDS.find((f) => f.k === field)?.label || field,
            type: "text",
          });
        }
      }
      setSaved(true);
      await onSaved?.();
    } catch (e) {
      alert("Could not save the receipt details.");
    }
    setSaving(false);
  };

  return (
    <div className="rounded-2xl border border-border bg-card mb-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="flex items-center gap-2 text-sm font-600">
          <Settings2 className="w-4 h-4 text-accent" /> Receipt details
          {!org.ein && <span className="text-[10px] font-700 uppercase px-2 py-0.5 rounded-full bg-accent/15 text-accent">EIN missing</span>}
        </span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="px-4 pb-4">
          <div className="grid sm:grid-cols-2 gap-3">
            {FIELDS.map((f) => (
              <div key={f.k}>
                <label className="block text-[11px] font-600 uppercase tracking-wide text-muted-foreground mb-1">
                  {f.label}
                </label>
                <input
                  className="adm-in"
                  value={form[f.k] || ""}
                  onChange={(e) => setForm((prev) => ({ ...prev, [f.k]: e.target.value }))}
                />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3 mt-3">
            <button type="button" onClick={save} disabled={saving} className="btn-warm !py-2.5 !text-sm disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save details"}
            </button>
            {saved && <span className="text-xs text-olive font-600">Saved</span>}
            <span className="text-[11px] text-muted-foreground">
              These appear on every donor receipt and year-end report.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}