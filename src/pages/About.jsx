import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Target, GraduationCap, HandHeart, Globe2, Quote } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { formatCurrency } from "@/lib/impact";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useMetaTags } from "@/hooks/useMetaTags";
import { aboutSchema } from "@/lib/seoData";
import { renderRich } from "@/lib/contentRegistry";
import WhereMoneyGoes from "@/components/WhereMoneyGoes";

export default function About() {
  const { getContent } = useSiteContent();
  const [stats, setStats] = useState({ raised: 0, count: 0, campaigns: 0 });

  useMetaTags({
    title: "About DEGCA — Our Story & Mission in Ghana",
    description:
      "The David E. Gregory Christian Academy is a Christian non-profit in Kasoa, Ghana helping children discover and maximize their God-given potential through education, nutrition, healthcare, and the love of Jesus.",
    canonical: typeof window !== "undefined" ? window.location.origin + "/about" : undefined,
    jsonLd: aboutSchema(typeof window !== "undefined" ? window.location.href : undefined),
  });

  useEffect(() => {
    (async () => {
      try {
        const [donations, children, campaigns] = await Promise.all([
          base44.entities.Donation.list("-created_date", 100),
          base44.entities.Child.list("-created_date", 200),
          base44.entities.Campaign.list("-created_date", 100),
        ]);
        setStats({
          raised: donations.reduce((s, d) => s + (d.amount || 0), 0),
          count: children.length,
          campaigns: campaigns.length,
        });
      } catch (e) {}
    })();
  }, []);

  const miniStats = [
    { v: getContent("about.impact.mini1_value"), l: getContent("about.impact.mini1_label") },
    { v: getContent("about.impact.mini2_value"), l: getContent("about.impact.mini2_label") },
    { v: getContent("about.impact.mini3_value"), l: getContent("about.impact.mini3_label") },
    { v: getContent("about.impact.mini4_value"), l: getContent("about.impact.mini4_label") },
  ];

  return (
    <div className="bg-background">
      {/* hero */}
      <section className="pt-36 pb-12 paper-grain">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <p className="font-hand text-accent text-2xl mb-2">{getContent("about.hero.eyebrow")}</p>
          <h1 className="font-heading text-5xl sm:text-7xl font-400 leading-[1] text-balance">
            {renderRich(getContent("about.hero.title"))}
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto mt-6">
            {getContent("about.hero.subtitle")}
          </p>
        </div>
      </section>

      {/* mission */}
      <section id="mission" className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-30px_rgba(61,31,10,0.5)]">
              <div className="aspect-[5/4]">
                <Image src={getContent("about.mission.image")} alt="Our mission in action" fittingType="fill" className="w-full h-full object-cover" />
              </div>
            </div>
            <div>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent/12 text-accent text-sm font-600 mb-5">
                <Target className="w-4 h-4" /> {getContent("about.mission.badge")}
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-400 leading-tight mb-5 text-balance">
                {getContent("about.mission.title")}
              </h2>
              <p className="text-[15.5px] leading-relaxed text-foreground/80 mb-4">
                {getContent("about.mission.body1")}
              </p>
              <p className="text-[15.5px] leading-relaxed text-foreground/80 mb-6">
                {getContent("about.mission.body2")}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to={getContent("about.mission.cta1_link")} className="btn-warm !text-[15px]"><Heart className="w-4.5 h-4.5 fill-current" /> {getContent("about.mission.cta1_label")}</Link>
                <Link to={getContent("about.mission.cta2_link")} className="btn-outline-warm !text-[15px]">{getContent("about.mission.cta2_label")}</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* impact stats */}
      <section id="impact" className="py-20 sm:py-28 bg-foreground text-background">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-14">
            <p className="font-hand text-accent text-2xl mb-2">{getContent("about.impact.eyebrow")}</p>
            <h2 className="font-heading text-4xl sm:text-5xl font-400 text-balance">{renderRich(getContent("about.impact.title"))}</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            <ImpactStat icon={HandHeart} value={formatCurrency(stats.raised)} label={getContent("about.impact.stat1_label")} />
            <ImpactStat icon={GraduationCap} value={stats.count} label={getContent("about.impact.stat2_label")} />
            <ImpactStat icon={Globe2} value={stats.campaigns} label={getContent("about.impact.stat3_label")} />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {miniStats.map((s) => (
              <div key={s.l} className="rounded-[1.25rem] bg-background/5 border border-background/10 p-6 text-center">
                <div className="font-heading text-3xl font-700 text-accent">{s.v}</div>
                <div className="text-sm text-background/60 mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WhereMoneyGoes />

      {/* our team */}
      <section className="py-20 sm:py-28 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-10">
            <p className="font-hand text-accent text-2xl mb-2">{getContent("about.team.eyebrow")}</p>
            <h2 className="font-heading text-4xl sm:text-5xl font-400 text-balance">{renderRich(getContent("about.team.title"))}</h2>
          </div>
          <div className="overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-30px_rgba(61,31,10,0.4)] max-w-4xl mx-auto">
            <div className="aspect-[16/6]">
              <Image src={getContent("about.team.image")} alt="DEGCA staff and volunteers" fittingType="fill" className="w-full h-full object-cover" />
            </div>
          </div>
          <p className="text-muted-foreground text-center mt-6 max-w-xl mx-auto">
            {getContent("about.team.caption")}
          </p>
        </div>
      </section>

      {/* values recap */}
      <section className="py-20 sm:py-28">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <Quote className="w-10 h-10 text-accent/40 mx-auto mb-5" />
          <blockquote className="font-heading text-2xl sm:text-4xl font-400 italic leading-snug text-balance">
            "{getContent("about.quote.text")}"
          </blockquote>
          <p className="font-hand text-accent text-2xl mt-6">{getContent("about.quote.attribution")}</p>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-32">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center rounded-[2rem] bg-secondary/40 p-12 sm:p-16">
          <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight mb-5 text-balance">
            {renderRich(getContent("about.cta.title"))}
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-xl mx-auto mb-8">
            {getContent("about.cta.body")}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to={getContent("about.cta.cta1_link")} className="btn-warm !text-[16px]"><Heart className="w-5 h-5 fill-current" /> {getContent("about.cta.cta1_label")}</Link>
            <Link to={getContent("about.cta.cta2_link")} className="btn-outline-warm !text-[16px]">{getContent("about.cta.cta2_label")}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function ImpactStat({ icon: Icon, value, label }) {
  return (
    <div className="rounded-[1.5rem] bg-background/5 border border-background/10 p-8 text-center">
      <span className="grid place-items-center w-12 h-12 rounded-2xl bg-accent/20 text-accent mx-auto mb-4">
        <Icon className="w-6 h-6" />
      </span>
      <div className="font-heading text-3xl sm:text-4xl font-700">{value}</div>
      <div className="text-background/60 text-sm mt-1.5">{label}</div>
    </div>
  );
}