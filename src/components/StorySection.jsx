import React, { useState } from "react";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useSiteContent } from "@/hooks/useSiteContent";
import { renderRich } from "@/lib/contentRegistry";

export default function StorySection() {
  const { getContent } = useSiteContent();
  const [playing, setPlaying] = useState(false);
  const videoId = getContent("home.story.video");

  return (
    <section className="relative py-24 sm:py-32 bg-foreground text-background overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-16 items-center">
          <div>
            <p className="font-hand text-accent text-2xl mb-2">{getContent("home.story.eyebrow")}</p>
            <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight mb-6 text-balance">
              {renderRich(getContent("home.story.title"))}
            </h2>
            <p className="text-background/75 text-lg leading-relaxed mb-5 max-w-xl">
              {getContent("home.story.body1")}
            </p>
            <p className="text-background/65 text-[15px] leading-relaxed max-w-xl">
              {getContent("home.story.body2")}
            </p>
          </div>

          <div className="relative group">
            <div className="overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.6)] aspect-video relative bg-foreground/20">
              {playing ? (
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                  title="DEGCA founder story"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button
                  onClick={() => setPlaying(true)}
                  className="block w-full h-full relative cursor-pointer"
                  aria-label="Play founder story"
                >
                  <Image
                    src={getContent("home.story.poster")}
                    alt="David E. Gregory, founder of DEGCA"
                    fittingType="fill"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-0 bg-foreground/25 group-hover:bg-foreground/10 transition-colors duration-500" />
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid place-items-center w-20 h-20 rounded-full bg-background/95 text-foreground shadow-2xl transition-all duration-300 group-hover:scale-110 group-hover:bg-accent group-hover:text-accent-foreground">
                      <Play className="w-7 h-7 fill-current ml-1" />
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}