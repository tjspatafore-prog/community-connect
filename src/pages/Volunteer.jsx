import React, { useEffect, useState } from "react";
import { MapPin, Calendar, Heart, Send, Loader2, CheckCircle2, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useMetaTags } from "@/hooks/useMetaTags";
import { organizationSchema } from "@/lib/seoData";

function fmt(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
}

export default function Volunteer() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [signupFor, setSignupFor] = useState(null); // opportunity object or null
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [signedUp, setSignedUp] = useState(false);

  useMetaTags({
    title: "Volunteer with DEGCA — Serve Children in Ghana",
    description:
      "Volunteer with the David E. Gregory Christian Academy. Join a trip, serve locally, or share your skills to help children in Ghana.",
    canonical: typeof window !== "undefined" ? window.location.origin + "/volunteer" : undefined,
    jsonLd: [organizationSchema()],
  });

  const load = async () => {
    try {
      const all = await base44.entities.VolunteerOpportunity.list("sort_order", 50);
      setOpportunities(all.filter((o) => o.active !== false));
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const submitSignup = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitting(true);
    try {
      await base44.entities.VolunteerSignup.create({
        name: name.trim(),
        email: email.trim(),
        opportunity_id: signupFor.id,
        opportunity_title: signupFor.title,
        interest_note: note.trim(),
        signed_up_date: new Date().toISOString(),
      });
      setSignedUp(true);
      setSignupFor(null);
      setName("");
      setEmail("");
      setNote("");
      setTimeout(() => setSignedUp(false), 6000);
    } catch (e) {
      alert("Could not sign up. Please try again.");
    }
    setSubmitting(false);
  };

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="pt-36 pb-16 paper-grain">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/12 text-accent text-sm font-600 mb-6">
            <Users className="w-4 h-4" /> Volunteer
          </span>
          <h1 className="font-heading text-5xl sm:text-6xl font-400 leading-[1.05] text-balance mb-6">
            Use your gifts to <em className="text-accent not-italic font-500">serve</em>.
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto">
            Whether you can join a trip to Ghana, serve remotely, or share your professional skills — there's a place for you here.
          </p>
        </div>
      </section>

      {/* Signed up confirmation */}
      {signedUp && (
        <div className="max-w-2xl mx-auto px-5 sm:px-8 -mt-4 mb-8">
          <div className="rounded-2xl bg-olive/10 border border-olive/25 p-5 text-center animate-fade-in">
            <CheckCircle2 className="w-7 h-7 text-olive mx-auto mb-2" />
            <p className="font-600 text-foreground">Thank you for signing up! We'll be in touch soon.</p>
          </div>
        </div>
      )}

      {/* Opportunities */}
      <section className="pb-32">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          {loading ? (
            <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
          ) : opportunities.length === 0 ? (
            <div className="text-center py-16 rounded-[1.75rem] bg-secondary/40">
              <Users className="w-10 h-10 text-accent/50 mx-auto mb-3" />
              <p className="font-heading text-xl mb-2">No volunteer opportunities right now.</p>
              <p className="text-muted-foreground text-sm">Check back soon — new opportunities are posted regularly.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-5">
              {opportunities.map((o) => {
                const dateStr = fmt(o.date);
                return (
                  <div key={o.id} className="rounded-[1.75rem] bg-card border border-border p-6 sm:p-7 flex flex-col">
                    <h3 className="font-heading text-xl font-600 mb-2">{o.title}</h3>
                    <p className="text-muted-foreground text-[15px] leading-relaxed mb-4 flex-1">{o.description}</p>
                    <div className="space-y-1.5 mb-5 text-sm text-foreground/70">
                      {o.location && (
                        <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-accent shrink-0" /> {o.location}</p>
                      )}
                      {dateStr && (
                        <p className="flex items-center gap-2"><Calendar className="w-4 h-4 text-accent shrink-0" /> {dateStr}</p>
                      )}
                    </div>
                    <button
                      onClick={() => setSignupFor(o)}
                      className="btn-warm w-full !py-2.5 !text-sm"
                    >
                      <Heart className="w-4 h-4" /> Sign Up to Volunteer
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Sign-up modal */}
      {signupFor && (
        <div className="fixed inset-0 z-50 grid place-items-center p-5 bg-foreground/40 backdrop-blur-sm animate-fade-in" onClick={() => setSignupFor(null)}>
          <div className="rounded-[1.75rem] bg-card border border-border p-6 sm:p-8 max-w-md w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="font-hand text-accent text-lg">volunteer sign-up</p>
                <h3 className="font-heading text-xl font-600">{signupFor.title}</h3>
              </div>
              <button onClick={() => setSignupFor(null)} className="p-2 rounded-full hover:bg-secondary text-muted-foreground">✕</button>
            </div>
            <form onSubmit={submitSignup} className="space-y-3">
              <input className="input-warm" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
              <input className="input-warm" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" required />
              <textarea className="input-warm resize-none" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Tell us about yourself or any questions (optional)" />
              <button type="submit" disabled={submitting} className="btn-warm w-full disabled:opacity-60">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {submitting ? "Signing up…" : "Confirm Sign-Up"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}