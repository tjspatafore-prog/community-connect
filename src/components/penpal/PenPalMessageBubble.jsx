import React from "react";
import { Clock, Check } from "lucide-react";
import { timeAgo } from "@/lib/inboxLabels";

export default function PenPalMessageBubble({ message, childName }) {
  const mine = message.direction !== "outbound";
  const first = (childName || "your child").split(" ")[0];
  const needsReview = mine && message.review_status === "pending_review";
  const approved = mine && message.review_status === "approved";

  return (
    <div
      className={`rounded-2xl p-4 text-sm ${
        mine
          ? "bg-secondary/50 border border-border ml-0 sm:ml-10"
          : "bg-olive/8 border border-olive/20 mr-0 sm:mr-10"
      }`}
    >
      <div className="flex items-center justify-between mb-1 gap-3">
        <span className="font-600 text-[11px] uppercase tracking-wider text-muted-foreground">
          {mine ? "You" : "DEGCA Team"}
        </span>
        <span className="text-[11px] text-muted-foreground shrink-0">{timeAgo(message.created_date)}</span>
      </div>
      <p className="whitespace-pre-line leading-relaxed text-foreground/90">{message.body}</p>

      {needsReview && (
        <p className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-accent/12 text-accent text-[11px] font-600">
          <Clock className="w-3 h-3" /> With our team for review
        </p>
      )}
      {approved && (
        <p className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-olive/15 text-olive text-[11px] font-600">
          <Check className="w-3 h-3" /> Shared with {first}
        </p>
      )}
    </div>
  );
}