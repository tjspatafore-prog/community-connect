import React, { useState, useEffect } from "react";
import { Heart, Shield, Lock, Sparkles, CheckCircle2, Gift } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { calcFee, totalWithFee, formatCurrencyCents } from "@/lib/impact";

/**
 * Gift Catalog checkout widget.
 * Props:
 *  - gift: the Gift entity
 */
export default function GiftWidget({ gift }) {
  const [qty, setQty] = useState(1);
  const [honor, setHonor] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [occasion, setOccasion] = useState("");
  const [message, setMessage] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [coverFee, setCoverFee] = useState(true);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [returned, setReturned] = useState(false);

  const baseAmount = (gift.price || 0) * qty;
  const fee = calcFee(baseAmount);
  const total = totalWithFee(baseAmount, coverFee);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("donation") === "success") setReturned(true);
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (total < 1) {
      setError("Please choose at least one gift.");
      return;
    }
    if (!donorName.trim()) {
      setError("Please add your name.");
      return;
    }
    if (honor && (!recipientName.trim() || !recipientEmail.trim())) {
      setError("Please add the recipient's name and email for the honor card.");
      return;
    }

    if (window.self !== window.top) {
      alert("Checkout works only from the published app. Please open this page in a new tab to complete your gift.");
      return;
    }

    setStatus("processing");
    try {
      const res = await base44.functions.invoke("createCheckoutSession", {
        amount: total,
        type: "gift",
        frequency: "one_time",
        gift_id: gift.id,
        gift_title: gift.title,
        cover_fee: coverFee,
        donor_name: donorName.trim(),
        donor_email: donorEmail.trim(),
        honor: honor,
        honor_name: honor ? recipientName.trim() : "",
        honor_email: honor ? recipientEmail.trim() : "",
        honor_occasion: honor ? occasion.trim() : "",
        message: message.trim(),
        origin: window.location.origin,
        return_path: window.location.pathname,
      });
      const url = res?.data?.url;
      if (!url) throw new Error("No checkout URL returned");
      window.location.href = url;
    } catch (err) {
      console.error("gift checkout start failed", err);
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
          Your generosity is helping children discover and maximize their God-given potential.
          {honor && " A greeting card is on its way to your honoree."}
        </p>
        <div className="font-hand text-accent text-xl mt-5">Love wins when we give together.</div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-[1.75rem] bg-card p-6 sm:p-8 shadow-[0_20px_50px_-25px_rgba(61,31,10,0.35)] border border-border">
      <div className="flex items-center gap-2 mb-6">
        <span className="grid place-items-center w-9 h-9 rounded-full bg-accent/15 text-accent">
          <Gift className="w-4.5 h-4.5" />
        </span>
        <div>
          <h3 className="font-heading text-lg font-600 leading-none">Give this gift</h3>
          <p className="text-muted-foreground text-xs mt-1">Secure · tax-deductible</p>
        </div>
      </div>

      {/* quantity */}
      <p className="text-sm font-600 mb-2">How many?</p>
      <div className="grid grid-cols-4 gap-2 mb-5">
        {[1, 2, 3, 5].map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => setQty(q)}
            className={`py-2.5 rounded-2xl text-sm font-700 transition-all ${
              qty === q ? "bg-accent text-accent-foreground shadow-md" : "bg-secondary text-foreground hover:bg-secondary/70"
            }`}
          >
            {q}×
          </button>
        ))}
      </div>

      {/* honor toggle */}
      <button
        type="button"
        onClick={() => setHonor((v) => !v)}
        className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-secondary/60 hover:bg-secondary transition-colors mb-4 text-left"
      >
        <div>
          <p className="text-[14px] font-600 text-foreground">Give in someone's honor</p>
          <p className="text-xs text-muted-foreground">We'll email a digital greeting card to them.</p>
        </div>
        <span className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${honor ? "bg-accent" : "bg-muted-foreground/40"}`}>
          <span className={`absolute top-1 grid place-items-center w-5 h-5 rounded-full bg-white shadow transition-all ${honor ? "left-6 text-accent" : "left-1"}`}>
            {honor ? <Heart className="w-3 h-3 fill-current" /> : null}
          </span>
        </span>
      </button>

      {honor && (
        <div className="space-y-3 mb-5 animate-fade-in">
          <input
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder="Recipient's name"
            className="w-full px-4 py-3 rounded-2xl bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <input
            type="email"
            value={recipientEmail}
            onChange={(e) => setRecipientEmail(e.target.value)}
            placeholder="Recipient's email"
            className="w-full px-4 py-3 rounded-2xl bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <input
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            placeholder="Occasion (e.g. Birthday, Christmas)"
            className="w-full px-4 py-3 rounded-2xl bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
      )}

      {/* fee toggle */}
      <button
        type="button"
        onClick={() => setCoverFee((v) => !v)}
        className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-secondary/60 hover:bg-secondary transition-colors mb-5 text-left"
      >
        <div>
          <p className="text-[14px] font-600 text-foreground">Cover the processing fee ({formatCurrencyCents(fee)})</p>
          <p className="text-xs text-muted-foreground">So 100% of your gift reaches a child.</p>
        </div>
        <span className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${coverFee ? "bg-accent" : "bg-muted-foreground/40"}`}>
          <span className={`absolute top-1 grid place-items-center w-5 h-5 rounded-full bg-white shadow transition-all ${coverFee ? "left-6 text-accent" : "left-1"}`}>
            {coverFee ? <Heart className="w-3 h-3 fill-current" /> : null}
          </span>
        </span>
      </button>

      <div className="space-y-3 mb-5">
        <input
          value={donorName}
          onChange={(e) => setDonorName(e.target.value)}
          placeholder="Your name"
          className="w-full px-4 py-3 rounded-2xl bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <input
          type="email"
          value={donorEmail}
          onChange={(e) => setDonorEmail(e.target.value)}
          placeholder="Your email (for receipt)"
          className="w-full px-4 py-3 rounded-2xl bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="A note (optional)"
          rows={2}
          className="w-full px-4 py-3 rounded-2xl bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent resize-none"
        />
      </div>

      <div className="flex items-center justify-between px-1 mb-4">
        <span className="text-sm text-muted-foreground">Total today</span>
        <span className="font-heading text-2xl font-700">{formatCurrencyCents(total)}</span>
      </div>

      {error && <p className="text-destructive text-sm mb-3">{error}</p>}

      <button type="submit" disabled={status === "processing"} className="btn-warm w-full disabled:opacity-60">
        {status === "processing" ? "Redirecting to checkout…" : "Give This Gift"}
        {status !== "processing" && <Sparkles className="w-4.5 h-4.5" />}
      </button>

      <p className="flex items-center justify-center gap-1.5 mt-4 text-xs text-muted-foreground">
        <Lock className="w-3.5 h-3.5" /> Secured payment powered by Stripe
      </p>
    </form>
  );
}