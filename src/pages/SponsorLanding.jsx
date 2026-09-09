import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Shield, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import DonationWidget from "@/components/DonationWidget";
import GivingTiers from "@/components/GivingTiers";
import SponsorshipProvides from "@/components/SponsorshipProvides";
import ChildCard from "@/components/ChildCard";
import { useMetaTags } from "@/hooks/useMetaTags";
import { organizationSchema, faqSchema } from "@/lib/seoData";
import { captureUtm } from "@/lib/utm";

const HERO_IMG =
  "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/276b6d286_degca-children-1024x576.jpg";

export default function SponsorLanding() {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    captureUtm();
    (async () => {
      try {
        const all = await base44.entities.Child.list("-created_date", 8);
        setChildren(all.filter((c) => !c.is_sponsored).slice(0, 3));
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  useMetaTags({
    title: "Sponsor a Child in Ghana — $39/Month Changes a Life | DEGCA",
    description:
      "Sponsor a child in Ghana for $39/month. Your sponsorship provides meals, education, healthcare, and spiritual formation through the David E. Gregory Christian Academy. Change a child's future today.",
    canonical: typeof window !== "undefined" ? window.location.origin + "/sponsor-a-child" : undefined,
    image: HERO_IMG,
    jsonLd: [
      organizationSchema(),
      faqSchema([
        {
          question: "How much does it cost to sponsor a child?",
          answer:
            "Child sponsorship at DEGCA is $39 per month. You can also give a one-time sponsorship gift of any amount.",
        },
        {
          question: "What does my $39/month sponsorship provide?",
          answer:
            "Your sponsorship provides a nourishing daily meal, books and qualified teachers, medical checkups, clean water, safe classroom facilities, and spiritual mentorship for a child in Ghana.",
        },
        {
          question: "Can I write letters to my sponsored child?",
          answer:
            "Yes. After sponsoring, you'll be invited to create a sponsor portal account where you can read updates and write letters to your child.",
        },
      ]),
    ],
  });

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 overflow-hidden">
        <div className="absolute inset-0 sun-leak" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/12 text-accent text-sm font-600 mb-6">
              <Sparkles className="w-4 h-4" /> Sponsor a Child in Ghana
            </span>
            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-400 leading-[1.02] text-balance mb-6">
              $39 a month gives a child <em className="text-accent not-italic font-500">hope</em>.
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed max-w-xl mb-8">
              When a child finds out they've been sponsored, the joy is indescribable. Your monthly gift provides meals, education, healthcare, and the love of Jesus — and a friend across the world.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href="#sponsor" className="btn-warm !text-[17px] !px-8 !py-4">
                <Heart className="w-5 h-5 fill-current" /> Sponsor a Child Now
              </a>
              <Link to="/children" className="btn-outline-warm !text-[17px] !px-8 !py-4">
                Meet the Children <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-5 mt-8 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Shield className="w-4 h-4 text-olive" /> Secure & tax-deductible</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-olive" /> 100% goes to the kids</span>
            </div>
          </div>
          <div className="overflow-hidden rounded-[1.75rem] shadow-[0_40px_80px_-30px_rgba(61,31,10,0.5)]">
            <div className="aspect-[4/3]">
              <Image src={HERO_IMG} alt="Children at DEGCA in Ghana" fittingType="fill" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="py-10 bg-foreground text-background">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { v: "186", l: "Children supported" },
            { v: "248", l: "Active sponsors" },
            { v: "$39", l: "Per month" },
            { v: "100%", l: "Goes to the kids" },
          ].map((s) => (
            <div key={s.l}>
              <div className="font-heading text-3xl sm:text-4xl font-700 text-accent">{s.v}</div>
              <div className="text-sm text-background/60 mt-1">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Giving tiers */}
      <section className="py-20 sm:py-28 bg-secondary/30">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-10">
            <p className="font-hand text-accent text-2xl mb-2">choose your sponsorship level</p>
            <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
              Pick the impact that's <em className="text-accent not-italic font-500">right for you</em>.
            </h2>
          </div>
          <GivingTiers variant="sponsor" ctaLink="/sponsor-a-child#sponsor" />
        </div>
      </section>

      {/* What sponsorship provides */}
      <section className="py-20 sm:py-28">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center mb-12">
          <p className="font-hand text-accent text-2xl mb-2">what your sponsorship provides</p>
          <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
            Your gift becomes <em className="text-accent not-italic font-500">tangible hope</em>.
          </h2>
        </div>
        <div className="max-w-2xl mx-auto px-5 sm:px-8">
          <SponsorshipProvides amount={39} />
        </div>
      </section>

      {/* Featured children */}
      {!loading && children.length > 0 && (
        <section className="py-20 sm:py-28 bg-secondary/30">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="text-center mb-12">
              <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance mb-3">
                Children waiting for a sponsor
              </h2>
              <p className="text-muted-foreground">Each one is hoping for someone like you.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {children.map((c, i) => (
                <ChildCard key={c.id} child={c} index={i} />
              ))}
            </div>
            <div className="text-center mt-10">
              <Link to="/children" className="btn-outline-warm">Meet all the children <ArrowRight className="w-4.5 h-4.5" /></Link>
            </div>
          </div>
        </section>
      )}

      {/* Sponsorship widget */}
      <section id="sponsor" className="py-20 sm:py-28 scroll-mt-24">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            <div>
              <p className="font-hand text-accent text-2xl mb-2">become a sponsor today</p>
              <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance mb-5">
                Start changing a life right now.
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                Choose a monthly sponsorship and a child in Ghana will receive meals, education, and care — because of you. You can cancel anytime.
              </p>
              <ul className="space-y-3">
                {["Meals every school day", "Books and qualified teachers", "Medical checkups", "Spiritual formation and mentorship"].map((t) => (
                  <li key={t} className="flex items-center gap-3 text-[15px]">
                    <CheckCircle2 className="w-5 h-5 text-olive shrink-0" /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <DonationWidget
                amount={39}
                presetAmounts={[39, 78, 156]}
                type="sponsorship"
                frequencyOptions={["monthly", "one_time"]}
                ctaLabel="Sponsor Now"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}