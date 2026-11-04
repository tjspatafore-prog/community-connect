import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";
import { MessageSquare } from "lucide-react";

export default function PenPalChildCard({ child, hasConversation, active, onSelect }) {
  return (
    <button
      onClick={onSelect}
      className={`text-left rounded-2xl border p-4 transition-all w-full ${
        active ? "bg-accent/8 border-accent/40" : "bg-card border-border hover:border-accent/30"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 bg-secondary">
          {child.photo_url ? (
            <Image src={child.photo_url} alt={child.name} fittingType="fill" className="w-full h-full object-cover" />
          ) : null}
        </div>
        <div className="min-w-0">
          <p className="font-600 text-sm truncate">{child.name}</p>
          <p className="text-xs text-muted-foreground truncate">{child.age} yrs · {child.location}</p>
          <p className="text-[11px] text-accent inline-flex items-center gap-1 mt-1">
            <MessageSquare className="w-3 h-3" /> {hasConversation ? "Conversation started" : "Say hello"}
          </p>
        </div>
      </div>
    </button>
  );
}

export function PenPalEmpty() {
  return (
    <div className="text-center py-20 rounded-[1.75rem] bg-secondary/40 px-6">
      <MessageSquare className="w-10 h-10 text-accent/50 mx-auto mb-4" />
      <p className="font-heading text-2xl mb-2">No PenPal match yet.</p>
      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
        Sponsoring a child starts a PenPal conversation automatically. To be matched with a child another way, write to our team and we'll arrange it.
      </p>
      <Link to="/contact" className="btn-warm">Ask to be matched</Link>
    </div>
  );
}