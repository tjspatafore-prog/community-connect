import React, { useState } from "react";
import { Mail, Loader2, Check, ArrowRight, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { trackEvent } from "@/lib/analytics";

export default function NewsletterSignup({ variant = "section" }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | saving | done | error

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("saving");
    try {
      await base44.functions.invoke("chatWithBot", {
        lead: {
          name: "Newsletter signup",
          email: email.trim(),
          topic: "newsletter",
          question_snippet: "Newsletter signup from website",
        },
      });
      trackEvent("generate_lead", { content_type: "newsletter" });
      setStatus("done");
      setEmail("");
    } catch (e) {
      setStatus("error");
    }
  };

  if (variant === "compact") {
    if (status === "done") {
      return (
        <div className="flex items-center gap-2 text-background/70 text-sm">
          <Check className="w-4 h-4 text-accent" /> You're on the list — thank you!
        </div>
      );
    }
    return (
      <div>
        <p className="text-background/70 text-sm mb-2.5">Get stories of hope in your inbox.</p>
        <form onSubmit={submit} className="flex gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            className="flex-1 px-4 py-2.5 rounded-full bg-background/10 border border-background/20 text-background placeholder:text-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            required
          />
          <button
            type="submit"
            disabled={status === "saving"}
            aria-label="Subscribe"
            className="grid place-items-center w-10 h-10 rounded-full bg-accent text-accent-foreground shrink-0 disabled:opacity-60"
          >
            {status === "saving" ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          </button>
        </form>
        {status === "error" && <p className="text-destructive text-xs mt-1.5">Could not subscribe right now. Please try again.</p>}
      </div>
    );
  }

  // section variant (homepage)
  if (status === "done") {
    return (
      <section className="py-20 sm:py-28">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center">
          <div className="rounded-[1.75rem] bg-card border border-border p-10 sm:p-14 shadow-[0_20px_50px_-25px_rgba(61,31,10,0.35)]">
            <div className="grid place-items-center w-16 h-16 rounded-full bg-olive/15 text-olive mx-auto mb-5">
              <Check className="w-8 h-8" />
            </div>
            <h2 className="font-heading text-3xl font-400 mb-3">You're on the list!</h2>
            <p className="text-muted-foreground">Stories of hope and impact are on their way to your inbox. 💛</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 sm:py-28 bg-secondary/30">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center">
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/12 text-accent text-sm font-600 mb-5">
          <Sparkles className="w-4 h-4" /> Stay connected
        </span>
        <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance mb-4">
          Get stories of hope in your inbox.
        </h2>
        <p className="text-muted-foreground text-lg leading-relaxed mb-8 max-w-xl mx-auto">
          Hear from the children, the team, and the community. No spam — just love.
        </p>
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            className="flex-1 px-5 py-3.5 rounded-full bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
            required
          />
          <button type="submit" disabled={status === "saving"} className="btn-warm disabled:opacity-60 whitespace-nowrap">
            {status === "saving" ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : <Mail className="w-4.5 h-4.5" />}
            {status === "saving" ? "Subscribing…" : "Subscribe"}
          </button>
        </form>
        {status === "error" && <p className="text-destructive text-sm mt-3">Could not subscribe right now. Please try again.</p>}
      </div>
    </section>
  );
}