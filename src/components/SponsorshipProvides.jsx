import React from "react";
import { SPONSORSHIP_PROVIDES } from "@/lib/sponsorshipProvides";

export default function SponsorshipProvides({ amount = 39 }) {
  return (
    <div className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-7">
      <p className="font-hand text-accent text-xl mb-1">what your sponsorship provides</p>
      <h3 className="font-heading text-2xl font-600 mb-1">
        ${amount}/mo delivers
      </h3>
      <p className="text-muted-foreground text-sm mb-5">Real, tangible care — every single month.</p>
      <ul className="space-y-3.5">
        {SPONSORSHIP_PROVIDES.map((item) => (
          <li key={item.label} className="flex items-start gap-3.5">
            <span className="grid place-items-center w-9 h-9 rounded-full bg-accent/12 text-accent shrink-0">
              <item.icon className="w-4.5 h-4.5" />
            </span>
            <div>
              <p className="font-600 text-[15px] leading-tight">{item.label}</p>
              <p className="text-muted-foreground text-[13px] leading-snug">{item.desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}