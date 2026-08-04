import React from "react";
import { Stethoscope, BookOpen, Apple, Home, Droplets, Heart } from "lucide-react";
import { Image } from "@/components/ui/image";

const supports = [
  { icon: Stethoscope, text: "Medical checkups, keeping children healthy and in school." },
  { icon: BookOpen, text: "Books, supplies, and qualified teachers." },
  { icon: Apple, text: "A nourishing meal every school day." },
  { icon: Droplets, text: "Clean water and basic sanitation." },
  { icon: Home, text: "Safe, stable classroom facilities." },
  { icon: Heart, text: "Spiritual formation and mentorship." },
];

export default function SupportDifference({ image }) {
  return (
    <section id="impact" className="relative py-24 sm:py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="relative order-2 lg:order-1">
            <div className="overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-30px_rgba(61,31,10,0.5)]">
              <div className="aspect-[5/4]">
                <Image src={image} alt="Children supported by CompassionConnect" fittingType="fill" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="absolute -top-4 -left-4 sm:-left-6 grid place-items-center w-24 h-24 rounded-full bg-olive text-olive-foreground text-center shadow-lg -rotate-6">
              <div>
                <div className="font-heading text-3xl font-700 leading-none">100%</div>
                <div className="text-[10px] uppercase tracking-wider mt-1">to the kids</div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <p className="font-hand text-accent text-2xl mb-2">your support</p>
            <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight mb-6 text-balance">
              Your gift becomes <span className="italic">tangible hope</span>.
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8 max-w-xl">
              These children are living in poverty. Your support helps provide hope for a better future — here's exactly what your generosity makes possible:
            </p>
            <ul className="space-y-4">
              {supports.map((s, i) => {
                const Icon = s.icon;
                return (
                  <li key={i} className="flex items-start gap-4 animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
                    <span className="grid place-items-center w-11 h-11 rounded-2xl bg-accent/12 text-accent shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-[15.5px] leading-relaxed pt-2 text-foreground/85">{s.text}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}