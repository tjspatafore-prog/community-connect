import React, { useState } from "react";
import { Share2, Check } from "lucide-react";

export default function ShareButton({ child, label = "Share their story", className = "" }) {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/children/${child.id}?ref=share`;
  const text = `I sponsor ${child.name} through DEGCA — a child in ${child.location || "Ghana"} dreaming of becoming ${child.dream || "something great"}. You can change a life too:\n${url}`;

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `Sponsor ${child.name}`, text, url });
        return;
      } catch (e) {
        /* user cancelled — fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      alert(`Copy this link to share:\n${url}`);
    }
  };

  return (
    <button
      onClick={share}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-600 transition-all ${
        copied ? "bg-olive/15 text-olive" : "bg-secondary text-foreground hover:bg-accent hover:text-accent-foreground"
      } ${className}`}
    >
      {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
      {copied ? "Link copied!" : label}
    </button>
  );
}