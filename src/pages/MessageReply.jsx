import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2, Send, CheckCircle2, MessageSquare, AlertCircle } from "lucide-react";
import { categoryLabel, timeAgo } from "@/lib/inboxLabels";

export default function MessageReply() {
  const { token } = useParams();
  const [thread, setThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const load = async () => {
    const res = await base44.functions.invoke("getPublicThread", { token });
    const data = res?.data || {};
    if (data.error) throw new Error(data.error);
    setThread(data.thread);
    setMessages(data.messages || []);
  };

  useEffect(() => {
    (async () => {
      try {
        await load();
      } catch (err) {
        setError(err.message || "This conversation link is not valid.");
      }
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const submit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    setError("");
    try {
      const res = await base44.functions.invoke("submitWebsiteMessage", { reply_token: token, body: body.trim() });
      if (res?.data?.error) throw new Error(res.data.error);
      setBody("");
      setSent(true);
      await load();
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

  if (!thread) {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24 px-6 text-center">
        <div>
          <AlertCircle className="w-11 h-11 text-accent mx-auto mb-4" />
          <h1 className="font-heading text-3xl mb-3">We couldn't open this conversation</h1>
          <p className="text-muted-foreground mb-6 max-w-md">{error || "The link may have expired."}</p>
          <Link to="/contact" className="btn-warm">Send us a new message</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <section className="pt-36 pb-10 paper-grain">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <p className="font-hand text-accent text-2xl mb-2">your conversation</p>
          <h1 className="font-heading text-4xl font-400 leading-tight">{thread.subject || "Message from the website"}</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            {categoryLabel(thread.category)}
            {thread.child_name ? ` · about ${thread.child_name}` : ""} · with {thread.contact_name}
          </p>
        </div>
      </section>

      <section className="pb-32">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <div className="rounded-[1.75rem] bg-card border border-border p-5 sm:p-8">
            <div className="space-y-3 max-h-[52vh] overflow-y-auto pr-1">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-2xl p-4 text-sm ${
                    m.direction === "outbound"
                      ? "bg-olive/8 border border-olive/20 mr-0 sm:mr-10"
                      : "bg-secondary/50 border border-border ml-0 sm:ml-10"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1 gap-3">
                    <span className="font-600 text-[11px] uppercase tracking-wider text-muted-foreground">{m.author_name}</span>
                    <span className="text-[11px] text-muted-foreground shrink-0">{timeAgo(m.created_date)}</span>
                  </div>
                  <p className="whitespace-pre-line leading-relaxed text-foreground/90">{m.body}</p>
                </div>
              ))}
            </div>

            <form onSubmit={submit} className="mt-5 pt-5 border-t border-border">
              {sent ? (
                <div className="rounded-2xl bg-olive/10 border border-olive/25 p-4 text-center mb-3 animate-fade-in">
                  <CheckCircle2 className="w-6 h-6 text-olive mx-auto mb-1.5" />
                  <p className="font-600 text-sm">Sent — our team has it now.</p>
                </div>
              ) : null}
              <textarea
                className="input-warm resize-none"
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your reply…"
                required
              />
              {error && <p className="text-sm text-destructive mt-2">{error}</p>}
              <div className="flex items-center justify-between gap-3 mt-3">
                <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" /> Keep this link to come back any time.
                </p>
                <button type="submit" disabled={sending || !body.trim()} className="btn-warm !py-2.5 !px-5 !text-sm disabled:opacity-60">
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send reply
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}