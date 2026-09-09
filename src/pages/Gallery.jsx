import React, { useEffect, useState, useRef } from "react";
import { Loader2, ChevronLeft, ChevronRight, Images } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { useMetaTags } from "@/hooks/useMetaTags";
import { renderRich } from "@/lib/contentRegistry";

export default function Gallery() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollerRef = useRef(null);

  useMetaTags({
    title: "Photo Gallery — DEGCA Children in Ghana",
    description:
      "See photos of the children, classrooms, and daily life at the David E. Gregory Christian Academy in Ghana — made possible by sponsors and donors like you.",
    canonical: typeof window !== "undefined" ? window.location.origin + "/gallery" : undefined,
  });

  useEffect(() => {
    (async () => {
      try {
        const all = await base44.entities.GalleryImage.filter({ active: true }, "sort_order", 200);
        setImages(all);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const scrollBy = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: "smooth" });
  };

  return (
    <div className="bg-background min-h-screen">
      <section className="pt-32 pb-12 sun-leak">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <p className="font-hand text-accent text-2xl mb-1">moments at DEGCA</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-400 leading-tight mb-4">
            Photo <span className="italic">Gallery</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            A window into life at the academy — the children, the classrooms, the joy.
          </p>
        </div>
      </section>

      <section className="pb-32">
        {loading ? (
          <div className="py-24 grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>
        ) : images.length === 0 ? (
          <div className="text-center py-24 rounded-[1.5rem] bg-secondary/40 max-w-2xl mx-auto mx-5 sm:mx-auto">
            <Images className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-heading text-xl mb-2">No photos yet.</p>
            <p className="text-muted-foreground text-sm">Check back soon for glimpses of life at DEGCA.</p>
          </div>
        ) : (
          <>
            {/* Scroll controls */}
            <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-end gap-2 mb-4">
              <button onClick={() => scrollBy(-1)} className="grid place-items-center w-11 h-11 rounded-full bg-secondary border border-border hover:bg-accent hover:text-accent-foreground transition-colors" aria-label="Scroll left">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={() => scrollBy(1)} className="grid place-items-center w-11 h-11 rounded-full bg-secondary border border-border hover:bg-accent hover:text-accent-foreground transition-colors" aria-label="Scroll right">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Horizontal scroller */}
            <div
              ref={scrollerRef}
              className="flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory px-5 sm:px-8 pb-6 scroll-smooth"
            >
              {images.map((img, i) => (
                <figure
                  key={img.id}
                  className="snap-center shrink-0 w-[85vw] sm:w-[420px] rounded-[1.5rem] bg-card border border-border overflow-hidden animate-fade-up"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  {img.caption_position === "above" && img.caption && (
                    <figcaption className="px-5 pt-5 pb-3 text-foreground/80 text-sm leading-relaxed">
                      {renderRich(img.caption)}
                    </figcaption>
                  )}
                  <div className="aspect-[4/3] overflow-hidden bg-secondary">
                    {img.image_url ? (
                      img.media_type === "video" ? (
                        <video src={img.image_url} className="w-full h-full object-cover" controls muted playsInline />
                      ) : (
                        <Image src={img.image_url} alt={img.caption} fittingType="fill" className="w-full h-full object-cover" />
                      )
                    ) : null}
                  </div>
                  {img.caption_position !== "above" && img.caption && (
                    <figcaption className="px-5 py-4 text-foreground/80 text-sm leading-relaxed">
                      {renderRich(img.caption)}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}