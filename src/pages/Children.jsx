import React, { useEffect, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ChildCard from "@/components/ChildCard";
import { useSiteContent } from "@/hooks/useSiteContent";
import { useMetaTags } from "@/hooks/useMetaTags";
import { renderRich } from "@/lib/contentRegistry";

export default function Children() {
  const { getContent } = useSiteContent();

  useMetaTags({
    title: "Sponsor a Child in Ghana — Gallery of Hope | DEGCA",
    description:
      "Meet children waiting for a sponsor at the David E. Gregory Christian Academy in Ghana. Your $39/month sponsorship provides meals, education, healthcare, and hope.",
    canonical: typeof window !== "undefined" ? window.location.origin + "/children" : undefined,
  });
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("available"); // all | available | sponsored
  const [gender, setGender] = useState("all");
  const [dream, setDream] = useState("all");
  const [sort, setSort] = useState("waiting");

  useEffect(() => {
    (async () => {
      try {
        const all = await base44.entities.Child.list("-created_date", 200);
        setChildren(all);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const dreams = ["all", ...Array.from(new Set(children.map((c) => c.dream).filter(Boolean)))];
  const daysWaiting = (c) =>
    c.created_date ? Math.max(0, Math.floor((Date.now() - new Date(c.created_date).getTime()) / 86400000)) : 0;

  let filtered = children.filter((c) => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || c.name?.toLowerCase().includes(q) || c.dream?.toLowerCase().includes(q) || c.location?.toLowerCase().includes(q);
    const matchesFilter =
      filter === "all" ? true : filter === "available" ? !c.is_sponsored : c.is_sponsored;
    const matchesGender = gender === "all" || c.gender === gender;
    const matchesDream = dream === "all" || c.dream === dream;
    return matchesQuery && matchesFilter && matchesGender && matchesDream;
  });

  filtered = [...filtered].sort((a, b) => {
    if (sort === "waiting") return daysWaiting(b) - daysWaiting(a);
    if (sort === "newest") return new Date(b.created_date) - new Date(a.created_date);
    if (sort === "youngest") return (a.age || 0) - (b.age || 0);
    if (sort === "oldest") return (b.age || 0) - (a.age || 0);
    if (sort === "name") return (a.name || "").localeCompare(b.name || "");
    return 0;
  });

  return (
    <div className="bg-background">
      {/* header */}
      <section className="pt-36 pb-16 paper-grain">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 text-center">
          <p className="font-hand text-accent text-2xl mb-2">{getContent("children.hero.eyebrow")}</p>
          <h1 className="font-heading text-5xl sm:text-7xl font-400 leading-[1] text-balance">
            {renderRich(getContent("children.hero.title"))}
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto mt-6">
            {getContent("children.hero.subtitle")}
          </p>
        </div>
      </section>

      {/* controls */}
      <div className="sticky top-20 z-30 bg-background/80 backdrop-blur-xl border-y border-border/60">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or dream…"
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent text-sm"
              />
            </div>
            <div className="flex items-center gap-1 p-1 rounded-full bg-secondary w-fit">
              {[
                { k: "all", l: "All" },
                { k: "available", l: "Waiting" },
                { k: "sponsored", l: "Sponsored" },
              ].map((f) => (
                <button
                  key={f.k}
                  onClick={() => setFilter(f.k)}
                  className={`px-4 py-1.5 rounded-full text-sm font-600 transition-all ${
                    filter === f.k ? "bg-background shadow text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {f.l}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="px-4 py-2 rounded-full bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent text-sm font-600 cursor-pointer"
            >
              <option value="all">All genders</option>
              <option value="Female">Girls</option>
              <option value="Male">Boys</option>
            </select>
            <select
              value={dream}
              onChange={(e) => setDream(e.target.value)}
              className="px-4 py-2 rounded-full bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent text-sm font-600 cursor-pointer capitalize"
            >
              {dreams.map((d) => (
                <option key={d} value={d}>{d === "all" ? "All dreams" : d}</option>
              ))}
            </select>
            <div className="relative">
              <SlidersHorizontal className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="pl-10 pr-8 py-2 rounded-full bg-secondary border border-border focus:outline-none focus:ring-2 focus:ring-accent text-sm font-600 cursor-pointer appearance-none"
              >
                <option value="waiting">Waiting longest</option>
                <option value="newest">Newest</option>
                <option value="youngest">Youngest</option>
                <option value="oldest">Oldest</option>
                <option value="name">Name (A–Z)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* grid */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-[3/4] rounded-[1.75rem] bg-secondary animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 rounded-[1.75rem] bg-secondary/40">
              <p className="font-heading text-2xl mb-2">No children match your search.</p>
              <p className="text-muted-foreground">Try a different name or filter.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filtered.map((c, i) => (
                <ChildCard key={c.id} child={c} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}