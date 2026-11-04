import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, Sparkles, PenLine } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Hero from "@/components/Hero";
import Values from "@/components/Values";
import StorySection from "@/components/StorySection";
import Testimonial from "@/components/Testimonial";
import SupportDifference from "@/components/SupportDifference";
import ChildCard from "@/components/ChildCard";
import CampaignCard from "@/components/CampaignCard";
import ImpactBar from "@/components/ImpactBar";
import StoryCarousel from "@/components/StoryCarousel";
import AlumniStories from "@/components/AlumniStories";
import ImpactCounters from "@/components/ImpactCounters";
import { formatCurrency } from "@/lib/impact";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useMetaTags } from "@/hooks/useMetaTags";
import { organizationSchema, faqSchema } from "@/lib/seoData";
import { renderRich } from "@/lib/contentRegistry";
import NewsletterSignup from "@/components/NewsletterSignup";

export default function Home() {
  const { getContent } = useSiteContent();

  useMetaTags({
    title: "Sponsor a Child in Ghana — DEGCA | David E. Gregory Christian Academy",
    description:
      "Sponsor a child in Ghana, give to the education fund, or start a campaign with the David E. Gregory Christian Academy. Help children discover and maximize their God-given potential.",
    jsonLd: [
      organizationSchema(),
      faqSchema([
        {
          question: "How do I sponsor a child at DEGCA?",
          answer:
            "Visit our Gallery of Hope, choose a child waiting for a sponsor, and set up a monthly sponsorship of $39. Your gift provides meals, education, healthcare, and spiritual formation.",
        },
        {
          question: "What does my sponsorship provide?",
          answer:
            "Sponsorship provides a nourishing daily meal, books and qualified teachers, medical checkups, clean water, safe classroom facilities, and spiritual mentorship.",
        },
        {
          question: "Can I give a one-time donation to the education fund?",
          answer:
            "Yes — give a one-time gift to the education fund, choose a tangible gift from our gift catalog, or support a community fundraising campaign.",
        },
      ]),
    ],
  });
  const [children, setChildren] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [raised, setRaised] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [kids, camps, impact] = await Promise.all([
          base44.entities.Child.list("-created_date", 8),
          base44.entities.Campaign.list("-created_date", 3),
          base44.functions.invoke("getPublicImpact", {}),
        ]);
        setChildren(kids.filter((k) => !k.is_sponsored).slice(0, 4));
        setCampaigns(camps);
        // Totals come from a public summary endpoint so donor records stay private.
        setRaised(Number(impact?.data?.total_raised) || 0);
      } catch (e) {
        // empty state — still render hero
      }
      setLoading(false);
    })();
  }, []);

  return (
    <div className="bg-background">
      <Hero
        raised={raised}
        sponsors={248}
        childrenCount={186}
      />

      <Values />

      {/* Gallery of Hope preview */}
      <section className="py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="font-hand text-accent text-2xl mb-2">{getContent("home.gallery.eyebrow")}</p>
              <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
                {renderRich(getContent("home.gallery.title"))}
              </h2>
            </div>
            <Link to="/children" className="inline-flex items-center gap-2 font-600 text-foreground hover:text-accent transition-colors group">
              {getContent("home.gallery.link")} <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="aspect-[3/4] rounded-[1.75rem] bg-secondary animate-pulse" />
              ))}
            </div>
          ) : children.length === 0 ? (
            <div className="text-center py-16 rounded-[1.75rem] bg-secondary/40">
              <p className="font-heading text-2xl mb-2">Children profiles coming soon.</p>
              <p className="text-muted-foreground">Check back shortly to meet the kids waiting for a sponsor.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {children.map((c, i) => (
                <ChildCard key={c.id} child={c} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      <StorySection />

      <Testimonial />

      <SupportDifference />

      <StoryCarousel />

      <AlumniStories />

      {/* Fundraising preview */}
      <section className="py-24 sm:py-32 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="font-hand text-accent text-2xl mb-2">{getContent("home.fundraising.eyebrow")}</p>
              <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
                {renderRich(getContent("home.fundraising.title"))}
              </h2>
            </div>
            <Link to="/campaigns" className="inline-flex items-center gap-2 font-600 text-foreground hover:text-accent transition-colors group">
              {getContent("home.fundraising.link")} <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          {campaigns.length === 0 ? (
            <div className="text-center py-16 rounded-[1.75rem] bg-card border border-border">
              <p className="font-heading text-2xl mb-3">Be the first to start a campaign.</p>
              <Link to="/campaigns/create" className="btn-warm mt-2">Start a Campaign</Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {campaigns.map((c, i) => (
                <CampaignCard key={c.id} campaign={c} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Get involved CTA */}
      <section className="py-24 sm:py-36">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/12 text-accent text-sm font-600 mb-6">
            <Sparkles className="w-4 h-4" /> {getContent("home.cta.eyebrow")}
          </span>
          <h2 className="font-heading text-4xl sm:text-6xl font-400 leading-[1.05] text-balance mb-6">
            {renderRich(getContent("home.cta.title"))}
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto mb-10">
            {getContent("home.cta.body")}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Link to={getContent("home.cta.cta1_link")} className="btn-warm !text-[17px] !px-8 !py-4">
              <Heart className="w-5 h-5 fill-current" /> {getContent("home.cta.cta1_label")}
            </Link>
            <Link to={getContent("home.cta.cta2_link")} className="btn-outline-warm !text-[17px] !px-8 !py-4">
              {getContent("home.cta.cta2_label")} <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
          <Link
            to="/penpal"
            className="inline-flex items-center gap-2 mt-8 text-[15px] font-600 text-foreground/80 hover:text-accent transition-colors group"
          >
            <PenLine className="w-4.5 h-4.5" /> Sign up for the PenPal Program
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <p className="font-hand text-accent text-2xl mt-12">{formatCurrency(raised)} raised so far · thank you</p>
        </div>
      </section>

      <ImpactCounters />

      <NewsletterSignup variant="section" />

      <ImpactBar raised={raised} sponsors={248} childrenSupported={186} />
    </div>
  );
}