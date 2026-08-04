import React from "react";
import { Heart, BookOpen, Apple, Stethoscope, Crown, Sparkles } from "lucide-react";

const values = [
  { icon: Heart, title: "Love", desc: "Uncompromising and unadulterated." },
  { icon: BookOpen, title: "Education", desc: "Broad and inclusive, empowering self-growth." },
  { icon: Apple, title: "Nutrition", desc: "Building blocks for the body, mind, and soul." },
  { icon: Stethoscope, title: "Health", desc: "Care that is proactive and preventative." },
  { icon: Crown, title: "Kingdom", desc: "Where our purpose & passion starts and ends." },
  { icon: Sparkles, title: "Dreams", desc: "Whether doctor or servant, we help manifest them." },
];

export default function Values() {
  return (
    <section className="relative py-24 sm:py-32 paper-grain">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-16">
          <p className="font-hand text-accent text-2xl mb-2">what we cultivate</p>
          <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
            Six roots that anchor <span className="italic">every life</span> we touch.
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {values.map((v, i) => {
            const Icon = v.icon;
            return (
              <div
                key={v.title}
                className="group p-8 rounded-[1.75rem] bg-card border border-border/60 hover:border-accent/40 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(230,126,34,0.3)] animate-fade-up"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="grid place-items-center w-14 h-14 rounded-2xl bg-accent/12 text-accent mb-5 transition-all duration-500 group-hover:bg-accent group-hover:text-accent-foreground">
                  <Icon className="w-6.5 h-6.5" />
                </div>
                <h3 className="font-heading text-2xl font-600 mb-2">{v.title}</h3>
                <p className="text-muted-foreground text-[15px] leading-relaxed">{v.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}