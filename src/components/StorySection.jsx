import React from "react";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function StorySection({ videoImage }) {
  return (
    <section className="relative py-24 sm:py-32 bg-foreground text-background overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-16 items-center">
          <div>
            <p className="font-hand text-accent text-2xl mb-2">the story</p>
            <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight mb-6 text-balance">
              A vision born from <span className="italic">one father's</span> compassion.
            </h2>
            <p className="text-background/75 text-lg leading-relaxed mb-5 max-w-xl">
              David E. Gregory, the spiritual father of CompassionConnect, explains his goal and vision for the organization — dedicated to helping children discover their potential and reach their full promise in life.
            </p>
            <p className="text-background/65 text-[15px] leading-relaxed max-w-xl">
              David's passion for helping others led him to be the father of this organization, and he is committed to making a difference in the lives of children around the world.
            </p>
          </div>

          <div className="relative group cursor-pointer">
            <div className="overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.6)]">
              <div className="aspect-video relative">
                <Image src={videoImage} alt="The story of CompassionConnect" fittingType="fill" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-foreground/30 group-hover:bg-foreground/10 transition-colors" />
              </div>
            </div>
            <button className="absolute inset-0 grid place-items-center" aria-label="Play story video">
              <span className="grid place-items-center w-20 h-20 rounded-full bg-background/95 text-foreground shadow-2xl transition-all duration-300 group-hover:scale-110 group-hover:bg-accent group-hover:text-accent-foreground">
                <Play className="w-7 h-7 fill-current ml-1" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}