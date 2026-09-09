import React, { useEffect, useState, useRef } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

export default function StoryCarousel() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);
  const trackRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const all = await base44.entities.Story.list("sort_order", 50);
        setStories(all.filter((s) => s.active !== false));
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!trackRef.current || stories.length === 0) return;
    const container = trackRef.current;
    const card = container.children[active];
    if (card) {
      // Only scroll horizontally within the carousel — never scroll the page
      const target = card.offsetLeft + card.offsetWidth / 2 - container.offsetWidth / 2;
      container.scrollTo({ left: target, behavior: "smooth" });
    }
  }, [active, stories.length]);

  if (loading || stories.length === 0) return null;

  const go = (dir) => {
    setActive((a) => (a + dir + stories.length) % stories.length);
  };

  return (
    <section className="py-24 sm:py-32 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="font-hand text-accent text-2xl mb-2">love in action</p>
          <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
            Lives being <span className="italic">transformed</span>.
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed mt-5">
            Real stories from the children and graduates of DEGCA — proof that love, given consistently, changes everything.
          </p>
        </div>

        <div className="relative">
          {/* arrows */}
          {stories.length > 1 && (
            <>
              <button
                onClick={() => go(-1)}
                className="hidden sm:grid place-items-center w-12 h-12 rounded-full bg-card border border-border shadow-md hover:bg-accent hover:text-accent-foreground transition-colors absolute -left-6 top-1/2 -translate-y-1/2 z-10"
                aria-label="Previous story"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => go(1)}
                className="hidden sm:grid place-items-center w-12 h-12 rounded-full bg-card border border-border shadow-md hover:bg-accent hover:text-accent-foreground transition-colors absolute -right-6 top-1/2 -translate-y-1/2 z-10"
                aria-label="Next story"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div
            ref={trackRef}
            className="flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth pb-2"
          >
            {stories.map((s, i) => (
              <article
                key={s.id}
                className={`snap-center shrink-0 w-[88%] sm:w-[420px] rounded-[1.75rem] bg-card border border-border overflow-hidden shadow-[0_20px_50px_-25px_rgba(61,31,10,0.35)] transition-all duration-500 ${
                  i === active ? "ring-2 ring-accent" : "opacity-80"
                }`}
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <Image src={s.photo_url} alt={s.name} fittingType="fill" className="w-full h-full object-cover" />
                </div>
                <div className="p-7">
                  {s.category && (
                    <span className="inline-block px-3 py-1 rounded-full bg-accent/12 text-accent text-xs font-600 mb-3">
                      {s.category}
                    </span>
                  )}
                  <Quote className="w-7 h-7 text-accent/40 mb-3" />
                  <p className="font-heading text-lg italic leading-relaxed text-foreground/90 mb-4">
                    "{s.quote}"
                  </p>
                  {s.full_story && (
                    <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3 mb-4">{s.full_story}</p>
                  )}
                  <p className="font-600 text-foreground">— {s.name}</p>
                </div>
              </article>
            ))}
          </div>

          {/* dots */}
          {stories.length > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {stories.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`h-2 rounded-full transition-all ${i === active ? "w-8 bg-accent" : "w-2 bg-foreground/20"}`}
                  aria-label={`Story ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}