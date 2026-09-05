import React, { useEffect, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { base44 } from "@/api/base44Client";
import GiftCard from "@/components/GiftCard";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useMetaTags } from "@/hooks/useMetaTags";
import { renderRich } from "@/lib/contentRegistry";

const SORTS = [
  { k: "most_needed", l: "Most Needed" },
  { k: "price_low", l: "Price (Low to High)" },
  { k: "price_high", l: "Price (High to Low)" },
  { k: "alpha", l: "Alphabetical" },
];

export default function Catalog() {
  const { getContent } = useSiteContent();

  useMetaTags({
    title: "Gift Catalog — Give a Gift That Changes a Life | DEGCA",
    description:
      "Choose a tangible gift — a Bible, meals, school supplies, or medical care — and give it in someone's honor. Every gift goes directly to the children of DEGCA in Ghana.",
    canonical: typeof window !== "undefined" ? window.location.origin + "/catalog" : undefined,
  });
  const [gifts, setGifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("most_needed");

  useEffect(() => {
    (async () => {
      try {
        const all = await base44.entities.Gift.list("sort_order", 200);
        setGifts(all.filter((g) => g.active !== false));
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const categories = ["all", ...Array.from(new Set(gifts.map((g) => g.category).filter(Boolean)))];

  let filtered = gifts.filter((g) => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || g.title?.toLowerCase().includes(q) || g.description?.toLowerCase().includes(q);
    const matchesCat = category === "all" || g.category === category;
    return matchesQuery && matchesCat;
  });

  filtered = [...filtered].sort((a, b) => {
    if (sort === "price_low") return (a.price || 0) - (b.price || 0);
    if (sort === "price_high") return (b.price || 0) - (a.price || 0);
    if (sort === "alpha") return (a.title || "").localeCompare(b.title || "");
    // most_needed: most_needed badge first, then popular, then sort_order
    const rank = (g) => (g.badge === "most_needed" ? 0 : g.badge === "popular" ? 1 : 2);
    return rank(a) - rank(b) || (a.sort_order || 0) - (b.sort_order || 0);
  });

  return (
    <div className="bg-background">
      <section className="pt-36 pb-14 paper-grain">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 text-center">
          <p className="font-hand text-accent text-2xl mb-2">{getContent("catalog.hero.eyebrow")}</p>
          <h1 className="font-heading text-5xl sm:text-7xl font-400 leading-[1] text-balance">
            {renderRich(getContent("catalog.hero.title"))}
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto mt-6">
            {getContent("catalog.hero.subtitle")}
          </p>
        </div>
      </section>

      {/* controls */}
      <div className="sticky top-20 z-30 bg-background/80 backdrop-blur-xl border-y border-border/60">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search gifts…"
              className="w-full pl-11 pr-4 py-2.5 rounded-full bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent text-sm"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1 p-1 rounded-full bg-secondary w-fit">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-600 transition-all capitalize ${
                    category === c ? "bg-background shadow text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {c === "all" ? "All" : c}
                </button>
              ))}
            </div>
            <div className="relative">
              <SlidersHorizontal className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="pl-10 pr-8 py-2.5 rounded-full bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent text-sm font-600 appearance-none cursor-pointer"
              >
                {SORTS.map((s) => (
                  <option key={s.k} value={s.k}>{s.l}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-[4/5] rounded-[1.75rem] bg-secondary animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 rounded-[1.75rem] bg-secondary/40">
              <p className="font-heading text-2xl mb-2">No gifts match your search.</p>
              <p className="text-muted-foreground">Try a different category or search term.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((g, i) => (
                <GiftCard key={g.id} gift={g} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}