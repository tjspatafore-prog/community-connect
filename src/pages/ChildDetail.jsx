import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Heart, MapPin, Calendar, Star, Quote } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import DonationWidget from "@/components/DonationWidget";
import SponsorshipProvides from "@/components/SponsorshipProvides";
import ShareButton from "@/components/ShareButton";
import ChildProgressSection from "@/components/ChildProgressSection";
import { useMetaTags } from "@/hooks/useMetaTags";
import { trackEvent } from "@/lib/analytics";
import { childSchema, breadcrumbSchema } from "@/lib/seoData";
import Breadcrumbs from "@/components/Breadcrumbs";

export default function ChildDetail() {
  const { id } = useParams();
  const [child, setChild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const c = await base44.entities.Child.get(id);
        setChild(c);
        trackEvent("view_item", { item_id: c.id, item_name: c.name, content_type: "child" });
      } catch (e) {}
      setLoading(false);
    })();
  }, [id]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 600);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const canonical = child ? window.location.origin + "/children/" + child.id : undefined;
  useMetaTags({
    title: child ? `Sponsor ${child.name} — Child Sponsorship in Ghana | DEGCA` : "Sponsor a Child in Ghana | DEGCA",
    description: child
      ? `Sponsor ${child.name}, ${child.age ? child.age + " years old, " : ""}in ${child.location || "Ghana"}. Your $${child.sponsorship_amount || 39}/mo sponsorship provides meals, education, and care through DEGCA.`
      : "Sponsor a child in Ghana through DEGCA. Your monthly gift provides meals, education, healthcare, and spiritual formation.",
    image: child?.photo_url,
    canonical,
    jsonLd: child
      ? [
          childSchema(child, canonical),
          breadcrumbSchema([
            { name: "Home", url: window.location.origin + "/" },
            { name: "Sponsor a Child", url: window.location.origin + "/children" },
            { name: child.name, url: canonical },
          ]),
        ]
      : undefined,
  });

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24">
        <div className="w-8 h-8 border-4 border-secondary border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!child) {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24 text-center px-6">
        <div>
          <h1 className="font-heading text-4xl mb-4">We couldn't find this child.</h1>
          <Link to="/children" className="btn-warm">Back to all children</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background">
      {/* back */}
      <div className="pt-28 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <Breadcrumbs items={[{ name: "Home", to: "/" }, { name: "Sponsor a Child", to: "/children" }, { name: child.name, to: `/children/${child.id}` }]} />
          <Link to="/children" className="inline-flex items-center gap-2 text-sm font-600 text-muted-foreground hover:text-accent transition-colors mt-3">
            <ArrowLeft className="w-4.5 h-4.5" /> All children
          </Link>
        </div>
      </div>

      {/* 60/40 split */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-24">
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10 lg:gap-14">
          {/* Sticky story */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-30px_rgba(61,31,10,0.5)] mb-4">
              <div className="aspect-[4/5] sm:aspect-[5/4]">
                <Image src={child.photo_url} alt={child.name} fittingType="fill" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6">
              <Meta icon={Calendar} label="Age" value={`${child.age} years`} />
              <Meta icon={MapPin} label="Location" value={child.location || "Ghana"} />
              <Meta icon={Star} label="Dreams of" value={child.dream || "Big things"} />
            </div>
          </div>

          {/* Story + widget */}
          <div>
            <p className="font-hand text-accent text-2xl mb-2">a connection awaits</p>
            <h1 className="font-heading text-5xl sm:text-6xl font-400 leading-[1] mb-5">{child.name}</h1>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary text-sm font-600 mb-7">
              {child.is_sponsored ? (
                <><span className="w-2 h-2 rounded-full bg-olive" /> Fully sponsored</>
              ) : (
                <><span className="w-2 h-2 rounded-full bg-accent animate-pulse" /> Waiting for a sponsor</>
              )}
            </div>

            <div className="mb-7">
              <ShareButton child={child} />
            </div>

            <div className="rounded-[1.5rem] bg-secondary/50 p-6 mb-8 border-l-4 border-accent">
              <Quote className="w-6 h-6 text-accent/60 mb-3" />
              <p className="font-heading text-xl italic leading-relaxed text-foreground/90">"{child.bio}"</p>
            </div>

            {child.story && (
              <div className="prose prose-lg max-w-none mb-10">
                <p className="text-[15.5px] leading-[1.7] text-foreground/80 whitespace-pre-line">{child.story}</p>
              </div>
            )}

            <ChildProgressSection childId={child.id} />

            {!child.is_sponsored && (
              <div className="mt-10 pt-8 border-t border-border">
                <h2 className="font-heading text-2xl font-600 mb-1">Become {child.name.split(" ")[0]}'s sponsor</h2>
                <p className="text-muted-foreground text-[15px] mb-6">
                  {child.sponsorship_amount || 39}/mo provides meals, education, and care — and a friend across the world.
                </p>
                <div className="mb-6">
                  <SponsorshipProvides amount={child.sponsorship_amount || 39} />
                </div>
                <DonationWidget
                  amount={child.sponsorship_amount || 39}
                  presetAmounts={[39, 78, 156]}
                  type="sponsorship"
                  childId={child.id}
                  frequencyOptions={["monthly", "one_time"]}
                  ctaLabel="Sponsor Now"
                />
              </div>
            )}
            {child.is_sponsored && (
              <div className="mt-10 pt-8 border-t border-border">
                <div className="rounded-[1.75rem] bg-olive/10 border border-olive/30 p-8 text-center">
                  <Heart className="w-10 h-10 text-olive mx-auto mb-4 fill-current" />
                  <h3 className="font-heading text-2xl mb-2">{child.name} is fully sponsored!</h3>
                  <p className="text-muted-foreground mb-6">Your love still matters — give a one-time gift to support more children.</p>
                  <Link to="/donate" className="btn-warm">Give a One-Time Gift</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* compassion scroll cue */}
      {scrolled && (
        <div className="fixed bottom-4 inset-x-0 z-40 flex justify-center px-4 lg:hidden">
          <Link to="#sponsor" className="btn-warm !py-3 !px-6 !text-sm shadow-2xl">Sponsor {child.name.split(" ")[0]}</Link>
        </div>
      )}
    </div>
  );
}

function Meta({ icon: Icon, label, value }) {
  return (
    <div className="p-4 rounded-2xl bg-card border border-border text-center">
      <Icon className="w-4.5 h-4.5 text-accent mx-auto mb-2" />
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="font-600 text-sm mt-0.5">{value}</p>
    </div>
  );
}