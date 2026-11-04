import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const FIELDS = [
  { k: "full_name", label: "Full name" },
  { k: "phone", label: "Phone" },
  { k: "address_line1", label: "Street address" },
  { k: "address_line2", label: "Apt, suite, etc." },
  { k: "city", label: "City" },
  { k: "state", label: "State" },
  { k: "postal_code", label: "ZIP code" },
  { k: "country", label: "Country" },
];

export default function DonorAddressForm({ open, onClose, donor, profile, onSaved }) {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      email: donor?.email || profile?.email || "",
      full_name: profile?.full_name || donor?.name || "",
      phone: profile?.phone || "",
      address_line1: profile?.address_line1 || "",
      address_line2: profile?.address_line2 || "",
      city: profile?.city || "",
      state: profile?.state || "",
      postal_code: profile?.postal_code || "",
      country: profile?.country || "United States",
      notes: profile?.notes || "",
    });
    setError("");
  }, [open, donor?.key, profile?.id]);

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const save = async () => {
    if (!form.email) {
      setError("This donor has no email on file, so a mailing address cannot be linked to them yet.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, email: String(form.email).trim().toLowerCase() };
      const saved = profile?.id
        ? await base44.entities.DonorProfile.update(profile.id, payload)
        : await base44.entities.DonorProfile.create(payload);
      onSaved?.(saved || payload);
      onClose();
    } catch (e) {
      setError("Could not save this address. Please try again.");
    }
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg rounded-[1.5rem]">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Donor contact & mailing address</DialogTitle>
        </DialogHeader>
        <p className="text-xs text-muted-foreground -mt-1">
          Needed on a formal tax receipt. The address is stored with the donor, not with each gift.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {FIELDS.map((f) => (
            <div key={f.k} className={f.k === "address_line1" || f.k === "address_line2" ? "col-span-2" : ""}>
              <label className="block text-[11px] font-600 uppercase tracking-wide text-muted-foreground mb-1">
                {f.label}
              </label>
              <input className="adm-in" value={form[f.k] || ""} onChange={(e) => set(f.k, e.target.value)} />
            </div>
          ))}
          <div className="col-span-2">
            <label className="block text-[11px] font-600 uppercase tracking-wide text-muted-foreground mb-1">
              Email
            </label>
            <input
              className="adm-in"
              value={form.email || ""}
              onChange={(e) => set("email", e.target.value)}
              placeholder="donor@email.com"
            />
          </div>
          {error && <p className="col-span-2 text-destructive text-xs">{error}</p>}
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-full text-sm font-600 text-muted-foreground hover:bg-secondary">
            Cancel
          </button>
          <button type="button" onClick={save} disabled={saving} className="btn-warm !py-2.5 !text-sm disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save address"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}