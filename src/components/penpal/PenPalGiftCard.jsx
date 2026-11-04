import React, { useEffect, useState } from "react";
import { Gift, ChevronDown, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { milestoneFor } from "@/lib/penpalPrompts";

const PRESETS = [25, 50, 100];

/**
 * One-time gift toward the matched child's care, sent through Stripe Checkout.
 * Opens automatically when a birthday is close.
 */
export default function PenPalGiftCard({ child, user }) {
  const milestone = milestoneFor(child);
  const first = (child?.name || "your PenPal").split(" ")[0];

  const [open, setOpen] = useState(milestone.isBirthday);
  const [amount, setAmount] = useState(PRESETS[0]);
  const [custom, setCustom] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [thanked, setThanked] = useState(
    () => new URLSearchParams(window.location.search).get("donation") === "success"
  );

  // Clear the checkout marker so the thank-you shows once, not on every visit.
  useEffect(() => {
    if (!thanked) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("donation");
    window.history.replaceState({}, "", url.toString());
  }, [thanked]);

  const value = custom ? Math.max(1, parseFloat(custom) || 0) : amount;

  const start = async () => {
    setError("");
    if (!child?.id) return;
    if (value < 1) {
      setError("Please choose an amount of at least $1.");
      return;
    }
    if (window.self !== window.top) {
      alert("Checkout works only from the published app. Please open this page in a new tab to complete your gift.");
      return;
    }
    setStatus("processing");
    try {
      const res = await base44.functions.invoke("createCheckoutSession", {
        amount: value,
        type: "donation",
        frequency: "one_time",
        child_id: child.id,
        donor_name: user?.full_name || "",
        donor_email: user?.email || "",
        message: note.trim(),
        cover_fee: false,
        source: "penpal",
        origin: window.location.origin,
        return_path: "/penpal",
      });
      const url = res?.data?.url;
      if (!url) throw new Error("No checkout URL returned");
      window.location.href = url;
    } catch (err) {
      setError("Could not start checkout. Please try again.");
      setStatus("idle");
    }
  };

  if (thanked) {
    return (
      <div className="mx-5 mt-4 rounded-2xl bg-olive/10 border border-olive/25 p-4">
        <p className="text-[11px] font-700 uppercase tracking-wider text-olive mb-1.5 flex items-center gap-1.5">
          <Gift className="w-3.5 h-3.5" /> Gift received
        </p>
        <p className="text-sm text-foreground/85 leading-relaxed">
          Thank you — your gift is on its way to {first}, and a receipt is headed to your inbox.
        </p>
        <button
          type="button"
          onClick={() => setThanked(false)}
          className="mt-2 text-xs font-600 text-accent underline-offset-2 hover:underline"
        >
          Send another gift
        </button>
      </div>
    );
  }

  return (
    <div className="mx-5 mt-4 rounded-2xl bg-secondary/40 border border-border">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 p-4 text-left"
      >
        <span className="flex items-start gap-2.5">
          <Gift className="w-4 h-4 text-accent mt-0.5 shrink-0" />
          <span>
            <span className="block text-[11px] font-700 uppercase tracking-wider text-accent">
              {milestone.isBirthday ? `${first}'s birthday gift` : "Send a gift"}
            </span>
            <span className="block text-xs text-muted-foreground mt-0.5 leading-relaxed">
              {milestone.isBirthday
                ? "Mark the day with a gift that goes straight into their care."
                : `A one-time gift toward what ${first} needs most.`}
            </span>
          </span>
        </span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="px-4 pb-4">
          <div className="grid grid-cols-3 gap-2 mb-2">
            {PRESETS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => { setAmount(a); setCustom(""); }}
                className={`py-2.5 rounded-2xl text-sm font-700 transition-all ${
                  !custom && amount === a
                    ? "bg-accent text-accent-foreground shadow-md"
                    : "bg-card text-foreground border border-border hover:bg-secondary/70"
                }`}
              >
                ${a}
              </button>
            ))}
          </div>

          <div className="relative mb-2">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground font-600 text-sm">$</span>
            <input
              type="number"
              min="1"
              step="1"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="Other amount"
              className="w-full pl-7 pr-3 py-2.5 rounded-2xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            maxLength={300}
            placeholder={`A note for ${first} to go with your gift (optional)`}
            className="w-full px-3.5 py-2.5 rounded-2xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent resize-none mb-3"
          />

          {error && <p className="text-destructive text-xs mb-2">{error}</p>}

          <button
            type="button"
            onClick={start}
            disabled={status === "processing"}
            className="btn-warm w-full !py-3 !text-sm disabled:opacity-60"
          >
            {status === "processing" ? "Redirecting to checkout…" : `Give $${Math.round(value)} as a gift`}
            {status !== "processing" && <Gift className="w-4 h-4" />}
          </button>

          <p className="flex items-center justify-center gap-1.5 mt-2.5 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Secure one-time gift · tax-deductible receipt by email
          </p>
        </div>
      )}
    </div>
  );
}