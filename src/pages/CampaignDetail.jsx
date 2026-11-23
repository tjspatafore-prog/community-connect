import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Target, Calendar, Users, TrendingUp, Heart } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import DonationWidget from "@/components/DonationWidget";
import CampaignShare from "@/components/CampaignShare";
import { formatCurrency, calcProgress, daysLeft } from "@/lib/impact";
import { useMetaTags } from "@/hooks/useMetaTags";
import { trackEvent } from "@/lib/analytics";
import { campaignSchema, breadcrumbSchema } from "@/lib/seoData";
import Breadcrumbs from "@/components/Breadcrumbs";

export default function CampaignDetail() {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const c = await base44.entities.Campaign.get(id);
        setCampaign(c);
        trackEvent("view_item", { item_id: c.id, item_name: c.title, content_type: "campaign" });
      } catch (e) {}
      setLoading(false);
    })();
  }, [id]);

  const canonical = campaign ? window.location.origin + "/campaigns/" + campaign.id : undefined;
  useMetaTags({
    title: campaign ? `${campaign.title} — Support a Campaign | DEGCA` : "Support a Campaign | DEGCA",
    description: campaign
      ? `Support "${campaign.title}" — ${campaign.description || "a DEGCA fundraising campaign"}. ${campaign.organizer_name ? "Organized by " + campaign.organizer_name + "." : ""} Help children in Ghana.`
      : "Support a DEGCA fundraising campaign — help children in Ghana discover and maximize their God-given potential.",
    image: campaign?.image_url,
    canonical,
    jsonLd: campaign
      ? [
          campaignSchema(campaign, canonical),
          breadcrumbSchema([
            { name: "Home", url: window.location.origin + "/" },
            { name: "Campaigns", url: window.location.origin + "/campaigns" },
            { name: campaign.title, url: canonical },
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

  if (!campaign) {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24 text-center px-6">
        <div>
          <h1 className="font-heading text-4xl mb-4">Campaign not found.</h1>
          <Link to="/campaigns" className="btn-warm">All campaigns</Link>
        </div>
      </div>
    );
  }

  const pct = calcProgress(campaign.raised_amount, campaign.goal_amount);
  const left = daysLeft(campaign.deadline);

  return (
    <div className="bg-background">
      <div className="pt-28 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <Breadcrumbs items={[{ name: "Home", to: "/" }, { name: "Campaigns", to: "/campaigns" }, { name: campaign.title, to: `/campaigns/${campaign.id}` }]} />
          <Link to="/campaigns" className="inline-flex items-center gap-2 text-sm font-600 text-muted-foreground hover:text-accent transition-colors mt-3">
            <ArrowLeft className="w-4.5 h-4.5" /> All campaigns
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-24">
        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-10 lg:gap-14">
          <div>
            <div className="overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-30px_rgba(61,31,10,0.5)] mb-8">
              <div className="aspect-[16/10]">
                <Image src={campaign.image_url} alt={campaign.title} fittingType="fill" className="w-full h-full object-cover" />
              </div>
            </div>

            <span className="inline-block px-3.5 py-1.5 rounded-full bg-accent/12 text-accent text-sm font-600 mb-4">
              {campaign.category}
            </span>
            <h1 className="font-heading text-4xl sm:text-5xl font-400 leading-tight mb-4 text-balance">{campaign.title}</h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-6">{campaign.description}</p>

            <div className="flex flex-wrap items-center gap-5 text-sm text-muted-foreground mb-8">
              <span className="inline-flex items-center gap-1.5"><Users className="w-4 h-4 text-accent" /> by {campaign.organizer_name}</span>
              {left != null && left > 0 && <span className="inline-flex items-center gap-1.5"><Calendar className="w-4 h-4 text-accent" /> {left} days left</span>}
            </div>

            {/* progress */}
            <div className="rounded-[1.5rem] bg-card border border-border p-6 mb-8">
              <div className="flex items-end justify-between mb-3">
                <span className="font-heading text-3xl font-700">{formatCurrency(campaign.raised_amount)}</span>
                <span className="text-muted-foreground text-sm">of {formatCurrency(campaign.goal_amount)}</span>
              </div>
              <div className="relative h-3 rounded-full bg-secondary overflow-hidden mb-3">
                <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent to-[#f0a050] transition-all duration-700" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-1.5 font-600"><TrendingUp className="w-4 h-4 text-accent" /> {pct}% funded</span>
                <span className="inline-flex items-center gap-1.5"><Target className="w-4 h-4 text-olive" /> Goal {formatCurrency(campaign.goal_amount)}</span>
              </div>
            </div>

            <CampaignShare campaign={campaign} className="mb-8" />

            {campaign.story && (
              <div className="mt-6">
                <h2 className="font-heading text-2xl font-600 mb-3">The story</h2>
                <p className="text-[15.5px] leading-[1.7] text-foreground/80 whitespace-pre-line">{campaign.story}</p>
              </div>
            )}

            {campaign.organizer_message && (
              <div className="mt-8 rounded-[1.5rem] bg-secondary/50 p-6 border-l-4 border-accent">
                <p className="text-[15px] italic leading-relaxed text-foreground/85">"{campaign.organizer_message}"</p>
                <p className="font-600 text-sm mt-3 text-muted-foreground">— {campaign.organizer_name}</p>
              </div>
            )}
          </div>

          {/* sticky donate widget */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            {campaign.status === "funded" ? (
              <div className="rounded-[1.75rem] bg-olive/10 border border-olive/30 p-8 text-center">
                <Heart className="w-10 h-10 text-olive mx-auto mb-4 fill-current" />
                <h3 className="font-heading text-2xl mb-2">This campaign is fully funded!</h3>
                <p className="text-muted-foreground mb-6">Thank you for the love. Explore more campaigns to keep giving.</p>
                <Link to="/campaigns" className="btn-warm">More Campaigns</Link>
              </div>
            ) : (
              <>
                <p className="font-hand text-accent text-2xl mb-3 text-center">support this campaign</p>
                <DonationWidget
                  amount={50}
                  presetAmounts={[25, 50, 100, 250]}
                  type="campaign"
                  campaignId={campaign.id}
                  frequencyOptions={["one_time"]}
                  ctaLabel="Give to Campaign"
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}