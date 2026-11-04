import React, { useState } from "react";
import { ChevronDown, HeartHandshake } from "lucide-react";

const SHARE = [
  "Encouragement, prayers and verses",
  "Your everyday life, family and work",
  "Questions about school, friends and dreams",
  "Photos of your town or surroundings, if you like",
];

const KEEP = [
  "Your address, phone number or social handles",
  "Money or gifts sent directly",
  "Plans to visit or meet outside DEGCA",
  "Anything that would identify where a child lives",
];

export default function PenPalGuidelines() {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl bg-secondary/40 border border-border">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 p-4 text-left"
      >
        <span className="text-xs font-700 uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <HeartHandshake className="w-3.5 h-3.5" /> PenPal guide
        </span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3 animate-fade-in">
          <div>
            <p className="text-[11px] font-700 text-olive mb-1">Lovely to share</p>
            <ul className="space-y-1">
              {SHARE.map((item) => (
                <li key={item} className="text-xs text-muted-foreground leading-relaxed">· {item}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-700 text-accent mb-1">Please keep private</p>
            <ul className="space-y-1">
              {KEEP.map((item) => (
                <li key={item} className="text-xs text-muted-foreground leading-relaxed">· {item}</li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed pt-1 border-t border-border">
            Every note is read by our team in Ghana before it is shared with a child, and translated when needed. If a child shares something that worries us, our staff follow up in person. Replies usually take a couple of weeks.
          </p>
        </div>
      )}
    </div>
  );
}