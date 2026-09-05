import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, ArrowUpDown, Newspaper, Play } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { useMetaTags } from "@/hooks/useMetaTags";
import { renderRich } from "@/lib/contentRegistry";

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortDesc, setSortDesc] = useState(true);

  useMetaTags({
    title: "DEGCA Blog — Stories of Hope & Child Sponsorship in Ghana",
    description:
      "Read stories of hope, sponsorship, and impact from the David E. Gregory Christian Academy in Ghana. See how your support changes children's lives.",
    canonical: typeof window !== "undefined" ? window.location.origin + "/blog" : undefined,
  });

  useEffect(() => {
    (async () => {
      try {
        const all = await base44.entities.BlogPost.filter({ active: true }, "-posted_date", 200);
        setPosts(all);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const sorted = [...posts].sort((a, b) => {
    const da = new Date(a.posted_date || a.created_date).getTime();
    const db = new Date(b.posted_date || b.created_date).getTime();
    return sortDesc ? db - da : da - db;
  });

  return (
    <div className="bg-background min-h-screen">
      <section className="pt-32 pb-12 sun-leak">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <p className="font-hand text-accent text-2xl mb-1">stories & updates</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-400 leading-tight mb-4">
            The DEGCA <span className="italic">Blog</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            News, stories, and updates from the academy — straight from Ghana to you.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-32">
        <div className="flex items-center justify-end mb-6">
          <button
            onClick={() => setSortDesc((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-sm font-600 hover:bg-secondary/70 transition-colors"
          >
            <ArrowUpDown className="w-4 h-4" />
            {sortDesc ? "Newest first" : "Oldest first"}
          </button>
        </div>

        {loading ? (
          <div className="py-24 grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-24 rounded-[1.5rem] bg-secondary/40">
            <Newspaper className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-heading text-xl mb-2">No blog posts yet.</p>
            <p className="text-muted-foreground text-sm">Check back soon for stories and updates.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sorted.map((p, i) => (
              <Link
                key={p.id}
                to={`/blog/${p.id}`}
                className="group rounded-[1.5rem] bg-card border border-border overflow-hidden hover:shadow-lg transition-all duration-300 animate-fade-up"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
                  {p.image_url ? (
                    <Image src={p.image_url} alt={p.title} fittingType="fill" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="w-full h-full grid place-items-center bg-secondary/50"><Newspaper className="w-10 h-10 text-muted-foreground/40" /></div>
                  )}
                  {p.video_url && (
                    <div className="absolute inset-0 grid place-items-center">
                      <div className="grid place-items-center w-14 h-14 rounded-full bg-background/70 backdrop-blur shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-6 h-6 text-foreground translate-x-0.5" fill="currentColor" />
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  {p.category && <span className="inline-block text-xs font-700 uppercase tracking-wider text-accent mb-2">{p.category}</span>}
                  <h2 className="font-heading text-lg font-600 leading-tight mb-2 group-hover:text-accent transition-colors">{p.title}</h2>
                  <p className="text-muted-foreground text-sm line-clamp-3 mb-3">{p.excerpt || p.body?.slice(0, 140)}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {p.author && <span className="font-600">{p.author}</span>}
                    {p.author && p.posted_date && <span>·</span>}
                    {p.posted_date && <span>{new Date(p.posted_date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}