import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, Sparkles } from "lucide-react";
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
import { formatCurrency } from "@/lib/impact";

const HERO_IMG = "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/276b6d286_degca-children-1024x576.jpg";
const FOUNDER_IMG = "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/6e6f9b0c8_degcaorg-welcome-video.jpg";
const JILL_VIDEO = "https://media.base44.com/videos/public/6a72773b82427ce221f0dbca/d824c24d4_mrs-jill-spatafor-video.mp4";
const MEAL_IMG = "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/9f2365ebb_degcaorg-children-eating.jpg";

export default function Home() {
  const [children, setChildren] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [raised, setRaised] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [kids, camps, donations] = await Promise.all([
          base44.entities.Child.list("-created_date", 8),
          base44.entities.Campaign.list("-created_date", 3),
          base44.entities.Donation.list("-created_date", 100),
        ]);
        setChildren(kids.filter((k) => !k.is_sponsored).slice(0, 4));
        setCampaigns(camps);
        setRaised(donations.reduce((s, d) => s + (d.amount || 0), 0));
      } catch (e) {
        // empty state — still render hero
      }
      setLoading(false);
    })();
  }, []);

  return (
    <div className="bg-background">
      <Hero
        heroImage={HERO_IMG}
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
              <p className="font-hand text-accent text-2xl mb-2">gallery of hope</p>
              <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
                Meet the children whose <span className="italic">futures</span> you can shape.
              </h2>
            </div>
            <Link to="/children" className="inline-flex items-center gap-2 font-600 text-foreground hover:text-accent transition-colors group">
              View all children <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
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

      <StorySection videoId="RlyclXWKx9s" posterImage={FOUNDER_IMG} />

      <Testimonial videoUrl={JILL_VIDEO} posterImage={MEAL_IMG} />

      <SupportDifference image={MEAL_IMG} />

      <StoryCarousel />

      {/* Fundraising preview */}
      <section className="py-24 sm:py-32 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="font-hand text-accent text-2xl mb-2">community fundraising</p>
              <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
                Campaigns moving <span className="italic">right now</span>.
              </h2>
            </div>
            <Link to="/campaigns" className="inline-flex items-center gap-2 font-600 text-foreground hover:text-accent transition-colors group">
              All campaigns <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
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
            <Sparkles className="w-4 h-4" /> Get Involved
          </span>
          <h2 className="font-heading text-4xl sm:text-6xl font-400 leading-[1.05] text-balance mb-6">
            You have the power to change a life <span className="italic">today</span>.
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto mb-10">
            Join a fundraising campaign — or create your own. Every little bit helps, and we are so grateful for your support.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Link to="/campaigns/create" className="btn-warm !text-[17px] !px-8 !py-4">
              <Heart className="w-5 h-5 fill-current" /> Start a Campaign
            </Link>
            <Link to="/donate" className="btn-outline-warm !text-[17px] !px-8 !py-4">
              Give Now <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
          <p className="font-hand text-accent text-2xl mt-12">{formatCurrency(raised)} raised so far · thank you</p>
        </div>
      </section>

      <ImpactBar raised={raised} sponsors={248} childrenSupported={186} />
    </div>
  );
}