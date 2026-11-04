import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, ArrowLeft, Send, MailWarning, Tag, User } from "lucide-react";
import { CATEGORY_OPTIONS, STATUS_OPTIONS, categoryLabel, categoryChip, timeAgo } from "@/lib/inboxLabels";

export default function InboxThreadView({ thread, onBack, onChanged }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState(thread.subject || "");
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const page = await base44.entities.InboxMessage.filter(
        { thread_id: thread.id },
        { sort: "created_date", limit: 200 }
      );
      setMessages(page.items || []);
      setLoading(false);
    })();
  }, [thread.id]);

  useEffect(() => {
    if (thread.unread_for_staff) {
      base44.entities.InboxThread.update(thread.id, { unread_for_staff: false }).then(() => onChanged?.());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thread.id]);

  const failedDelivery = useMemo(
    () => messages.filter((m) => m.direction === "outbound" && m.email_delivery === "failed").slice(-1)[0],
    [messages]
  );

  const send = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    setNotice(null);
    try {
      const res = await base44.functions.invoke("sendThreadReply", {
        thread_id: thread.id,
        subject: subject.trim() || thread.subject,
        message: reply.trim(),
      });
      const data = res?.data || {};
      if (data.error) throw new Error(data.error);
      setReply("");
      setNotice(
        data.email_status === "failed"
          ? { kind: "warn", text: data.delivery_note || "The email copy could not be delivered. Share the reply link below." , link: data.reply_link }
          : { kind: "ok", text: "Reply sent." }
      );
      const page = await base44.entities.InboxMessage.filter(
        { thread_id: thread.id },
        { sort: "created_date", limit: 200 }
      );
      setMessages(page.items || []);
      onChanged?.();
    } catch (err) {
      setNotice({ kind: "warn", text: err.message || "Could not send the reply." });
    }
    setSending(false);
  };

  const setTag = async (value) => {
    await base44.entities.InboxThread.update(thread.id, { category: value });
    onChanged?.();
  };

  const setStatus = async (value) => {
    await base44.entities.InboxThread.update(thread.id, { status: value });
    onChanged?.();
  };

  return (
    <div className="rounded-[1.5rem] bg-card border border-border overflow-hidden">
      <div className="p-5 border-b border-border">
        <button onClick={onBack} className="lg:hidden inline-flex items-center gap-1.5 text-xs font-600 text-muted-foreground mb-3">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to inbox
        </button>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="min-w-0">
            <h3 className="font-heading text-xl font-600 truncate">{thread.contact_name}</h3>
            <a href={`mailto:${thread.contact_email}`} className="text-xs text-accent">{thread.contact_email}</a>
            <p className="text-xs text-muted-foreground mt-1">
              {thread.subject}
              {thread.child_name ? ` · about ${thread.child_name}` : ""}
              {thread.opportunity_title ? ` · ${thread.opportunity_title}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-700 px-2.5 py-1 rounded-full ${categoryChip(thread.category)}`}>
              {categoryLabel(thread.category)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <Tag className="w-3.5 h-3.5 text-muted-foreground" />
          <select
            value={thread.category || "general"}
            onChange={(e) => setTag(e.target.value)}
            className="text-xs rounded-full bg-secondary border border-border px-3 py-1.5"
          >
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <select
            value={thread.status || "new"}
            onChange={(e) => setStatus(e.target.value)}
            className="text-xs rounded-full bg-secondary border border-border px-3 py-1.5"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-5 space-y-3 max-h-[46vh] overflow-y-auto">
        {loading ? (
          <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl p-4 text-sm ${
                m.direction === "outbound"
                  ? "bg-olive/8 border border-olive/20 ml-0 sm:ml-8"
                  : "bg-secondary/50 border border-border mr-0 sm:mr-8"
              }`}
            >
              <div className="flex items-center justify-between mb-1 gap-3">
                <span className="font-600 text-[11px] uppercase tracking-wider text-muted-foreground">
                  {m.direction === "outbound" ? m.author_name || "DEGCA Team" : m.author_name || thread.contact_name}
                </span>
                <span className="text-[11px] text-muted-foreground shrink-0">{timeAgo(m.created_date)}</span>
              </div>
              <p className="whitespace-pre-line leading-relaxed text-foreground/90">{m.body}</p>
              {m.direction === "outbound" && m.email_delivery === "failed" && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-destructive">
                  <MailWarning className="w-3.5 h-3.5" /> Email not delivered
                </p>
              )}
            </div>
          ))
        )}
      </div>

      {failedDelivery?.delivery_note && (
        <div className="mx-5 mb-3 rounded-xl bg-destructive/8 border border-destructive/20 p-3 text-[11px] text-foreground/80 break-words">
          {failedDelivery.delivery_note}
        </div>
      )}

      <form onSubmit={send} className="p-5 border-t border-border bg-secondary/20">
        <input
          className="adm-in mb-2"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject line"
        />
        <textarea
          className="adm-in resize-none"
          rows={4}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder={`Write back to ${thread.contact_name.split(" ")[0]}…`}
          required
        />
        <div className="flex items-center justify-between gap-3 mt-3">
          <p className="text-[11px] text-muted-foreground inline-flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" /> Emailed to them with a private reply link.
          </p>
          <button type="submit" disabled={sending || !reply.trim()} className="btn-warm !py-2.5 !px-5 !text-sm disabled:opacity-60">
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send reply
          </button>
        </div>
        {notice && (
          <p className={`mt-2 text-xs ${notice.kind === "ok" ? "text-olive" : "text-destructive"} break-words`}>{notice.text}</p>
        )}
      </form>
    </div>
  );
}