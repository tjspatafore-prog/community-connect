import React from "react";
import { Link } from "react-router-dom";
import { TrendingUp, Users } from "lucide-react";
import { Image } from "@/components/ui/image";
import { formatCurrency, calcProgress, daysLeft } from "@/lib/impact";

export default function CampaignCard({ campaign, index = 0 }) {
  const pct = calcProgress(campaign.raised_amount, campaign.goal_amount);
  const left = daysLeft(campaign.deadline);
  return (
    <Link
      to={`/campaigns/${campaign.id}`}
      className="group block animate-fade-up"
      style={{ animationDelay: `${(index % 6) * 70}ms` }}
    >
      <div className="overflow-hidden rounded-[1.75rem] bg-card shadow-[0_20px_50px_-25px_rgba(61,31,10,0.35)] transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-[0_30px_60px_-20px_rgba(230,126,34,0.35)]">
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image
            src={campaign.image_url}
            alt={campaign.title}
            fittingType="fill"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 to-transparent" />
          <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-background/90 backdrop-blur text-xs font-700 uppercase tracking-wider text-foreground">
            {campaign.category}
          </span>
          {campaign.status === "funded" && (
            <span className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-olive text-olive-foreground text-xs font-700 uppercase tracking-wider">
              Funded
            </span>
          )}
        </div>
        <div className="p-6">
          <p className="text-muted-foreground text-xs font-600 uppercase tracking-wider mb-2">
            by {campaign.organizer_name}
          </p>
          <h3 className="font-heading text-xl font-600 leading-snug mb-2 line-clamp-2">{campaign.title}</h3>
          <p className="text-muted-foreground text-[14px] leading-relaxed line-clamp-2 mb-5">{campaign.description}</p>

          {/* progress */}
          <div className="relative h-2.5 rounded-full bg-secondary overflow-hidden mb-3">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent to-[#f0a050] transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-700 text-foreground">{formatCurrency(campaign.raised_amount)}</span>
            <span className="text-muted-foreground">of {formatCurrency(campaign.goal_amount)}</span>
          </div>

          <div className="flex items-center gap-4 mt-4 text-[13px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><TrendingUp className="w-4 h-4 text-accent" /> {pct}% funded</span>
            {left != null && left > 0 && <span className="inline-flex items-center gap-1.5"><Users className="w-4 h-4 text-accent" /> {left} days left</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}