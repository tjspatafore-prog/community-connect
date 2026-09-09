import React, { useEffect, useState } from "react";
import { Heart, Send, Loader2, CheckCircle2, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useMetaTags } from "@/hooks/useMetaTags";
import { organizationSchema } from "@/lib/seoData";

function fmt(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function PrayerWall() {
  const [prayers, setPrayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [prayedIds, setPrayedIds] = useState(new Set());

  useMetaTags({
    title: "Prayer Wall — Pray With Our Community | DEGCA",
    description:
      "Share a prayer request or pray for others on the DEGCA prayer wall. Our community of faith stands together in prayer.",
    canonical: typeof window !== "undefined" ? window.location.origin + "/prayer-wall" : undefined,
    jsonLd: [organizationSchema()],
  });

  const load = async () => {
    try {
      const all = await base44.entities.PrayerRequest.filter({ status: "approved" }, "-posted_date", 50);
      setPrayers(all);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      await base44.entities.PrayerRequest.create({
        body: body.trim(),
        author_name: name.trim() || "Anonymous",
        posted_date: new Date().toISOString(),
      });
      setBody("");
      setName("");
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 5000);
    } catch (e) {
      alert("Could not submit prayer request. Please try again.");
    }
    setSubmitting(false);
  };

  const pray = async (id) => {
    if (prayedIds.has(id)) return;
    setPrayedIds((prev) => new Set([...prev, id]));
    setPrayers((prev) => prev.map((p) => p.id === id ? { ...p, prayer_count: (p.prayer_count || 0) + 1 } : p));
    try {
      await base44.functions.invoke("incrementPrayerCount", { prayer_id: id });
    } catch (e) {
      setPrayers((prev) => prev.map((p) => p.id === id ? { ...p, prayer_count: (p.prayer_count || 0) - 1 } : p));
      setPrayedIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
    }
  };

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="pt-36 pb-16 paper-grain">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-olive/12 text-olive text-sm font-600 mb-6">
            <Sparkles className="w-4 h-4" /> Prayer Wall
          </span>
          <h1 className="font-heading text-5xl sm:text-6xl font-400 leading-[1.05] text-balance mb-6">
            Standing together in <em className="text-accent not-italic font-500">prayer</em>.
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto">
            Share a prayer request or lift up someone else's. Our community of faith believes in the power of united prayer.
          </p>
        </div>
      </section>

      {/* Submit form */}
      <section className="pb-16">
        <div className="max-w-2xl mx-auto px-5 sm:px-8">
          {submitted ? (
            <div className="rounded-[1.75rem] bg-card border border-border p-8 text-center animate-fade-in">
              <div className="grid place-items-center w-16 h-16 rounded-full bg-olive/15 text-olive mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-heading text-xl font-600 mb-2">Your prayer request has been received.</h3>
              <p className="text-muted-foreground text-sm">Our team will review it, and it will appear on the prayer wall soon.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="rounded-[1.75rem] bg-card border border-border p-6 sm:p-8 shadow-[0_20px_50px_-25px_rgba(61,31,10,0.3)]">
              <h3 className="font-heading text-xl font-600 mb-4">Share a Prayer Request</h3>
              <input
                className="input-warm mb-3"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
              />
              <textarea
                className="input-warm mb-4 resize-none"
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Your prayer request..."
                required
              />
              <button type="submit" disabled={submitting || !body.trim()} className="btn-warm w-full disabled:opacity-60">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {submitting ? "Sending…" : "Submit Prayer Request"}
              </button>
              <p className="text-xs text-muted-foreground text-center mt-3">
                Prayer requests are reviewed by our team before appearing publicly.
              </p>
            </form>
          )}
        </div>
      </section>

      {/* Prayer wall */}
      <section className="pb-32">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-10">
            <p className="font-hand text-accent text-2xl mb-2">prayers from our community</p>
            <h2 className="font-heading text-3xl sm:text-4xl font-400">Lift one another up.</h2>
          </div>

          {loading ? (
            <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
          ) : prayers.length === 0 ? (
            <div className="text-center py-16 rounded-[1.75rem] bg-secondary/40">
              <Heart className="w-10 h-10 text-accent/50 mx-auto mb-3" />
              <p className="font-heading text-xl mb-2">No approved prayers yet.</p>
              <p className="text-muted-foreground text-sm">Be the first to share a prayer request above.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-5">
              {prayers.map((p) => {
                const hasPrayed = prayedIds.has(p.id);
                return (
                  <div key={p.id} className="rounded-2xl bg-card border border-border p-5 sm:p-6 flex flex-col">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="grid place-items-center w-9 h-9 rounded-full bg-accent/12 text-accent text-sm font-700">
                        {(p.author_name || "A")[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-600 text-sm leading-none">{p.author_name || "Anonymous"}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{fmt(p.posted_date)}</p>
                      </div>
                    </div>
                    <p className="text-[15px] leading-relaxed text-foreground/85 flex-1">{p.body}</p>
                    <button
                      onClick={() => pray(p.id)}
                      disabled={hasPrayed}
                      className={`mt-4 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-600 transition-all ${
                        hasPrayed
                          ? "bg-olive/15 text-olive cursor-default"
                          : "bg-secondary hover:bg-accent hover:text-accent-foreground"
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${hasPrayed ? "fill-current" : ""}`} />
                      {hasPrayed ? "Praying for you" : "I'm praying"}
                      <span className="ml-1 px-2 py-0.5 rounded-full bg-foreground/8 text-xs font-700">
                        {p.prayer_count || 0}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}