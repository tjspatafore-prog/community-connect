import React from "react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { renderRich } from "@/lib/contentRegistry";

export default function WhereMoneyGoes() {
  const { getContent } = useSiteContent();
  const slices = [
    { label: getContent("about.transparency.p1_label"), value: Number(getContent("about.transparency.p1_value")) || 0, color: "bg-accent" },
    { label: getContent("about.transparency.p2_label"), value: Number(getContent("about.transparency.p2_value")) || 0, color: "bg-olive" },
    { label: getContent("about.transparency.p3_label"), value: Number(getContent("about.transparency.p3_value")) || 0, color: "bg-foreground/40" },
  ];
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;

  return (
    <section className="py-20 sm:py-28">
      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-10">
          <p className="font-hand text-accent text-2xl mb-2">{getContent("about.transparency.eyebrow")}</p>
          <h2 className="font-heading text-4xl sm:text-5xl font-400 text-balance">
            {renderRich(getContent("about.transparency.title"))}
          </h2>
          <p className="text-muted-foreground text-lg mt-4 max-w-xl mx-auto">{getContent("about.transparency.body")}</p>
        </div>
        <div className="rounded-[1.75rem] bg-card border border-border p-8 sm:p-10 shadow-[0_20px_50px_-25px_rgba(61,31,10,0.25)]">
          <div className="flex h-10 rounded-full overflow-hidden mb-6">
            {slices.map((s) => (
              <div
                key={s.label}
                className={s.color}
                style={{ width: `${(s.value / total) * 100}%` }}
                title={`${s.label}: ${s.value}%`}
              />
            ))}
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {slices.map((s) => (
              <div key={s.label} className="flex items-center gap-3">
                <span className={`w-3.5 h-3.5 rounded-full ${s.color} shrink-0`} />
                <div>
                  <div className="font-heading text-2xl font-700">{s.value}%</div>
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}