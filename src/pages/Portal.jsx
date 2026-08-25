import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Mail, Send, Loader2, PenLine, Image as ImageIcon } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

export default function Portal() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sponsorships, setSponsorships] = useState([]);
  const [letters, setLetters] = useState([]);
  const [updates, setUpdates] = useState({});
  const [children, setChildren] = useState({});
  const [composing, setComposing] = useState(null);
  const [letterBody, setLetterBody] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        const all = await base44.entities.Sponsorship.list("-created_date", 100);
        const mine = all.filter((s) => s.sponsor_email?.toLowerCase() === me.email?.toLowerCase() && s.status !== "ended");
        setSponsorships(mine);

        // fetch children + updates for each
        const childMap = {};
        const updateMap = {};
        for (const s of mine) {
          if (!childMap[s.child_id]) {
            try {
              childMap[s.child_id] = await base44.entities.Child.get(s.child_id);
            } catch (e) {}
          }
          if (!updateMap[s.child_id]) {
            try {
              const ups = await base44.entities.ChildUpdate.list("-created_date", 5, { child_id: s.child_id });
              updateMap[s.child_id] = ups;
            } catch (e) {
              updateMap[s.child_id] = [];
            }
          }
        }
        setChildren(childMap);
        setUpdates(updateMap);

        // fetch letters for my sponsorships
        const allLetters = await base44.entities.Letter.list("-created_date", 200);
        const mineLetters = allLetters.filter((l) => l.sponsor_email?.toLowerCase() === me.email?.toLowerCase());
        setLetters(mineLetters);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const sendLetter = async (sponsorship) => {
    if (!letterBody.trim()) return;
    setSending(true);
    try {
      const created = await base44.entities.Letter.create({
        sponsorship_id: sponsorship.id,
        child_id: sponsorship.child_id,
        sponsor_email: sponsorship.sponsor_email,
        direction: "to_child",
        body: letterBody.trim(),
        status: "pending",
        sent_date: new Date().toISOString(),
      });
      setLetters((prev) => [created, ...prev]);
      setLetterBody("");
      setComposing(null);
    } catch (e) {
      alert("Could not send your letter. Please try again.");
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
      <section className="pt-36 pb-12 paper-grain">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <p className="font-hand text-accent text-2xl mb-2">sponsor portal</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-400 leading-tight">
            Welcome back{user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""}.
          </h1>
          <p className="text-muted-foreground text-lg mt-3">Stay connected with the child(ren) you sponsor.</p>
        </div>
      </section>

      <section className="pb-32">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          {sponsorships.length === 0 ? (
            <div className="text-center py-20 rounded-[1.75rem] bg-secondary/40">
              <Heart className="w-10 h-10 text-accent/50 mx-auto mb-4" />
              <p className="font-heading text-2xl mb-2">You're not sponsoring a child yet.</p>
              <p className="text-muted-foreground mb-6">When you sponsor a child, they'll appear here with updates and a way to write letters.</p>
              <Link to="/children" className="btn-warm">Sponsor a Child</Link>
            </div>
          ) : (
            <div className="space-y-8">
              {sponsorships.map((s) => {
                const child = children[s.child_id];
                const childUpdates = updates[s.child_id] || [];
                const childLetters = letters.filter((l) => l.child_id === s.child_id);
                return (
                  <div key={s.id} className="rounded-[1.75rem] bg-card border border-border overflow-hidden shadow-[0_20px_50px_-25px_rgba(61,31,10,0.3)]">
                    <div className="grid sm:grid-cols-[200px_1fr] gap-0">
                      <div className="aspect-square sm:aspect-auto overflow-hidden">
                        {child ? (
                          <Image src={child.photo_url} alt={child.name} fittingType="fill" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-secondary grid place-items-center">
                            <ImageIcon className="w-8 h-8 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="p-6 sm:p-8">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div>
                            <h2 className="font-heading text-2xl font-600">{child?.name || "Your child"}</h2>
                            {child && <p className="text-muted-foreground text-sm">{child.age} yrs · {child.location} · Dreams of {child.dream}</p>}
                          </div>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-olive/15 text-olive text-xs font-700">
                            <span className="w-2 h-2 rounded-full bg-olive" /> Sponsored
                          </span>
                        </div>

                        {/* latest update */}
                        {childUpdates.length > 0 ? (
                          <div className="mt-5 rounded-2xl bg-secondary/50 p-5 border-l-4 border-accent">
                            <p className="text-xs uppercase tracking-wider text-muted-foreground font-600 mb-1">Latest update</p>
                            <p className="font-600 text-foreground mb-1">{childUpdates[0].title || "News from DEGCA"}</p>
                            <p className="text-[14px] leading-relaxed text-foreground/80">{childUpdates[0].body}</p>
                          </div>
                        ) : (
                          <p className="mt-5 text-muted-foreground text-sm">No updates yet — check back soon for news from {child?.name?.split(" ")[0] || "your child"}.</p>
                        )}

                        {/* letters */}
                        <div className="mt-6">
                          <p className="text-xs uppercase tracking-wider text-muted-foreground font-600 mb-3">Letters</p>
                          {childLetters.length === 0 && composing !== s.id ? (
                            <p className="text-muted-foreground text-sm mb-4">No letters yet. Write the first one below.</p>
                          ) : (
                            <div className="space-y-2.5 mb-4">
                              {childLetters.map((l) => (
                                <div key={l.id} className={`rounded-2xl p-4 text-sm ${l.direction === "to_child" ? "bg-accent/8 border border-accent/20" : "bg-olive/8 border border-olive/20"}`}>
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="font-600 text-xs uppercase tracking-wider text-muted-foreground">
                                      {l.direction === "to_child" ? "You wrote" : child?.name?.split(" ")[0] + " wrote"}
                                    </span>
                                    <span className={`text-xs font-600 ${l.status === "delivered" ? "text-olive" : "text-accent"}`}>
                                      {l.status === "delivered" ? "Delivered" : "In transit"}
                                    </span>
                                  </div>
                                  <p className="text-foreground/85 leading-relaxed whitespace-pre-line">{l.body}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          {composing === s.id ? (
                            <div className="rounded-2xl bg-secondary/40 p-4 border border-border">
                              <textarea
                                value={letterBody}
                                onChange={(e) => setLetterBody(e.target.value)}
                                placeholder={`Write a letter to ${child?.name?.split(" ")[0] || "your child"}…`}
                                rows={4}
                                className="w-full px-4 py-3 rounded-2xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-accent resize-none text-[15px]"
                              />
                              <div className="flex gap-2 mt-3">
                                <button
                                  onClick={() => sendLetter(s)}
                                  disabled={sending || !letterBody.trim()}
                                  className="btn-warm !py-2.5 !px-5 !text-sm disabled:opacity-60"
                                >
                                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                  Send Letter
                                </button>
                                <button onClick={() => { setComposing(null); setLetterBody(""); }} className="btn-outline-warm !py-2.5 !px-5 !text-sm">
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => { setComposing(s.id); setLetterBody(""); }}
                              className="inline-flex items-center gap-2 text-sm font-600 text-accent hover:gap-3 transition-all"
                            >
                              <PenLine className="w-4 h-4" /> Write a letter
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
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