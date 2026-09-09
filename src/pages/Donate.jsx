import React from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowRight, Sparkles } from "lucide-react";
import DonationWidget from "@/components/DonationWidget";
import ExpressCheckout from "@/components/ExpressCheckout";
import GivingTiers from "@/components/GivingTiers";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useMetaTags } from "@/hooks/useMetaTags";
import { renderRich } from "@/lib/contentRegistry";
import WhereMoneyGoes from "@/components/WhereMoneyGoes";
import { useState } from "react";
import { Zap, FileText } from "lucide-react";

export default function Donate() {
  const { getContent } = useSiteContent();
  const [expressMode, setExpressMode] = useState(true);

  useMetaTags({
    title: "Donate to the Education Fund — Give to Children in Ghana | DEGCA",
    description:
      "Give a one-time or monthly gift to the David E. Gregory Christian Academy education fund. Your donation provides meals, books, medical care, and hope to children in Ghana.",
    canonical: typeof window !== "undefined" ? window.location.origin + "/donate" : undefined,
  });

  return (
    <div className="bg-background">
      <section className="pt-36 pb-16 paper-grain">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 text-center">
          <p className="font-hand text-accent text-2xl mb-2">{getContent("donate.hero.eyebrow")}</p>
          <h1 className="font-heading text-5xl sm:text-7xl font-400 leading-[1] text-balance max-w-3xl mx-auto">
            {renderRich(getContent("donate.hero.title"))}
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto mt-6">
            {getContent("donate.hero.subtitle")}
          </p>
        </div>
      </section>

      {/* Giving tiers */}
      <section className="pb-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-10">
            <p className="font-hand text-accent text-2xl mb-2">choose your impact</p>
            <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
              Every amount makes a <em className="text-accent not-italic font-500">difference</em>.
            </h2>
          </div>
          <GivingTiers variant="donation" ctaLink="/donate#give" />
        </div>
      </section>

      <section className="pb-32">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-14 items-start">
            <div className="order-2 lg:order-1">
              <div className="rounded-[1.75rem] bg-secondary/40 p-8 sm:p-10 border border-border">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent/12 text-accent text-sm font-600 mb-5">
                  <Sparkles className="w-4 h-4" /> {getContent("donate.where.badge")}
                </span>
                <ul className="space-y-4 text-[15.5px] leading-relaxed text-foreground/85">
                  <li>{getContent("donate.where.item1")}</li>
                  <li>{getContent("donate.where.item2")}</li>
                  <li>{getContent("donate.where.item3")}</li>
                  <li>{getContent("donate.where.item4")}</li>
                </ul>
                <div className="mt-8 pt-6 border-t border-border">
                  <p className="font-hand text-accent text-xl mb-1">prefer to sponsor?</p>
                  <Link to={getContent("donate.where.sponsor_link")} className="inline-flex items-center gap-2 font-600 text-foreground hover:text-accent transition-colors group">
                    {getContent("donate.where.sponsor_label")} <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>

              <div className="mt-6 rounded-[1.75rem] bg-foreground text-background p-8 sm:p-10">
                <Heart className="w-8 h-8 text-accent fill-current mb-4" />
                <p className="font-heading text-2xl leading-snug italic mb-3">
                  "{getContent("donate.quote.text")}"
                </p>
                <p className="text-background/70 text-sm">{getContent("donate.quote.attribution")}</p>
              </div>
            </div>

            <div className="order-1 lg:order-2" id="give">
              {/* Express / Personal toggle */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-secondary mb-4 max-w-xs mx-auto">
                <button
                  onClick={() => setExpressMode(true)}
                  className={`py-2 rounded-full text-sm font-600 transition-all flex items-center justify-center gap-1.5 ${
                    expressMode ? "bg-background shadow text-foreground" : "text-muted-foreground"
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" /> Quick Give
                </button>
                <button
                  onClick={() => setExpressMode(false)}
                  className={`py-2 rounded-full text-sm font-600 transition-all flex items-center justify-center gap-1.5 ${
                    !expressMode ? "bg-background shadow text-foreground" : "text-muted-foreground"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" /> Add a Note
                </button>
              </div>
              {expressMode ? (
                <ExpressCheckout
                  amount={50}
                  presetAmounts={[25, 50, 100, 250]}
                  type="donation"
                  frequencyOptions={["one_time"]}
                  ctaLabel="Give Now" />
              ) : (
                <DonationWidget
                  amount={50}
                  presetAmounts={[25, 50, 100, 250]}
                  type="donation"
                  frequencyOptions={["one_time"]}
                  ctaLabel="Give Now" />
              )}

            </div>
          </div>
        </div>
      </section>

      <WhereMoneyGoes />
    </div>);

}