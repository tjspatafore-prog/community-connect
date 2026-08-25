import React from "react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { renderRich } from "@/lib/contentRegistry";

export default function Testimonial() {
  const { getContent } = useSiteContent();

  return (
    <section className="relative py-24 sm:py-32 bg-secondary/40 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-16 items-center">
          <div className="relative">
            <div className="overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-30px_rgba(61,31,10,0.5)] -rotate-1 transition-transform duration-500 hover:rotate-0">
              <div className="aspect-[4/3] bg-foreground/10">
                <video
                  src={getContent("home.testimonial.video")}
                  poster={getContent("home.testimonial.poster")}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="absolute -bottom-5 -right-3 sm:-right-6 font-hand text-6xl text-accent/80 select-none rotate-3">
              love
            </div>
          </div>

          <div>
            <span className="inline-block font-hand text-accent text-2xl mb-3">{getContent("home.testimonial.eyebrow")}</span>
            <blockquote className="font-heading text-2xl sm:text-[2rem] font-400 leading-snug text-foreground/90 italic">
              "{getContent("home.testimonial.quote")}"
            </blockquote>
            <div className="mt-7 pl-5 border-l-2 border-accent">
              <p className="font-heading text-xl font-600">{getContent("home.testimonial.name")}</p>
              <p className="text-muted-foreground text-sm mt-0.5">{getContent("home.testimonial.role")}</p>
            </div>
            <p className="text-muted-foreground text-[15px] leading-relaxed mt-7 max-w-xl">
              {getContent("home.testimonial.body")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}