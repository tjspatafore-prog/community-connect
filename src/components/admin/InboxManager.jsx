import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Inbox, Plus, X, Mail, ArrowUpDown } from "lucide-react";
import InboxThreadView from "@/components/admin/InboxThreadView";
import { CATEGORY_OPTIONS, categoryLabel, categoryChip, timeAgo, daysWaiting } from "@/lib/inboxLabels";

export default function InboxManager() {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("recent");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selected, setSelected] = useState(null);
  const [composing, setComposing] = useState(null);

  const load = async () => {
    setLoading(true);
    const query = {};
    if (category !== "all") query.category = category;
    if (unreadOnly) query.unread_for_staff = true;
    const options = { sort: sort === "oldest" ? "last_message_at" : "-last_message_at", limit: 100 };
    const page = Object.keys(query).length
      ? await base44.entities.InboxThread.filter(query, options)
      : await base44.entities.InboxThread.list(options);
    setThreads(page.items || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, sort, unreadOnly]);

  const ordered = useMemo(() => {
    if (sort !== "relevant") return threads;
    const rank = (t) => (t.priority === "high" ? 2 : 0) + (t.unread_for_staff ? 1 : 0);
    return [...threads].sort((a, b) => {
      const diff = rank(b) - rank(a);
      if (diff !== 0) return diff;
      return new Date(b.last_message_at || 0) - new Date(a.last_message_at || 0);
    });
  }, [threads, sort]);

  const unreadCount = threads.filter((t) => t.unread_for_staff).length;
  const overdueCount = threads.filter((t) => t.unread_for_staff && daysWaiting(t.last_message_at) >= 3).length;
  const current = threads.find((t) => t.id === selected) || null;

  const refresh = async () => {
    await load();
  };

  const afterSend = async () => {
    await load();
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
        <p className="text-muted-foreground text-sm">
          {ordered.length} conversation{ordered.length !== 1 ? "s" : ""}
          {unreadCount > 0 ? ` · ${unreadCount} awaiting reply` : ""}
          {overdueCount > 0 ? ` · ${overdueCount} waiting 3+ days` : ""}
        </p>
        <button
          onClick={() => setComposing({ contact_name: "", contact_email: "", category: "general", subject: "", message: "" })}
          className="btn-warm !py-2.5 !px-5 !text-sm"
        >
          <Plus className="w-4 h-4" /> New message
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-5">
        <button
          onClick={() => setCategory("all")}
          className={`px-3.5 py-2 rounded-full text-xs font-600 transition-all ${category === "all" ? "bg-accent text-accent-foreground" : "bg-secondary text-foreground hover:bg-secondary/70"}`}
        >
          All
        </button>
        {CATEGORY_OPTIONS.filter((c) => c.value !== "other").map((c) => (
          <button
            key={c.value}
            onClick={() => setCategory(c.value)}
            className={`px-3.5 py-2 rounded-full text-xs font-600 transition-all ${category === c.value ? "bg-accent text-accent-foreground" : "bg-secondary text-foreground hover:bg-secondary/70"}`}
          >
            {c.label}
          </button>
        ))}
        <span className="flex-1" />
        <label className="inline-flex items-center gap-2 text-xs font-600 text-muted-foreground">
          <input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} className="w-3.5 h-3.5 accent-current" />
          Unread only
        </label>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-2">
          <ArrowUpDown className="w-3.5 h-3.5 text-muted-foreground" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="text-xs font-600 bg-transparent outline-none">
            <option value="recent">Most recent</option>
            <option value="relevant">Most relevant</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] gap-5 items-start">
        <div className={current ? "hidden lg:block" : ""}>
          {loading ? (
            <div className="py-16 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
          ) : ordered.length === 0 ? (
            <div className="text-center py-14 rounded-[1.5rem] bg-secondary/40 px-6">
              <Inbox className="w-9 h-9 text-accent/50 mx-auto mb-3" />
              <p className="font-heading text-lg mb-1">Nothing here yet.</p>
              <p className="text-muted-foreground text-sm">Messages from the website forms land in this inbox.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
              {ordered.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelected(t.id)}
                  className={`w-full text-left rounded-2xl border p-3.5 transition-all ${
                    selected === t.id ? "bg-accent/8 border-accent/40" : "bg-card border-border hover:border-accent/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-600 text-sm truncate flex items-center gap-1.5">
                      {t.unread_for_staff && <span className="w-2 h-2 rounded-full bg-accent shrink-0" />}
                      {t.contact_name}
                    </span>
                    <span className="text-[10px] text-muted-foreground shrink-0">{timeAgo(t.last_message_at)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                    {t.last_direction === "outbound" ? "You: " : ""}{t.last_message_preview || t.subject}
                  </p>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`text-[10px] font-700 px-2 py-0.5 rounded-full ${categoryChip(t.category)}`}>
                      {categoryLabel(t.category)}
                    </span>
                    {t.priority === "high" && (
                      <span className="text-[10px] font-700 px-2 py-0.5 rounded-full bg-destructive/12 text-destructive">High</span>
                    )}
                    {t.unread_for_staff && daysWaiting(t.last_message_at) >= 3 && (
                      <span className="text-[10px] font-700 px-2 py-0.5 rounded-full bg-destructive/12 text-destructive">
                        {daysWaiting(t.last_message_at)}d waiting
                      </span>
                    )}
                    <span className="text-[10px] text-muted-foreground">{t.message_count || 0} message{(t.message_count || 0) !== 1 ? "s" : ""}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={current ? "" : "hidden lg:block"}>
          {current ? (
            <InboxThreadView
              thread={current}
              onBack={() => setSelected(null)}
              onChanged={afterSend}
            />
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-border p-10 text-center">
              <Mail className="w-8 h-8 text-accent/50 mx-auto mb-3" />
              <p className="font-heading text-lg mb-1">Pick a conversation</p>
              <p className="text-muted-foreground text-sm">Read the thread, change its tag, and reply — replies are emailed with a private reply link.</p>
            </div>
          )}
        </div>
      </div>

      {composing && (
        <NewMessageModal
          draft={composing}
          onClose={() => setComposing(null)}
          onSent={async () => { setComposing(null); await refresh(); }}
        />
      )}
    </div>
  );
}

function NewMessageModal({ draft, onClose, onSent }) {
  const [form, setForm] = useState(draft);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const res = await base44.functions.invoke("sendThreadReply", {
        contact_name: form.contact_name,
        contact_email: form.contact_email,
        category: form.category,
        subject: form.subject,
        message: form.message,
      });
      const data = res?.data || {};
      if (data.error) throw new Error(data.error);
      await onSent();
    } catch (err) {
      setError(err.message || "Could not send the message.");
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-5 bg-foreground/40 backdrop-blur-sm" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="rounded-[1.75rem] bg-card border border-border p-6 sm:p-8 max-w-lg w-full shadow-2xl max-h-[88vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="font-hand text-accent text-lg">start a conversation</p>
            <h3 className="font-heading text-xl font-600">New message</h3>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3">
          <input className="input-warm" placeholder="Their name" value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} required />
          <input className="input-warm" type="email" placeholder="Their email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} required />
          <select className="input-warm" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORY_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <input className="input-warm" placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
          <textarea className="input-warm resize-none" rows={5} placeholder="Write your message…" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
        </div>
        {error && <p className="text-xs text-destructive mt-2">{error}</p>}
        <button type="submit" disabled={sending} className="btn-warm w-full mt-4 disabled:opacity-60">
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Send message
        </button>
      </form>
    </div>
  );
}