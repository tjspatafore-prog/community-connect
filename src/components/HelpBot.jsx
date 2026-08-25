import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader2, Sparkles, Mail, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useSiteContent } from "@/hooks/useSiteContent";

export default function HelpBot() {
  const { getContent } = useSiteContent();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [leadForm, setLeadForm] = useState(null);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadSaving, setLeadSaving] = useState(false);
  const scrollRef = useRef(null);

  const greeting = getContent("bot.greeting");
  const suggestions = [
    getContent("bot.suggested_q1"),
    getContent("bot.suggested_q2"),
    getContent("bot.suggested_q3"),
    getContent("bot.suggested_q4"),
  ].filter(Boolean);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: "assistant", content: greeting }]);
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, leadForm]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    setInput("");
    setError("");
    setLeadForm(null);
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setLoading(true);
    try {
      const res = await base44.functions.invoke("chatWithBot", {
        messages: next.map((m) => ({ role: m.role, content: m.content })),
      });
      const reply = res?.data?.reply || "I'm sorry, I couldn't respond right now.";
      const hasOffer = reply.includes("[CONNECT_OFFER]");
      const clean = reply.replace("[CONNECT_OFFER]", "").trim();
      setMessages([...next, { role: "assistant", content: clean }]);
      if (hasOffer) {
        setLeadForm({ topic: content, question_snippet: content.slice(0, 200) });
      }
    } catch (e) {
      setError("I couldn't connect right now. Please try again or email hello@degca.org.");
    }
    setLoading(false);
  };

  const submitLead = async (e) => {
    e.preventDefault();
    if (!leadName.trim() || !leadEmail.trim()) return;
    setLeadSaving(true);
    try {
      await base44.functions.invoke("chatWithBot", {
        lead: {
          name: leadName.trim(),
          email: leadEmail.trim(),
          topic: leadForm.topic,
          question_snippet: leadForm.question_snippet,
        },
      });
      setMessages((m) => [
        ...m,
        { role: "assistant", content: `Thank you, ${leadName.split(" ")[0]}! Our team will reach out to you at ${leadEmail} soon. 💛` },
      ]);
      setLeadForm(null);
      setLeadName("");
      setLeadEmail("");
    } catch (e) {
      setError("Could not submit your details. Please email hello@degca.org.");
    }
    setLeadSaving(false);
  };

  return (
    <>
      {/* Floating bubble */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open help chat"
          className="fixed bottom-5 right-5 z-50 grid place-items-center w-14 h-14 rounded-full bg-accent text-accent-foreground shadow-[0_12px_30px_-8px_hsl(var(--accent)/0.6)] hover:scale-105 transition-transform animate-float"
        >
          <MessageCircle className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 grid place-items-center w-5 h-5 rounded-full bg-foreground text-background text-[10px] font-700">
            <Sparkles className="w-3 h-3" />
          </span>
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] sm:w-[400px] max-h-[80vh] flex flex-col rounded-[1.5rem] bg-card border border-border shadow-[0_24px_60px_-20px_rgba(61,31,10,0.45)] overflow-hidden animate-fade-up">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 bg-accent text-accent-foreground">
            <div className="flex items-center gap-2.5">
              <span className="grid place-items-center w-8 h-8 rounded-full bg-accent-foreground/15">
                <MessageCircle className="w-4.5 h-4.5" />
              </span>
              <div>
                <p className="font-heading text-base font-600 leading-none">How can we help?</p>
                <p className="text-[11px] opacity-80 mt-0.5">DEGCA helper · powered by Claude</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="p-2 rounded-full hover:bg-accent-foreground/15 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-background no-scrollbar" style={{ minHeight: "260px" }}>
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-[14px] leading-relaxed ${
                    m.role === "user"
                      ? "bg-accent text-accent-foreground rounded-br-md"
                      : "bg-secondary text-foreground rounded-bl-md"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-secondary px-4 py-3 rounded-2xl rounded-bl-md flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}

            {error && <p className="text-destructive text-xs text-center">{error}</p>}

            {/* Lead capture form */}
            {leadForm && !loading && (
              <form onSubmit={submitLead} className="rounded-2xl bg-secondary/60 border border-border p-4 space-y-2.5">
                <div className="flex items-center gap-2 mb-1">
                  <Mail className="w-4 h-4 text-accent" />
                  <p className="text-sm font-600 text-foreground">Let's connect you with our team</p>
                </div>
                <p className="text-xs text-muted-foreground -mt-1">Share your name and email and we'll follow up.</p>
                <input
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3 py-2 rounded-xl bg-card border border-border text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                  required
                />
                <input
                  type="email"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full px-3 py-2 rounded-xl bg-card border border-border text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                  required
                />
                <button type="submit" disabled={leadSaving} className="btn-warm w-full !py-2.5 !text-sm disabled:opacity-60">
                  {leadSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  {leadSaving ? "Sending…" : "Connect me"}
                </button>
              </form>
            )}
          </div>

          {/* Suggested questions */}
          {messages.length <= 1 && !loading && suggestions.length > 0 && (
            <div className="px-4 pb-2 flex flex-wrap gap-2 bg-background">
              {suggestions.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="text-xs px-3 py-1.5 rounded-full bg-secondary text-foreground hover:bg-secondary/70 transition-colors border border-border"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="p-3 border-t border-border bg-card">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Ask anything…"
                className="flex-1 px-3.5 py-2.5 rounded-full bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button
                onClick={() => send()}
                disabled={loading || !input.trim()}
                className="grid place-items-center w-10 h-10 rounded-full bg-accent text-accent-foreground disabled:opacity-50 shrink-0"
                aria-label="Send"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}