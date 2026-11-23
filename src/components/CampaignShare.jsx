import React, { useState } from "react";
import { Share2, Copy, Check, Mail, MessageCircle } from "lucide-react";

function FacebookIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.9h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
    </svg>
  );
}

function XIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.53 3H20.5l-6.49 7.42L21.64 21h-5.97l-4.68-6.12L5.6 21H2.63l6.94-7.93L2.36 3h6.12l4.23 5.6L17.53 3Zm-1.05 16.2h1.65L7.6 4.7H5.83l10.65 14.5Z" />
    </svg>
  );
}

function WhatsAppIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.74.46 3.44 1.32 4.94L2 22l5.35-1.4a9.9 9.9 0 0 0 4.69 1.19h.01c5.43 0 9.84-4.4 9.84-9.84S17.47 2 12.04 2Zm0 17.94h-.01a8.2 8.2 0 0 1-4.17-1.14l-.3-.18-3.1.81.83-3.02-.19-.31a8.1 8.1 0 0 1-1.25-4.26c0-4.5 3.67-8.17 8.19-8.17 2.19 0 4.24.85 5.79 2.4a8.12 8.12 0 0 1 2.39 5.78c0 4.51-3.67 8.09-8.18 8.09Zm4.49-6.06c-.25-.12-1.45-.71-1.67-.79-.22-.08-.39-.12-.55.13-.16.24-.63.79-.77.95-.14.16-.28.18-.53.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.28.37-.42.12-.14.16-.24.25-.41.08-.16.04-.31-.02-.43-.06-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.22.24-.85.83-.85 2.02 0 1.19.87 2.34.99 2.5.12.16 1.71 2.61 4.15 3.66.58.25 1.03.4 1.39.51.58.19 1.11.16 1.53.1.46-.07 1.45-.59 1.66-1.17.2-.58.2-1.07.14-1.17-.06-.11-.22-.17-.47-.29Z" />
    </svg>
  );
}

export default function CampaignShare({ campaign, className = "" }) {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/campaigns/${campaign.id}?ref=share`;
  const text = `Help us bless our teachers and students at DEGCA this Christmas: ${campaign.title}`;

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);

  const links = [
    { key: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, Icon: FacebookIcon },
    { key: "x", label: "X", href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`, Icon: XIcon },
    { key: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, Icon: WhatsAppIcon },
    { key: "email", label: "Email", href: `mailto:?subject=${encodeURIComponent(campaign.title)}&body=${encodeURIComponent(text + "\n\n" + url)}`, Icon: null },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch (e) {
      alert(`Copy this link to share:\n${url}`);
    }
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: campaign.title, text, url });
      } catch (e) {
        /* cancelled */
      }
    } else {
      copy();
    }
  };

  return (
    <div className={`rounded-[1.5rem] bg-secondary/40 border border-border p-5 ${className}`}>
      <p className="text-xs font-700 uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
        <Share2 className="w-3.5 h-3.5" /> Share this campaign
      </p>
      <div className="flex flex-wrap gap-2">
        {links.map(({ key, label, href, Icon }) => (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-600 bg-card border border-border hover:bg-accent hover:text-accent-foreground hover:border-accent transition-all"
          >
            {Icon ? <Icon className="w-4 h-4" /> : <Mail className="w-4 h-4" />} {label}
          </a>
        ))}
        <button
          onClick={copy}
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-600 border transition-all ${
            copied ? "bg-olive/15 text-olive border-olive/30" : "bg-card border-border hover:bg-accent hover:text-accent-foreground hover:border-accent"
          }`}
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? "Copied!" : "Copy link"}
        </button>
        <button
          onClick={nativeShare}
          className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-600 bg-card border border-border hover:bg-accent hover:text-accent-foreground hover:border-accent transition-all"
        >
          <MessageCircle className="w-4 h-4" /> More
        </button>
      </div>
    </div>
  );
}