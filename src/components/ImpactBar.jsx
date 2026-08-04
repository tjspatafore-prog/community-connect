import React from "react";
import { Link } from "react-router-dom";

export default function ImpactBar({ raised = 0, sponsors = 0, childrenSupported = 0 }) {
  return (
    <div className="sticky bottom-4 z-40 mx-auto max-w-3xl px-4">
      <div className="glass-card rounded-full shadow-[0_18px_50px_-20px_rgba(61,31,10,0.5)] px-5 py-3 flex items-center justify-between gap-4">
        <Link to="/about#impact" className="flex items-center gap-3 group">
          <span className="flex flex-col leading-none">
            <span className="font-heading text-lg font-700 group-hover:text-accent transition-colors">
              {new Intl.NumberFormat("en-US").format(Math.round(raised))}
            </span>
            <span className="text-[11px] text-muted-foreground uppercase tracking-wide">raised</span>
          </span>
          <span className="w-px h-8 bg-border" />
          <span className="flex flex-col leading-none">
            <span className="font-heading text-lg font-700 group-hover:text-accent transition-colors">{sponsors}</span>
            <span className="text-[11px] text-muted-foreground uppercase tracking-wide">sponsors</span>
          </span>
          <span className="w-px h-8 bg-border hidden sm:block" />
          <span className="hidden sm:flex flex-col leading-none">
            <span className="font-heading text-lg font-700 group-hover:text-accent transition-colors">{childrenSupported}</span>
            <span className="text-[11px] text-muted-foreground uppercase tracking-wide">children</span>
          </span>
        </Link>
        <Link to="/donate" className="btn-warm !py-2.5 !px-5 !text-sm">
          Give Now
        </Link>
      </div>
    </div>
  );
}