import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart, Shield, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";
import DonationWidget from "@/components/DonationWidget";
import { useMetaTags } from "@/hooks/useMetaTags";
import { organizationSchema, faqSchema } from "@/lib/seoData";
import { captureUtm } from "@/lib/utm";

const HERO_IMG =
  "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/9f2365ebb_degcaorg-children-eating.jpg";

const TIERS = [
  { amount: "$10", text: "Feeds a child nutritious meals for a week." },
  { amount: "$50", text: "Stocks a classroom with books & supplies." },
  { amount: "$100", text: "A full medical checkup for five children." },
  { amount: "$250", text: "Helps build safe, stable classroom facilities." },
];

export default function GiveLanding() {
  useEffect(() => {
    captureUtm();
  }, []);

  useMetaTags({
    title: "Give to the Education Fund — Help Children in Ghana | DEGCA",
    description:
      "Give a one-time or monthly gift to the David E. Gregory Christian Academy education fund. Your donation provides meals, books, medical care, and hope to children in Ghana.",
    canonical: typeof window !== "undefined" ? window.location.origin + "/give" : undefined,
    image: HERO_IMG,
    jsonLd: [
      organizationSchema(),
      faqSchema([
        {
          question: "Where does my donation go?",
          answer:
            "100% of your gift goes to the children — meals, education, healthcare, and safe facilities at the David E. Gregory Christian Academy in Ghana.",
        },
        {
          question: "Is my donation tax-deductible?",
          answer:
            "Yes. DEGCA is a Christian non-profit organization and your gift is tax-deductible. A receipt is sent to your email after giving.",
        },
        {
          question: "Can I give monthly?",
          answer:
            "Yes. You can choose a one-time gift or set up a monthly recurring donation to the education fund.",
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
              <Sparkles className="w-4 h-4" /> Give to the Education Fund
            </span>
            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-400 leading-[1.02] text-balance mb-6">
              Every gift is a <em className="text-accent not-italic font-500">seed</em> of hope.
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed max-w-xl mb-8">
              A one-time gift fuels meals, medical care, books, and clean water for children in Ghana who need it most. 100% goes to expanding the Kingdom through DEGCA.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href="#give" className="btn-warm !text-[17px] !px-8 !py-4">
                <Heart className="w-5 h-5 fill-current" /> Give Now
              </a>
              <Link to="/children" className="btn-outline-warm !text-[17px] !px-8 !py-4">
                Sponsor a Child Instead <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-5 mt-8 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Shield className="w-4 h-4 text-olive" /> Secure & tax-deductible</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-olive" /> 100% goes to the kids</span>
            </div>
          </div>
          <div className="overflow-hidden rounded-[1.75rem] shadow-[0_40px_80px_-30px_rgba(61,31,10,0.5)]">
            <div className="aspect-[4/3]">
              <Image src={HERO_IMG} alt="Children receiving meals at DEGCA in Ghana" fittingType="fill" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Impact tiers */}
      <section className="py-20 sm:py-28">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-12">
            <p className="font-hand text-accent text-2xl mb-2">where your gift goes</p>
            <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
              See exactly what your gift does.
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {TIERS.map((t) => (
              <div key={t.amount} className="rounded-[1.5rem] bg-card border border-border p-7 flex items-start gap-5">
                <div className="font-heading text-3xl font-700 text-accent shrink-0 w-20">{t.amount}</div>
                <p className="text-[15.5px] leading-relaxed text-foreground/80 pt-1">{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Donation widget */}
      <section id="give" className="py-20 sm:py-28 bg-secondary/30 scroll-mt-24">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            <div>
              <p className="font-hand text-accent text-2xl mb-2">give a gift of impact</p>
              <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance mb-5">
                Your generosity changes everything.
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                Choose an amount and give a one-time or monthly gift. Every dollar provides tangible hope to a child in Ghana — and a receipt is sent to your inbox right away.
              </p>
              <ul className="space-y-3">
                {["Meals, books, and medical care", "Safe, stable classrooms", "Spiritual formation and mentorship", "Tax-deductible receipt emailed instantly"].map((t) => (
                  <li key={t} className="flex items-center gap-3 text-[15px]">
                    <CheckCircle2 className="w-5 h-5 text-olive shrink-0" /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <DonationWidget
                amount={50}
                presetAmounts={[25, 50, 100, 250]}
                type="donation"
                frequencyOptions={["one_time", "monthly"]}
                ctaLabel="Give Now"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}