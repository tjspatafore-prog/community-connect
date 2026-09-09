import React, { useEffect, useState } from "react";
import { GraduationCap, Quote } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

export default function AlumniStories() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const all = await base44.entities.Story.list("-created_date", 50);
        setStories(all.filter((s) => s.active !== false && s.is_alumni));
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  if (loading || stories.length === 0) return null;

  return (
    <section className="py-24 sm:py-32 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/12 text-accent text-sm font-600 mb-4">
            <GraduationCap className="w-4 h-4" /> Alumni Success Stories
          </span>
          <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
            Where are they <em className="text-accent not-italic font-500">now</em>?
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed mt-5">
            Sponsorship doesn't end at graduation. These are the graduates of DEGCA who are now changing their communities.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {stories.map((s) => (
            <article
              key={s.id}
              className="rounded-[1.75rem] bg-card border border-border overflow-hidden shadow-[0_20px_50px_-25px_rgba(61,31,10,0.35)] hover:shadow-[0_25px_60px_-20px_rgba(230,126,34,0.3)] transition-all duration-300 hover:-translate-y-1"
            >
              <div className="aspect-[16/10] overflow-hidden relative">
                <Image src={s.photo_url} alt={s.name} fittingType="fill" className="w-full h-full object-cover" />
                {s.graduation_year && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-foreground/80 text-background text-xs font-700 backdrop-blur-sm">
                    <GraduationCap className="w-3.5 h-3.5" /> Class of {s.graduation_year}
                  </span>
                )}
              </div>
              <div className="p-6 sm:p-7">
                {s.category && (
                  <span className="inline-block px-3 py-1 rounded-full bg-olive/12 text-olive text-xs font-600 mb-3">
                    {s.category}
                  </span>
                )}
                <Quote className="w-6 h-6 text-accent/40 mb-2" />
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
      </div>
    </section>
  );
}