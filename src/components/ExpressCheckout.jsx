import React, { useState, useEffect } from "react";
import { Heart, Lock, Sparkles, Zap } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { calcFee, totalWithFee, formatCurrencyCents } from "@/lib/impact";
import { trackEvent, trackPurchase, trackAdConversion } from "@/lib/analytics";
import { captureUtm } from "@/lib/utm";

/**
 * Express checkout — streamlined donation widget with no name/email fields.
 * Stripe Checkout collects all donor information; this just sends the amount.
 * Props: same as DonationWidget minus the form fields.
 */
export default function ExpressCheckout({
  amount: initialAmount = 50,
  presetAmounts = [25, 50, 100, 250],
  type = "donation",
  childId,
  campaignId,
  frequencyOptions = ["one_time"],
  ctaLabel = "Give Now",
}) {
  const [amount, setAmount] = useState(initialAmount);
  const [custom, setCustom] = useState("");
  const [frequency, setFrequency] = useState(frequencyOptions[0]);
  const [coverFee, setCoverFee] = useState(true);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [returned, setReturned] = useState(false);

  const selectedAmount = custom ? Math.max(1, parseFloat(custom) || 0) : amount;
  const fee = calcFee(selectedAmount);
  const total = totalWithFee(selectedAmount, coverFee);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("donation") === "success") {
      setReturned(true);
      trackPurchase({ value: 0, type, frequency });
      trackAdConversion(0);
    }
    captureUtm();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (selectedAmount < 1) {
      setError("Please enter an amount of at least $1.");
      return;
    }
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
        origin: window.location.origin,
        return_path: window.location.pathname,
      });
      const url = res?.data?.url;
      if (!url) throw new Error("No checkout URL returned");
      window.location.href = url;
    } catch (err) {
      console.error("express checkout failed", err);
      setError("Could not start checkout. Please try again.");
      setStatus("idle");
    }
  };

  if (returned) {
    return (
      <div className="rounded-[1.75rem] bg-card p-8 sm:p-10 text-center shadow-[0_20px_50px_-25px_rgba(61,31,10,0.4)] border border-border animate-fade-in">
        <div className="grid place-items-center w-20 h-20 rounded-full bg-olive/15 text-olive mx-auto mb-6">
          <Heart className="w-10 h-10 fill-current" />
        </div>
        <h3 className="font-heading text-2xl font-600 mb-2">Thank you for your gift.</h3>
        <p className="text-muted-foreground text-[15px] leading-relaxed max-w-sm mx-auto">
          Your generosity is helping children discover and maximize their God-given potential. A receipt is on its way.
        </p>
        <div className="font-hand text-accent text-xl mt-5">Love wins when we give together.</div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-[1.75rem] bg-card p-6 sm:p-7 shadow-[0_20px_50px_-25px_rgba(61,31,10,0.35)] border border-border">
      <div className="flex items-center gap-2 mb-5">
        <span className="grid place-items-center w-9 h-9 rounded-full bg-accent/15 text-accent">
          <Zap className="w-4.5 h-4.5" />
        </span>
        <div>
          <h3 className="font-heading text-lg font-600 leading-none">Quick Give</h3>
          <p className="text-muted-foreground text-xs mt-1">No forms — Stripe handles the rest</p>
        </div>
      </div>

      {frequencyOptions.length > 1 && (
        <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-secondary mb-4">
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
            className={`py-3 rounded-2xl text-sm font-700 transition-all ${
              !custom && amount === a
                ? "bg-accent text-accent-foreground shadow-md"
                : "bg-secondary text-foreground hover:bg-secondary/70"
            }`}
          >
            ${a}
          </button>
        ))}
      </div>

      <div className="relative mb-4">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-600">$</span>
        <input
          type="number"
          min="1"
          step="1"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="Other amount"
          className="w-full pl-7 pr-4 py-3 rounded-2xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <button
        type="button"
        onClick={() => setCoverFee((v) => !v)}
        className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-secondary/60 hover:bg-secondary transition-colors mb-4 text-left"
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

      <p className="flex items-center justify-center gap-1.5 mt-3 text-xs text-muted-foreground">
        <Lock className="w-3.5 h-3.5" /> Secured by Stripe · Tax-deductible
      </p>
    </form>
  );
}