import React, { useEffect, useState } from "react";
import { MapPin, Calendar, Heart, Send, Loader2, CheckCircle2, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useMetaTags } from "@/hooks/useMetaTags";
import { organizationSchema } from "@/lib/seoData";

const THEMES = [
  { key: "Serve in Ghana", blurb: "Hands-on roles on the ground in Ghana." },
  { key: "Serve from Anywhere", blurb: "Remote, skills-based roles you can do from home." },
  { key: "Prayer & Advocacy", blurb: "Stand with DEGCA in prayer and advocacy." },
];

function fmt(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
}

export default function Volunteer() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selections, setSelections] = useState({}); // { [oppId]: string[] }
  const [signupFor, setSignupFor] = useState(null);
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
      const all = await base44.entities.VolunteerOpportunity.list("sort_order", 200);
      setOpportunities(all.filter((o) => o.active !== false));
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggleItem = (oppId, item) => {
    setSelections((prev) => {
      const cur = prev[oppId] || [];
      return { ...prev, [oppId]: cur.includes(item) ? cur.filter((i) => i !== item) : [...cur, item] };
    });
  };

  const openSignup = (o) => {
    setSignupFor(o);
    setName("");
    setEmail("");
    setNote("");
  };

  const submitSignup = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitting(true);
    try {
      const chosen = selections[signupFor.id] || [];
      const created = await base44.entities.VolunteerSignup.create({
        name: name.trim(),
        email: email.trim(),
        opportunity_id: signupFor.id,
        opportunity_title: signupFor.title,
        selected_items: chosen,
        interest_note: note.trim(),
        signed_up_date: new Date().toISOString(),
      });

      // Open a tagged conversation for the staff inbox so this sign-up can be answered there.
      const summary = [
        `Signed up for ${signupFor.title}.`,
        chosen.length ? `Ways they'd like to help: ${chosen.join(", ")}.` : "",
        note.trim() ? `Note from the volunteer: ${note.trim()}` : "",
      ].filter(Boolean).join("\n\n");
      try {
        await base44.functions.invoke("submitWebsiteMessage", {
          name: name.trim(),
          email: email.trim(),
          category: "volunteer",
          subject: `Volunteer sign-up — ${signupFor.title}`,
          body: summary,
          source: "volunteer-page",
          volunteer_signup_id: created?.id,
          opportunity_title: signupFor.title,
        });
      } catch (err) {
        // The sign-up itself is saved; the inbox thread can be recreated from the sign-up record.
      }

      setSignedUp(true);
      setSignupFor(null);
      setSelections((prev) => { const n = { ...prev }; delete n[signupFor.id]; return n; });
      setTimeout(() => setSignedUp(false), 6000);
    } catch (e) {
      alert("Could not sign up. Please try again.");
    }
    setSubmitting(false);
  };

  const byTheme = (theme) => opportunities.filter((o) => (o.theme || "Serve in Ghana") === theme);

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
            Whether you can join a trip to Ghana, serve remotely, or share your professional skills — there's a place for you here. Browse the areas below and check the specific ways you'd like to help.
          </p>
        </div>
      </section>

      {signedUp && (
        <div className="max-w-2xl mx-auto px-5 sm:px-8 -mt-4 mb-8">
          <div className="rounded-2xl bg-olive/10 border border-olive/25 p-5 text-center animate-fade-in">
            <CheckCircle2 className="w-7 h-7 text-olive mx-auto mb-2" />
            <p className="font-600 text-foreground">Thank you for signing up! We'll be in touch soon.</p>
          </div>
        </div>
      )}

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
            <div className="space-y-14">
              {THEMES.map((theme) => {
                const items = byTheme(theme.key);
                if (items.length === 0) return null;
                return (
                  <div key={theme.key}>
                    <div className="mb-5">
                      <h2 className="font-heading text-2xl sm:text-3xl font-500">{theme.key}</h2>
                      <p className="text-muted-foreground text-sm mt-1">{theme.blurb} · {items.length} opportunit{items.length !== 1 ? "ies" : "y"}</p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      {items.map((o) => (
                        <OpportunityCard
                          key={o.id}
                          o={o}
                          selected={selections[o.id] || []}
                          onToggle={(item) => toggleItem(o.id, item)}
                          onSignup={() => openSignup(o)}
                        />
                      ))}
                    </div>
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
          <div className="rounded-[1.75rem] bg-card border border-border p-6 sm:p-8 max-w-md w-full shadow-2xl max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="font-hand text-accent text-lg">volunteer sign-up</p>
                <h3 className="font-heading text-xl font-600">{signupFor.title}</h3>
              </div>
              <button onClick={() => setSignupFor(null)} className="p-2 rounded-full hover:bg-secondary text-muted-foreground">✕</button>
            </div>
            {(selections[signupFor.id] || []).length > 0 && (
              <div className="mb-4">
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-600 mb-2">You're interested in</p>
                <div className="flex flex-wrap gap-1.5">
                  {(selections[signupFor.id] || []).map((item) => (
                    <span key={item} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent/12 text-accent text-xs font-600">
                      <CheckCircle2 className="w-3 h-3" /> {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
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

function OpportunityCard({ o, selected, onToggle, onSignup }) {
  const dateStr = fmt(o.date);
  const subItems = o.sub_items || [];
  return (
    <div className="rounded-[1.75rem] bg-card border border-border p-6 sm:p-7 flex flex-col">
      <h3 className="font-heading text-xl font-600 mb-1.5">{o.title}</h3>
      <p className="text-muted-foreground text-[15px] leading-relaxed mb-3">{o.short_summary || o.description}</p>
      <div className="space-y-1.5 mb-4 text-sm text-foreground/70">
        {o.location && (
          <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-accent shrink-0" /> {o.location}</p>
        )}
        {dateStr && (
          <p className="flex items-center gap-2"><Calendar className="w-4 h-4 text-accent shrink-0" /> {dateStr}</p>
        )}
      </div>

      {subItems.length > 0 && (
        <div className="mb-5 -mx-1">
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-600 mb-2.5 px-1">Ways you can help (select any)</p>
          <div className="grid grid-cols-1 gap-1.5 max-h-64 overflow-y-auto no-scrollbar px-1">
            {subItems.map((item) => {
              const checked = selected.includes(item);
              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => onToggle(item)}
                  className={`flex items-start gap-2.5 text-left text-sm rounded-xl px-3 py-2 transition-all border ${
                    checked ? "bg-accent/10 border-accent/30 text-foreground" : "bg-secondary/40 border-transparent text-foreground/80 hover:bg-secondary/70"
                  }`}
                >
                  <span className={`mt-0.5 w-4 h-4 rounded-md border-2 shrink-0 grid place-items-center transition-all ${checked ? "bg-accent border-accent" : "border-border"}`}>
                    {checked && <CheckCircle2 className="w-3 h-3 text-accent-foreground" />}
                  </span>
                  <span className="leading-snug">{item}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-auto">
        {subItems.length > 0 && selected.length > 0 && (
          <p className="text-xs text-accent font-600 mb-2.5">{selected.length} selected</p>
        )}
        <button onClick={onSignup} className="btn-warm w-full !py-2.5 !text-sm">
          <Heart className="w-4 h-4" /> Sign Up to Volunteer
        </button>
      </div>
    </div>
  );
}