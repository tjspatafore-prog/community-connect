import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Filter } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CampaignCard from "@/components/CampaignCard";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useMetaTags } from "@/hooks/useMetaTags";
import { renderRich } from "@/lib/contentRegistry";

const categories = ["All", "Education", "Health", "Nutrition", "Facilities", "Emergency", "Community"];

export default function Campaigns() {
  const { getContent } = useSiteContent();

  useMetaTags({
    title: "Fundraising Campaigns for Children in Ghana | DEGCA",
    description:
      "Join or start a fundraising campaign to support children at the David E. Gregory Christian Academy in Ghana — classrooms, meals, medical care, and more.",
    canonical: typeof window !== "undefined" ? window.location.origin + "/campaigns" : undefined,
  });
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");

  useEffect(() => {
    (async () => {
      try {
        const all = await base44.entities.Campaign.list("-created_date", 100);
        setCampaigns(all);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const filtered = category === "All" ? campaigns : campaigns.filter((c) => c.category === category);

  return (
    <div className="bg-background">
      <section className="pt-36 pb-16 paper-grain">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 text-center">
          <p className="font-hand text-accent text-2xl mb-2">{getContent("campaigns.hero.eyebrow")}</p>
          <h1 className="font-heading text-5xl sm:text-7xl font-400 leading-[1] text-balance">
            {renderRich(getContent("campaigns.hero.title"))}
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto mt-6">
            {getContent("campaigns.hero.subtitle")}
          </p>
          <Link to="/campaigns/create" className="btn-warm mt-8">
            <Plus className="w-5 h-5" /> {getContent("campaigns.hero.cta_label")}
          </Link>
        </div>
      </section>

      <section className="pb-32">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
            <Filter className="w-4.5 h-4.5 text-muted-foreground shrink-0" />
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-4 py-2 rounded-full text-sm font-600 whitespace-nowrap transition-all ${
                  category === c ? "bg-accent text-accent-foreground shadow" : "bg-secondary text-foreground hover:bg-secondary/70"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="aspect-[4/5] rounded-[1.75rem] bg-secondary animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 rounded-[1.75rem] bg-secondary/40">
              <p className="font-heading text-2xl mb-2">No active campaigns here yet.</p>
              <p className="text-muted-foreground mb-6">Be the spark — start one now.</p>
              <Link to="/campaigns/create" className="btn-warm">Start a Campaign</Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((c, i) => (
                <CampaignCard key={c.id} campaign={c} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}