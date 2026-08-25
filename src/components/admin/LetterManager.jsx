import React, { useEffect, useState } from "react";
import { Loader2, Mail, Check, Send, X, ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function LetterManager() {
  const [letters, setLetters] = useState([]);
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [replying, setReplying] = useState(null);
  const [replyBody, setReplyBody] = useState("");
  const [sending, setSending] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [ls, kids] = await Promise.all([
        base44.entities.Letter.list("-created_date", 200),
        base44.entities.Child.list("-created_date", 200),
      ]);
      setLetters(ls);
      setChildren(kids);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const childName = (id) => children.find((c) => c.id === id)?.name || "Child";

  const markDelivered = async (l) => {
    try {
      await base44.entities.Letter.update(l.id, { status: "delivered" });
      load();
    } catch (e) { alert("Could not update."); }
  };

  const sendReply = async (original) => {
    if (!replyBody.trim()) return;
    setSending(true);
    try {
      await base44.entities.Letter.create({
        sponsorship_id: original.sponsorship_id || "",
        child_id: original.child_id,
        sponsor_email: original.sponsor_email,
        direction: "from_child",
        body: replyBody.trim(),
        status: "delivered",
        sent_date: new Date().toISOString(),
        category: original.category || "general",
      });
      setReplying(null);
      setReplyBody("");
      load();
    } catch (e) { alert("Could not send reply."); }
    setSending(false);
  };

  const shown = letters.filter((l) => filter === "all" || l.status === filter);

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex items-center gap-1 p-1 rounded-full bg-secondary w-fit">
          {[{ k: "pending", l: "Pending" }, { k: "delivered", l: "Delivered" }, { k: "all", l: "All" }].map((f) => (
            <button key={f.k} onClick={() => setFilter(f.k)} className={`px-4 py-1.5 rounded-full text-sm font-600 ${filter === f.k ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}>{f.l}</button>
          ))}
        </div>
        <p className="text-muted-foreground text-sm">{letters.filter((l) => l.status === "pending").length} awaiting review</p>
      </div>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : shown.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <Mail className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No {filter} letters.</p>
          <p className="text-muted-foreground text-sm">Letters sponsors write will appear here for review.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map((l) => (
            <div key={l.id} className="rounded-2xl bg-card border border-border p-5">
              <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-700 uppercase tracking-wider px-2.5 py-1 rounded-full ${l.direction === "to_child" ? "bg-accent/12 text-accent" : "bg-olive/15 text-olive"}`}>
                    {l.direction === "to_child" ? "From sponsor" : "From child"}
                  </span>
                  <span className="font-600 text-sm">{childName(l.child_id)}</span>
                  {l.category === "prayer" && <span className="text-[10px] font-700 uppercase tracking-wider px-2 py-0.5 rounded-full bg-olive/15 text-olive">Prayer</span>}
                </div>
                <span className={`text-xs font-600 ${l.status === "delivered" ? "text-olive" : "text-accent"}`}>
                  {l.status === "delivered" ? "Delivered" : "Pending"}
                </span>
              </div>
              <p className="text-foreground/85 text-[14px] leading-relaxed whitespace-pre-line mb-3">{l.body}</p>
              {l.sponsor_email && <p className="text-xs text-muted-foreground mb-3">From: {l.sponsor_email}</p>}
              <div className="flex gap-2">
                {l.status === "pending" && l.direction === "to_child" && (
                  <button onClick={() => markDelivered(l)} className="inline-flex items-center gap-1.5 text-sm font-600 text-olive hover:underline">
                    <Check className="w-4 h-4" /> Mark delivered
                  </button>
                )}
                {l.direction === "to_child" && replying !== l.id && (
                  <button onClick={() => { setReplying(l.id); setReplyBody(""); }} className="inline-flex items-center gap-1.5 text-sm font-600 text-accent hover:underline">
                    <ArrowRight className="w-4 h-4" /> Reply as {childName(l.child_id).split(" ")[0]}
                  </button>
                )}
              </div>
              {replying === l.id && (
                <div className="mt-4 rounded-2xl bg-secondary/40 p-4 border border-border">
                  <textarea
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder={`Write a reply from ${childName(l.child_id)}…`}
                    rows={3}
                    className="w-full px-4 py-3 rounded-2xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-accent resize-none text-[15px]"
                  />
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => sendReply(l)} disabled={sending || !replyBody.trim()} className="btn-warm !py-2.5 !px-5 !text-sm disabled:opacity-60">
                      {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send reply
                    </button>
                    <button onClick={() => setReplying(null)} className="btn-outline-warm !py-2.5 !px-5 !text-sm"><X className="w-4 h-4" /> Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}