import React, { useState, useEffect } from "react";
import { Heart, Shield, Lock, Sparkles, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { calcFee, totalWithFee, formatCurrencyCents } from "@/lib/impact";
import { trackEvent, trackPurchase, trackAdConversion } from "@/lib/analytics";
import { captureUtm } from "@/lib/utm";

/**
 * Stripe Checkout-backed donation widget.
 * Props:
 *  - amount: starting amount
 *  - presetAmounts: number[]
 *  - type: "sponsorship" | "donation" | "campaign"
 *  - childId / campaignId
 *  - frequencyOptions: ["one_time"] or ["monthly","one_time"]
 *  - ctaLabel: string
 */
export default function DonationWidget({
  amount: initialAmount = 39,
  presetAmounts = [25, 50, 100, 250],
  type = "donation",
  childId,
  campaignId,
  frequencyOptions = ["monthly", "one_time"],
  ctaLabel = "Complete Gift",
}) {
  const [amount, setAmount] = useState(initialAmount);
  const [custom, setCustom] = useState("");
  const [frequency, setFrequency] = useState(frequencyOptions[0]);
  const [coverFee, setCoverFee] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("idle"); // idle | processing | done
  const [error, setError] = useState("");
  const [returned, setReturned] = useState(false);

  const selectedAmount = custom ? Math.max(1, parseFloat(custom) || 0) : amount;
  const fee = calcFee(selectedAmount);
  const total = totalWithFee(selectedAmount, coverFee);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("donation") === "success") {
      setReturned(true);
      // Fire conversion tracking for completed gifts.
      // Amount/frequency aren't known client-side after the Stripe redirect,
      // so we fire a standard conversion; the webhook records the real value.
      trackPurchase({ value: 0, type, frequency });
      trackAdConversion(0);
    }
    // Capture UTM attribution on every load (first-touch).
    captureUtm();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (selectedAmount < 1) {
      setError("Please enter an amount of at least $1.");
      return;
    }
    if (!name.trim()) {
      setError("Please add your name.");
      return;
    }

    // Stripe Checkout must run in the published app (top-level window), not the builder iframe.
    if (window.self !== window.top) {
      alert("Checkout works only from the published app. Please open this page in a new tab to complete your gift.");
      return;
    }

    setStatus("processing");
    trackEvent("begin_checkout", { currency: "USD", content_type: type });
    try {
      const res = await base44.functions.invoke("createCheckoutSession", {
        amount: total,
        type,
        frequency,
        child_id: childId,
        campaign_id: campaignId,
        cover_fee: coverFee,
        donor_name: name.trim(),
        donor_email: email.trim(),
        message: message.trim(),
        origin: window.location.origin,
        return_path: window.location.pathname,
      });
      const url = res?.data?.url;
      if (!url) throw new Error("No checkout URL returned");
      window.location.href = url;
    } catch (err) {
      console.error("checkout start failed", err);
      setError("Could not start checkout. Please try again.");
      setStatus("idle");
    }
  };

  if (returned) {
    return (
      <div className="rounded-[1.75rem] bg-card p-8 sm:p-10 text-center shadow-[0_20px_50px_-25px_rgba(61,31,10,0.4)] border border-border animate-fade-in">
        <div className="grid place-items-center w-20 h-20 rounded-full bg-olive/15 text-olive mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h3 className="font-heading text-2xl font-600 mb-2">Thank you for your gift.</h3>
        <p className="text-muted-foreground text-[15px] leading-relaxed max-w-sm mx-auto">
          Your generosity is helping children discover and maximize their God-given potential. A receipt is on its way to your inbox.
        </p>
        <div className="font-hand text-accent text-xl mt-5">Love wins when we give together.</div>
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className="rounded-[1.75rem] bg-card p-8 sm:p-10 text-center shadow-[0_20px_50px_-25px_rgba(61,31,10,0.4)] border border-border animate-fade-in">
        <div className="grid place-items-center w-20 h-20 rounded-full bg-olive/15 text-olive mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h3 className="font-heading text-2xl font-600 mb-2">Thank you, {name.split(" ")[0]}.</h3>
        <p className="text-muted-foreground text-[15px] leading-relaxed max-w-sm mx-auto">
          Your {frequency === "monthly" ? "monthly " : ""}gift of {formatCurrencyCents(total)} is making a real difference.
          A receipt will be sent to {email || "your inbox"}.
        </p>
        <div className="font-hand text-accent text-xl mt-5">Love wins when we give together.</div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-[1.75rem] bg-card p-6 sm:p-8 shadow-[0_20px_50px_-25px_rgba(61,31,10,0.35)] border border-border">
      <div className="flex items-center gap-2 mb-6">
        <span className="grid place-items-center w-9 h-9 rounded-full bg-accent/15 text-accent">
          <Heart className="w-4.5 h-4.5 fill-current" />
        </span>
        <div>
          <h3 className="font-heading text-lg font-600 leading-none">Your Gift</h3>
          <p className="text-muted-foreground text-xs mt-1">Secure · tax-deductible</p>
        </div>
      </div>

      {frequencyOptions.length > 1 && (
        <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-secondary mb-5">
          {frequencyOptions.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFrequency(f)}
              className={`py-2.5 rounded-full text-sm font-600 transition-all ${
                frequency === f ? "bg-background shadow text-foreground" : "text-muted-foreground"
              }`}
            >
              {f === "monthly" ? "Monthly" : "One-time"}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 mb-3">
        {presetAmounts.map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => { setAmount(a); setCustom(""); }}
            className={`py-2.5 rounded-2xl text-sm font-700 transition-all ${
              !custom && amount === a
                ? "bg-accent text-accent-foreground shadow-md"
                : "bg-secondary text-foreground hover:bg-secondary/70"
            }`}
          >
            ${a}
          </button>
        ))}
      </div>

      <div className="relative mb-5">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-600">$</span>
        <input
          type="number"
          min="1"
          step="1"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="Other amount"
          className="w-full pl-7 pr-4 py-2.5 rounded-2xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {/* Cover the fee toggle */}
      <button
        type="button"
        onClick={() => setCoverFee((v) => !v)}
        className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-secondary/60 hover:bg-secondary transition-colors mb-5 text-left"
      >
        <div>
          <p className="text-[14px] font-600 text-foreground">
            Cover the processing fee ({formatCurrencyCents(fee)})
          </p>
          <p className="text-xs text-muted-foreground">So 100% of your gift reaches a child.</p>
        </div>
        <span
          className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${coverFee ? "bg-accent" : "bg-muted-foreground/40"}`}
        >
          <span
            className={`absolute top-1 grid place-items-center w-5 h-5 rounded-full bg-white shadow transition-all ${
              coverFee ? "left-6 text-accent" : "left-1 text-muted-foreground"
            }`}
          >
            {coverFee ? <Heart className="w-3 h-3 fill-current" /> : null}
          </span>
        </span>
      </button>

      <div className="space-y-3 mb-5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full px-4 py-3 rounded-2xl bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email (for receipt)"
          className="w-full px-4 py-3 rounded-2xl bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="A note of encouragement (optional)"
          rows={2}
          className="w-full px-4 py-3 rounded-2xl bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent resize-none"
        />
      </div>

      <div className="flex items-center justify-between px-1 mb-4">
        <span className="text-sm text-muted-foreground">Total today</span>
        <span className="font-heading text-2xl font-700">{formatCurrencyCents(total)}</span>
      </div>

      {error && <p className="text-destructive text-sm mb-3">{error}</p>}

      <button
        type="submit"
        disabled={status === "processing"}
        className="btn-warm w-full disabled:opacity-60"
      >
        {status === "processing" ? "Redirecting to checkout…" : ctaLabel}
        {status !== "processing" && <Sparkles className="w-4.5 h-4.5" />}
      </button>

      <p className="flex items-center justify-center gap-1.5 mt-4 text-xs text-muted-foreground">
        <Lock className="w-3.5 h-3.5" /> Secured payment powered by Stripe
      </p>
    </form>
  );
}