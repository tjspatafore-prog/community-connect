import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2, Send, CheckCircle2, MessageSquare } from "lucide-react";

const TOPICS = [
  { value: "general", label: "A general question" },
  { value: "penpal", label: "The PenPal program" },
  { value: "volunteer", label: "Volunteering with DEGCA" },
  { value: "prayer_warrior", label: "Prayer support" },
  { value: "sponsor", label: "Sponsoring a child" },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", topic: "general", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const res = await base44.functions.invoke("submitWebsiteMessage", {
        name: form.name.trim(),
        email: form.email.trim(),
        category: form.topic,
        subject: form.subject.trim(),
        body: form.message.trim(),
        source: "contact-page",
      });
      if (res?.data?.error) throw new Error(res.data.error);
      setSent(true);
      setForm({ name: "", email: "", topic: "general", subject: "", message: "" });
    } catch (err) {
      setError(err.message || "Could not send your message. Please try again.");
    }
    setSending(false);
  };

  return (
    <div className="bg-background min-h-screen">
      <section className="pt-36 pb-10 paper-grain">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <p className="font-hand text-accent text-2xl mb-2">we'd love to hear from you</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-400 leading-tight">Talk with our team</h1>
          <p className="text-muted-foreground text-lg mt-3 max-w-xl">
            Questions, prayer requests, volunteering, or a note for a child — send it here and a real person on our team will write back.
          </p>
        </div>
      </section>

      <section className="pb-32">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <div className="rounded-[1.75rem] bg-card border border-border p-6 sm:p-9 shadow-[0_20px_50px_-30px_rgba(61,31,10,0.35)]">
            {sent ? (
              <div className="text-center py-8 animate-fade-in">
                <CheckCircle2 className="w-11 h-11 text-olive mx-auto mb-4" />
                <h2 className="font-heading text-2xl mb-2">Your message is on its way.</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Our team reads every note. You'll get an email with a private link where you can reply when we write back.
                </p>
                <button onClick={() => setSent(false)} className="btn-outline-warm">Send another message</button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-600 uppercase tracking-wider text-muted-foreground">Your name</span>
                    <input className="input-warm mt-1.5" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  </label>
                  <label className="block">
                    <span className="text-xs font-600 uppercase tracking-wider text-muted-foreground">Email</span>
                    <input className="input-warm mt-1.5" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                  </label>
                </div>
                <label className="block">
                  <span className="text-xs font-600 uppercase tracking-wider text-muted-foreground">What is this about?</span>
                  <select className="input-warm mt-1.5" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                    {TOPICS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-600 uppercase tracking-wider text-muted-foreground">Subject</span>
                  <input className="input-warm mt-1.5" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="A short line we can file this under" />
                </label>
                <label className="block">
                  <span className="text-xs font-600 uppercase tracking-wider text-muted-foreground">Your message</span>
                  <textarea className="input-warm mt-1.5 resize-none" rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
                </label>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <Link to="/penpal" className="inline-flex items-center gap-1.5 text-sm font-600 text-accent">
                    <MessageSquare className="w-4 h-4" /> PenPal portal
                  </Link>
                  <button type="submit" disabled={sending} className="btn-warm disabled:opacity-60">
                    {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send message
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}