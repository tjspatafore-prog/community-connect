import React from "react";
import { Cake, Sparkles } from "lucide-react";
import { milestoneFor } from "@/lib/penpalPrompts";

export default function MilestoneNudge({ child, onUseStarter }) {
  if (!child) return null;
  const milestone = milestoneFor(child);

  return (
    <div className="mx-5 mt-4 rounded-2xl bg-accent/8 border border-accent/25 p-4">
      <p className="text-[11px] font-700 uppercase tracking-wider text-accent mb-1.5 flex items-center gap-1.5">
        {milestone.isBirthday ? <Cake className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />} A good moment to write
      </p>
      <p className="text-sm text-foreground/85 leading-relaxed">{milestone.note}</p>
      <button
        type="button"
        onClick={() => onUseStarter(milestone.starter)}
        className="mt-2 text-xs font-600 text-accent underline-offset-2 hover:underline"
      >
        Start a note with this
      </button>
    </div>
  );
}