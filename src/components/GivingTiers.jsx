import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Sparkles, Star, ArrowRight, Check } from "lucide-react";

const SPONSOR_TIERS = [
  {
    amount: 39,
    name: "Hope Giver",
    icon: Heart,
    description: "Provide meals, education, and care for one child every month.",
    provides: ["Daily nutritious meals", "Books & school supplies", "Medical checkups", "Spiritual mentorship"],
    featured: false,
  },
  {
    amount: 78,
    name: "Life Changer",
    icon: Sparkles,
    description: "Full sponsorship plus additional health and educational support.",
    provides: ["Everything in Hope Giver", "Extra medical care & supplies", "Tutoring & after-school programs", "Birthday & holiday gifts"],
    featured: true,
  },
  {
    amount: 156,
    name: "Future Builder",
    icon: Star,
    description: "Double your impact — sponsor two children or provide comprehensive support.",
    provides: ["Sponsor 2 children", "Full healthcare coverage", "Skills & vocational training", "School uniform & shoes"],
    featured: false,
  },
];

const DONATION_TIERS = [
  {
    amount: 25,
    name: "Friend",
    icon: Heart,
    description: "Provide a week of nourishing meals for a child.",
    provides: ["5 days of meals", "Clean drinking water", "Basic school supplies"],
    featured: false,
  },
  {
    amount: 50,
    name: "Supporter",
    icon: Sparkles,
    description: "Fund a full month of education for a child in need.",
    provides: ["A month of schooling", "Books & materials", "Teacher support"],
    featured: true,
  },
  {
    amount: 100,
    name: "Champion",
    icon: Star,
    description: "Provide books and supplies for an entire classroom.",
    provides: ["Classroom supplies", "Health monitoring", "Spiritual formation materials"],
    featured: false,
  },
];

export default function GivingTiers({ variant = "sponsor", ctaLink = "/sponsor-a-child" }) {
  const tiers = variant === "donation" ? DONATION_TIERS : SPONSOR_TIERS;
  const [selected, setSelected] = useState(tiers.findIndex((t) => t.featured));

  return (
    <div>
      <div className="grid md:grid-cols-3 gap-5 lg:gap-6">
        {tiers.map((tier, i) => {
          const Icon = tier.icon;
          const isSelected = selected === i;
          return (
            <button
              key={tier.name}
              onClick={() => setSelected(i)}
              className={`text-left rounded-[1.75rem] p-7 sm:p-8 transition-all duration-300 border-2 ${
                isSelected
                  ? "bg-card border-accent shadow-[0_20px_50px_-20px_rgba(230,126,34,0.4)] -translate-y-1"
                  : "bg-card/60 border-border hover:border-accent/30 hover:-translate-y-0.5"
              }`}
            >
              <div className="flex items-center justify-between mb-5">
                <div className={`grid place-items-center w-12 h-12 rounded-2xl transition-colors ${
                  isSelected ? "bg-accent text-accent-foreground" : "bg-accent/12 text-accent"
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
                {tier.featured && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent/15 text-accent text-[10px] font-700 uppercase tracking-wider">
                    <Star className="w-3 h-3 fill-current" /> Most Popular
                  </span>
                )}
              </div>
              <h3 className="font-heading text-2xl font-600 mb-1">{tier.name}</h3>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="font-heading text-4xl font-700 text-accent">${tier.amount}</span>
                <span className="text-muted-foreground text-sm">{variant === "sponsor" ? "/month" : "gift"}</span>
              </div>
              <p className="text-muted-foreground text-[15px] leading-relaxed mb-5">{tier.description}</p>
              <ul className="space-y-2.5">
                {tier.provides.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14px] text-foreground/85">
                    <Check className={`w-4 h-4 shrink-0 mt-0.5 ${isSelected ? "text-accent" : "text-olive"}`} />
                    {item}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      <div className="text-center mt-8">
        <Link
          to={ctaLink}
          className="btn-warm !text-[17px] !px-8 !py-4"
        >
          <Heart className="w-5 h-5 fill-current" />
          Give ${tiers[selected].amount}{variant === "sponsor" ? "/mo" : ""} — {tiers[selected].name}
          <ArrowRight className="w-5 h-5" />
        </Link>
        <p className="text-muted-foreground text-sm mt-4">
          Prefer a custom amount? <Link to="/donate" className="text-accent font-600 hover:underline">Give any amount →</Link>
        </p>
      </div>
    </div>
  );
}