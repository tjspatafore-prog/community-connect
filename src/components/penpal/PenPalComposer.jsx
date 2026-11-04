import React, { useState } from "react";
import { Loader2, Send, CheckCircle2, Lightbulb } from "lucide-react";
import { WRITING_PROMPTS } from "@/lib/penpalPrompts";

export default function PenPalComposer({ childName, body, onBodyChange, onSend, sending, sent, error }) {
  const [showPrompts, setShowPrompts] = useState(false);
  const first = (childName || "your PenPal").split(" ")[0];
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;

  const addStarter = (starter) => {
    onBodyChange(body.trim() ? `${body.replace(/\s+$/, "")}\n\n${starter}` : starter);
  };

  return (
    <form onSubmit={onSend} className="p-5 border-t border-border bg-secondary/20">
      {sent && (
        <div className="rounded-2xl bg-olive/10 border border-olive/25 p-3 text-center mb-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-olive mx-auto mb-1" />
          <p className="text-xs font-600">Your note is with our team.</p>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 mb-2">
        <button
          type="button"
          onClick={() => setShowPrompts((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-600 text-accent"
        >
          <Lightbulb className="w-3.5 h-3.5" /> {showPrompts ? "Hide ideas" : "Need a starting point?"}
        </button>
        <span className="text-[11px] text-muted-foreground">{words > 0 ? `${words} words` : ""}</span>
      </div>

      {showPrompts && (
        <div className="flex flex-wrap gap-1.5 mb-2.5">
          {WRITING_PROMPTS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => addStarter(p.starter)}
              className="px-2.5 py-1 rounded-full bg-card border border-border text-[11px] font-600 hover:border-accent/40 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      <textarea
        className="input-warm resize-none"
        rows={4}
        value={body}
        onChange={(e) => onBodyChange(e.target.value)}
        placeholder={`Write to ${first}…`}
        required
      />
      {error && <p className="text-sm text-destructive mt-2">{error}</p>}

      <div className="flex items-center justify-between gap-3 mt-3">
        <p className="text-[11px] text-muted-foreground leading-relaxed max-w-[60%]">
          Our team reads every note before it reaches {first}.
        </p>
        <button type="submit" disabled={sending || !body.trim()} className="btn-warm !py-2.5 !px-5 !text-sm disabled:opacity-60 shrink-0">
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send note
        </button>
      </div>
    </form>
  );
}