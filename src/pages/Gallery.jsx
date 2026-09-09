import React, { useEffect, useState, useRef, useCallback } from "react";
import { Loader2, ChevronLeft, ChevronRight, Images, Film, X, Play } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { useMetaTags } from "@/hooks/useMetaTags";

export default function Gallery() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState("All");
  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(null);
  const scrollerRef = useRef(null);

  useMetaTags({
    title: "Photo & Video Gallery — DEGCA Children in Ghana",
    description:
      "Browse photos and videos of the children, classrooms, and daily life at the David E. Gregory Christian Academy in Ghana — made possible by sponsors and donors like you.",
    canonical: typeof window !== "undefined" ? window.location.origin + "/gallery" : undefined,
  });

  useEffect(() => {
    (async () => {
      try {
        const [all, cats] = await Promise.all([
          base44.entities.GalleryImage.filter({ active: true }, "sort_order", 300),
          base44.entities.GalleryCategory.list("sort_order", 100),
        ]);
        setItems(all);
        setCategories(cats);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  // Auto-advance carousel
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % items.length), 5000);
    return () => clearInterval(t);
  }, [items.length]);

  const next = useCallback(() => setIdx((i) => (i + 1) % Math.max(items.length, 1)), [items.length]);
  const prev = useCallback(() => setIdx((i) => (i - 1 + items.length) % Math.max(items.length, 1)), [items.length]);

  const filtered = activeCat === "All" ? items : items.filter((it) => (it.categories || []).includes(activeCat));

  const scrollBy = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: "smooth" });
  };

  const renderMedia = (it, className = "w-full h-full object-cover") => {
    if (!it.image_url) return null;
    if (it.media_type === "video") {
      return <video src={it.image_url} className={className} muted playsInline controls={lightbox === it.id} />;
    }
    return <Image src={it.image_url} alt="" fittingType="fill" className={className} />;
  };

  return (
    <div className="bg-background min-h-screen">
      <section className="pt-32 pb-10 sun-leak">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <p className="font-hand text-accent text-2xl mb-1">moments at DEGCA</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-400 leading-tight mb-4">
            Photo & Video <span className="italic">Gallery</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            A window into life at the academy — the children, the classrooms, the joy.
          </p>
        </div>
      </section>

      {loading ? (
        <div className="py-24 grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-24 rounded-[1.5rem] bg-secondary/40 max-w-2xl mx-auto mx-5 sm:mx-auto">
          <Images className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No photos yet.</p>
          <p className="text-muted-foreground text-sm">Check back soon for glimpses of life at DEGCA.</p>
        </div>
      ) : (
        <>
          {/* Hero carousel */}
          {items.length > 0 && (
            <section className="max-w-6xl mx-auto px-5 sm:px-8 mb-14">
              <div className="relative rounded-[1.75rem] overflow-hidden bg-secondary shadow-[0_30px_70px_-30px_rgba(61,31,10,0.45)]">
                <div className="aspect-[16/10] sm:aspect-[16/8]">
                  <div
                    className="flex h-full transition-transform duration-700 ease-out"
                    style={{ transform: `translateX(-${idx * 100}%)` }}
                  >
                    {items.map((it) => (
                      <div key={it.id} className="relative h-full w-full shrink-0">
                        {renderMedia(it)}
                        <button
                          onClick={() => setLightbox(it.id)}
                          className="absolute inset-0 w-full h-full"
                          aria-label="View full size"
                        />
                        {it.media_type === "video" && (
                          <div className="absolute inset-0 grid place-items-center pointer-events-none">
                            <div className="grid place-items-center w-16 h-16 rounded-full bg-background/70 backdrop-blur shadow-lg">
                              <Play className="w-7 h-7 text-foreground translate-x-0.5" fill="currentColor" />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {items.length > 1 && (
                  <>
                    <button onClick={prev} className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 grid place-items-center w-11 h-11 rounded-full bg-background/80 backdrop-blur border border-border hover:bg-accent hover:text-accent-foreground transition-colors shadow-lg" aria-label="Previous">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button onClick={next} className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 grid place-items-center w-11 h-11 rounded-full bg-background/80 backdrop-blur border border-border hover:bg-accent hover:text-accent-foreground transition-colors shadow-lg" aria-label="Next">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {items.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setIdx(i)}
                          className={`h-2 rounded-full transition-all ${i === idx ? "w-7 bg-accent" : "w-2 bg-background/60"}`}
                          aria-label={`Go to slide ${i + 1}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </section>
          )}

          {/* Category filters */}
          {categories.length > 0 && (
            <section className="max-w-7xl mx-auto px-5 sm:px-8 mb-8">
              <div className="flex flex-wrap justify-center gap-2">
                {["All", ...categories.map((c) => c.name)].map((c) => (
                  <button
                    key={c}
                    onClick={() => setActiveCat(c)}
                    className={`px-5 py-2.5 rounded-full text-sm font-600 transition-all ${
                      activeCat === c ? "bg-accent text-accent-foreground shadow-md" : "bg-secondary text-foreground hover:bg-secondary/70 border border-border"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Grid */}
          <section className="pb-32">
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              {filtered.length === 0 ? (
                <p className="text-center text-muted-foreground py-16">No photos in this category yet.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {filtered.map((it, i) => (
                    <button
                      key={it.id}
                      onClick={() => setLightbox(it.id)}
                      className="group relative rounded-2xl overflow-hidden bg-secondary border border-border animate-fade-up"
                      style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
                    >
                      <div className="aspect-square">
                        {renderMedia(it)}
                      </div>
                      {it.media_type === "video" && (
                        <div className="absolute top-2 right-2 grid place-items-center w-8 h-8 rounded-full bg-background/80 backdrop-blur">
                          <Film className="w-4 h-4 text-foreground" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/15 transition-colors" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* Lightbox */}
      {lightbox && (() => {
        const item = items.find((it) => it.id === lightbox);
        if (!item) return null;
        const i = items.findIndex((it) => it.id === lightbox);
        return (
          <div
            className="fixed inset-0 z-50 bg-foreground/90 backdrop-blur-sm grid place-items-center p-4 sm:p-8 animate-fade-in"
            onClick={() => setLightbox(null)}
          >
            <button className="absolute top-5 right-5 grid place-items-center w-11 h-11 rounded-full bg-background/20 text-background hover:bg-background/30 transition-colors" onClick={() => setLightbox(null)}>
              <X className="w-6 h-6" />
            </button>
            {items.length > 1 && (
              <>
                <button
                  className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 grid place-items-center w-12 h-12 rounded-full bg-background/20 text-background hover:bg-background/30 transition-colors"
                  onClick={(e) => { e.stopPropagation(); setLightbox(items[(i - 1 + items.length) % items.length].id); }}
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 grid place-items-center w-12 h-12 rounded-full bg-background/20 text-background hover:bg-background/30 transition-colors"
                  onClick={(e) => { e.stopPropagation(); setLightbox(items[(i + 1) % items.length].id); }}
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
            <div className="max-w-5xl w-full max-h-[85vh] rounded-[1.5rem] overflow-hidden" onClick={(e) => e.stopPropagation()}>
              {item.media_type === "video" ? (
                <video src={item.image_url} className="w-full h-full max-h-[85vh] object-contain" controls autoPlay />
              ) : (
                <img src={item.image_url} alt="" className="w-full h-full max-h-[85vh] object-contain" />
              )}
            </div>
            {item.categories && item.categories.length > 0 && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                {item.categories.map((c) => (
                  <span key={c} className="px-3 py-1.5 rounded-full bg-background/20 text-background text-xs font-600">{c}</span>
                ))}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}