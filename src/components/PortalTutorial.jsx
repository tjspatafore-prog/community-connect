import React, { useState } from "react";
import {
  X, ChevronRight, ChevronLeft, Sparkles, Clock, Heart, Star,
  PenLine, Mail, CreditCard, CheckCircle2,
} from "lucide-react";

const STORAGE_KEY = "degca_portal_tutorial_seen";

const STEPS = [
  {
    icon: Sparkles,
    title: "Welcome to your Sponsor Portal",
    body: "This is your home base for staying connected with the child(ren) you sponsor. Let's take a quick tour — it'll only take a minute.",
    accent: "text-accent",
  },
  {
    icon: Clock,
    title: "Your Impact Dashboard",
    body: "At the top of each child card, you'll see how many months you've been sponsoring, your total contributed, the number of updates received, and milestones celebrated.",
    accent: "text-accent",
  },
  {
    icon: Heart,
    title: "The Sponsor Timeline",
    body: "Below the stats, a timeline shows every update from your child's team — photos, videos, progress notes, milestones like birthdays and graduations, and prayer requests. New updates appear here automatically as they're posted.",
    accent: "text-accent",
  },
  {
    icon: PenLine,
    title: "Write Letters to Your Child",
    body: "Click \"Write a letter\" to send a message to your child. Your letters are delivered by the DEGCA team. Letters your child sends back will appear in the same thread, marked \"In transit\" until delivered.",
    accent: "text-accent",
  },
  {
    icon: Mail,
    title: "Responding to Prayer Requests",
    body: "When your child's team shares a prayer request, you can write a prayer response directly in the letter composer — it'll be tagged as a prayer so your child knows you're praying for them.",
    accent: "text-olive",
  },
  {
    icon: CreditCard,
    title: "Manage Your Subscription",
    body: "Need to update your card or cancel? Click \"Manage subscription\" to open Stripe's secure billing portal. You can also view your annual giving summary with the button at the top.",
    accent: "text-accent",
  },
  {
    icon: CheckCircle2,
    title: "You're All Set!",
    body: "That's everything. Come back anytime to check for new updates, write letters, and stay close to your child across the world. We're so grateful for your partnership.",
    accent: "text-olive",
  },
];

export function shouldShowTutorial() {
  try {
    return !localStorage.getItem(STORAGE_KEY);
  } catch {
    return false;
  }
}

export function dismissTutorial() {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {}
}

export default function PortalTutorial({ onClose }) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;
  const Icon = current.icon;

  const finish = () => {
    dismissTutorial();
    onClose();
  };

  const skip = () => {
    dismissTutorial();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-foreground/40 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg rounded-[1.75rem] bg-card border border-border shadow-2xl overflow-hidden animate-fade-up">
        {/* Skip button */}
        <button
          onClick={skip}
          className="absolute top-4 right-4 inline-flex items-center gap-1 text-sm font-500 text-muted-foreground hover:text-foreground transition-colors z-10"
        >
          Skip <X className="w-4 h-4" />
        </button>

        {/* Icon header */}
        <div className="pt-12 pb-6 px-8 text-center bg-secondary/30">
          <div className={`inline-grid place-items-center w-16 h-16 rounded-full bg-background border border-border shadow-sm mb-4 ${current.accent}`}>
            <Icon className="w-8 h-8" />
          </div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-600 mb-1">
            Step {step + 1} of {STEPS.length}
          </p>
        </div>

        {/* Content */}
        <div className="px-8 pb-8">
          <h2 className="font-heading text-2xl font-500 leading-tight text-center mb-3">
            {current.title}
          </h2>
          <p className="text-muted-foreground text-[15px] leading-relaxed text-center">
            {current.body}
          </p>

          {/* Progress dots */}
          <div className="flex justify-center gap-2 mt-7">
            {STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                className={`h-2 rounded-full transition-all ${
                  i === step ? "w-8 bg-accent" : "w-2 bg-foreground/20 hover:bg-foreground/30"
                }`}
                aria-label={`Go to step ${i + 1}`}
              />
            ))}
          </div>

          {/* Nav buttons */}
          <div className="flex items-center justify-between gap-3 mt-7">
            <button
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="inline-flex items-center gap-1 rounded-full px-4 py-2.5 text-sm font-600 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>

            {isLast ? (
              <button onClick={finish} className="btn-warm !py-2.5 !px-6 !text-sm">
                <CheckCircle2 className="w-4 h-4" /> Got it
              </button>
            ) : (
              <button
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="btn-warm !py-2.5 !px-6 !text-sm"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}