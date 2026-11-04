import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2, Send, Heart, Sparkles, CheckCircle2 } from "lucide-react";
import PenPalChildCard, { PenPalEmpty } from "@/components/penpal/PenPalChildCard";
import { timeAgo } from "@/lib/inboxLabels";

export default function PenPal() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState([]);
  const [threads, setThreads] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const loadMatches = async (me) => {
    const [matches, sponsorships, allThreads] = await Promise.all([
      base44.entities.PenPalMatch.list("-created_date", 300),
      base44.entities.Sponsorship.list("-created_date", 200),
      base44.entities.InboxThread.list("-last_message_at", 100),
    ]);
    const email = (me?.email || "").toLowerCase();
    const myMatches = (matches || []).filter((m) => (m.penpal_email || "").toLowerCase() === email && m.active !== false);
    const mySponsorships = (sponsorships || []).filter(
      (s) => (s.sponsor_email || "").toLowerCase() === email && s.status !== "ended"
    );
    const ids = [...new Set([...myMatches.map((m) => m.child_id), ...mySponsorships.map((s) => s.child_id)])].filter(Boolean);
    const loaded = await Promise.all(ids.map((id) => base44.entities.Child.get(id).catch(() => null)));
    const myThreads = (allThreads || []).filter(
      (t) => t.category === "penpal" && (t.contact_email || "").toLowerCase() === email
    );
    return { children: loaded.filter(Boolean), threads: myThreads };
  };

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        const data = await loadMatches(me);
        setChildren(data.children);
        setThreads(data.threads);
        if (data.children[0]) setSelectedChildId(data.children[0].id);
      } catch (e) {
        // Unauthenticated visitors are handled by the route guard.
      }
      setLoading(false);
    })();
  }, []);

  const thread = threads.find((t) => t.child_id === selectedChildId) || null;

  useEffect(() => {
    if (!thread?.id) {
      setMessages([]);
      return;
    }
    (async () => {
      setLoadingThread(true);
      const page = await base44.entities.InboxMessage.filter(
        { thread_id: thread.id },
        { sort: "created_date", limit: 200 }
      );
      setMessages(page.items || []);
      setLoadingThread(false);
    })();
  }, [thread?.id]);

  const selectedChild = children.find((c) => c.id === selectedChildId) || null;

  const send = async (e) => {
    e.preventDefault();
    if (!body.trim() || !selectedChild) return;
    setSending(true);
    setError("");
    try {
      const payload = thread
        ? { reply_token: thread.reply_token, body: body.trim() }
        : {
            category: "penpal",
            child_id: selectedChild.id,
            child_name: selectedChild.name,
            subject: `Hello from ${user?.full_name || "a PenPal"}`,
            body: body.trim(),
            source: "penpal-portal",
          };
      const res = await base44.functions.invoke("submitWebsiteMessage", payload);
      if (res?.data?.error) throw new Error(res.data.error);
      setBody("");
      setSent(true);
      const data = await loadMatches(user);
      setThreads(data.threads);
      if (thread?.id) {
        const page = await base44.entities.InboxMessage.filter(
          { thread_id: thread.id },
          { sort: "created_date", limit: 200 }
        );
        setMessages(page.items || []);
      }
      setTimeout(() => setSent(false), 5000);
    } catch (err) {
      setError(err.message || "Could not send your message.");
    }
    setSending(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <section className="pt-36 pb-10 paper-grain">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <p className="font-hand text-accent text-2xl mb-2">penpal portal</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-400 leading-tight">
            Notes with the child you walk beside.
          </h1>
          <p className="text-muted-foreground text-lg mt-3 max-w-2xl">
            Write as often as you like. Every message is delivered by our team, and their letters come back here.
          </p>
        </div>
      </section>

      <section className="pb-32">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          {children.length === 0 ? (
            <PenPalEmpty />
          ) : (
            <div className="grid lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)] gap-5 items-start">
              <div className="space-y-2">
                {children.map((child) => (
                  <PenPalChildCard
                    key={child.id}
                    child={child}
                    active={selectedChildId === child.id}
                    hasConversation={threads.some((t) => t.child_id === child.id)}
                    onSelect={() => { setSelectedChildId(child.id); setSent(false); setError(""); }}
                  />
                ))}
                <div className="rounded-2xl bg-secondary/40 border border-border p-4">
                  <p className="text-xs font-700 uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5" /> How it works
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Letters are carried by our staff in Ghana. Replies usually take a couple of weeks — and every note is treasured.
                  </p>
                  <Link to="/portal" className="inline-block mt-3 text-xs font-600 text-accent">Back to sponsor portal</Link>
                </div>
              </div>

              <div className="rounded-[1.75rem] bg-card border border-border overflow-hidden">
                <div className="p-5 border-b border-border flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-xl font-600">{selectedChild?.name}</h2>
                    <p className="text-xs text-muted-foreground">
                      {selectedChild?.age} yrs · {selectedChild?.location}
                      {selectedChild?.dream ? ` · dreams of ${selectedChild.dream}` : ""}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-olive/15 text-olive text-[11px] font-700 shrink-0">
                    <Sparkles className="w-3 h-3" /> PenPal
                  </span>
                </div>

                <div className="p-5 space-y-3 max-h-[44vh] overflow-y-auto">
                  {loadingThread ? (
                    <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>
                  ) : messages.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No messages yet — write the first note below.
                    </p>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-2xl p-4 text-sm ${
                          m.direction === "outbound"
                            ? "bg-olive/8 border border-olive/20 mr-0 sm:mr-10"
                            : "bg-secondary/50 border border-border ml-0 sm:ml-10"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1 gap-3">
                          <span className="font-600 text-[11px] uppercase tracking-wider text-muted-foreground">
                            {m.direction === "outbound" ? "DEGCA Team" : "You"}
                          </span>
                          <span className="text-[11px] text-muted-foreground shrink-0">{timeAgo(m.created_date)}</span>
                        </div>
                        <p className="whitespace-pre-line leading-relaxed text-foreground/90">{m.body}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={send} className="p-5 border-t border-border bg-secondary/20">
                  {sent && (
                    <div className="rounded-2xl bg-olive/10 border border-olive/25 p-3 text-center mb-3 animate-fade-in">
                      <CheckCircle2 className="w-5 h-5 text-olive mx-auto mb-1" />
                      <p className="text-xs font-600">Your note is with our team.</p>
                    </div>
                  )}
                  <textarea
                    className="input-warm resize-none"
                    rows={4}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder={`Write to ${selectedChild?.name?.split(" ")[0] || "your PenPal"}…`}
                    required
                  />
                  {error && <p className="text-sm text-destructive mt-2">{error}</p>}
                  <div className="flex justify-end mt-3">
                    <button type="submit" disabled={sending || !body.trim()} className="btn-warm !py-2.5 !px-5 !text-sm disabled:opacity-60">
                      {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send note
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}