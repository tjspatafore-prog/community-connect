import React from "react";

export default function Testimonial({ videoUrl, posterImage }) {
  return (
    <section className="relative py-24 sm:py-32 bg-secondary/40 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-16 items-center">
          <div className="relative">
            <div className="overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-30px_rgba(61,31,10,0.5)] -rotate-1 transition-transform duration-500 hover:rotate-0">
              <div className="aspect-[4/3] bg-foreground/10">
                <video
                  src={videoUrl}
                  poster={posterImage}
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
            <span className="inline-block font-hand text-accent text-2xl mb-3">a word from a partner</span>
            <blockquote className="font-heading text-2xl sm:text-[2rem] font-400 leading-snug text-foreground/90 italic">
              "They are not only giving kids important skills in reading, writing, and math — they are also teaching kids about Jesus. In spite of everything, these beautiful students show up each day with a smile."
            </blockquote>
            <div className="mt-7 pl-5 border-l-2 border-accent">
              <p className="font-heading text-xl font-600">Mrs. Jill Spatafor</p>
              <p className="text-muted-foreground text-sm mt-0.5">Educator · 30 years · U.S. Partner</p>
            </div>
            <p className="text-muted-foreground text-[15px] leading-relaxed mt-7 max-w-xl">
              The kids eat a meal each school day, but still lack running water, electricity, and air conditioning. Please partner with us — and celebrate that you have a part in spreading the name of Jesus to many precious children and families in Ghana.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}