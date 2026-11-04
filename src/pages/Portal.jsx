import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart, Send, Loader2, PenLine, Image as ImageIcon, Receipt, CreditCard,
  Cake, TrendingUp, Star, Mail, Sparkles, Clock, HelpCircle, Bell, CheckCircle2, MessageSquare,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import ShareButton from "@/components/ShareButton";
import AnnualReceipt from "@/components/AnnualReceipt";
import SponsorTimeline from "@/components/SponsorTimeline";
import PortalTutorial, { shouldShowTutorial, dismissTutorial } from "@/components/PortalTutorial";
import { formatCurrency } from "@/lib/impact";

function monthsSince(dateStr) {
  if (!dateStr) return 0;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 0;
  return Math.max(0, Math.round((Date.now() - d.getTime()) / (30.44 * 86400000)));
}

function daysUntilBirthday(birthday) {
  if (!birthday) return null;
  const bday = new Date(birthday);
  if (isNaN(bday.getTime())) return null;
  const now = new Date();
  const next = new Date(now.getFullYear(), bday.getMonth(), bday.getDate());
  if (next < now) next.setFullYear(now.getFullYear() + 1);
  return Math.ceil((next.getTime() - now.getTime()) / 86400000);
}

export default function Portal() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sponsorships, setSponsorships] = useState([]);
  const [letters, setLetters] = useState([]);
  const [updates, setUpdates] = useState({});
  const [progress, setProgress] = useState({});
  const [children, setChildren] = useState({});
  const [donations, setDonations] = useState([]);
  const [composing, setComposing] = useState(null);
  const [letterBody, setLetterBody] = useState("");
  const [sending, setSending] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [billingBusy, setBillingBusy] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [requestingFor, setRequestingFor] = useState(null);
  const [requestMessage, setRequestMessage] = useState("");
  const [requestSending, setRequestSending] = useState(false);
  const [requestSent, setRequestSent] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        const [all, allLetters, allDonations] = await Promise.all([
          base44.entities.Sponsorship.list("-created_date", 100),
          base44.entities.Letter.list("-created_date", 200),
          base44.entities.Donation.list("-created_date", 500),
        ]);
        const mine = all.filter((s) => s.sponsor_email?.toLowerCase() === me.email?.toLowerCase() && s.status !== "ended");
        setSponsorships(mine);
        setLetters(allLetters.filter((l) => l.sponsor_email?.toLowerCase() === me.email?.toLowerCase()));
        setDonations(allDonations.filter((d) => d.donor_email?.toLowerCase() === me.email?.toLowerCase()));

        const childMap = {};
        const updateMap = {};
        const progressMap = {};
        for (const s of mine) {
          if (!childMap[s.child_id]) {
            try { childMap[s.child_id] = await base44.entities.Child.get(s.child_id); } catch (e) {}
          }
          if (!updateMap[s.child_id]) {
            try { updateMap[s.child_id] = await base44.entities.ChildUpdate.filter({ child_id: s.child_id }, "-created_date", 20); } catch (e) { updateMap[s.child_id] = []; }
          }
          if (!progressMap[s.child_id]) {
            try { progressMap[s.child_id] = await base44.entities.ChildProgress.filter({ child_id: s.child_id }, "-recorded_date", 10); } catch (e) { progressMap[s.child_id] = []; }
          }
        }
        setChildren(childMap);
        setUpdates(updateMap);
        setProgress(progressMap);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!loading && sponsorships.length > 0 && shouldShowTutorial()) {
      setShowTutorial(true);
    }
  }, [loading, sponsorships]);

  const sendLetter = async (sponsorship, category = "general") => {
    if (!letterBody.trim()) return;
    setSending(true);
    try {
      const created = await base44.entities.Letter.create({
        sponsorship_id: sponsorship.id,
        child_id: sponsorship.child_id,
        sponsor_email: user?.email || sponsorship.sponsor_email,
        direction: "to_child",
        body: letterBody.trim(),
        status: "pending",
        sent_date: new Date().toISOString(),
        category,
      });
      setLetters((prev) => [created, ...prev]);
      setLetterBody("");
      setComposing(null);
    } catch (e) {
      alert("Could not send your letter. Please try again.");
    }
    setSending(false);
  };

  const submitUpdateRequest = async (sponsorship) => {
    setRequestSending(true);
    try {
      await base44.entities.UpdateRequest.create({
        child_id: sponsorship.child_id,
        sponsor_email: sponsorship.sponsor_email,
        sponsor_name: user?.full_name || "",
        message: requestMessage.trim(),
        status: "pending",
      });
      setRequestSent(sponsorship.id);
      setRequestMessage("");
      setRequestingFor(null);
      setTimeout(() => setRequestSent(null), 5000);
    } catch (e) {
      alert("Could not send your request. Please try again.");
    }
    setRequestSending(false);
  };

  const openBillingPortal = async () => {
    setBillingBusy(true);
    try {
      const res = await base44.functions.invoke("createBillingPortalSession", {
        email: user.email,
        return_url: window.location.origin + "/portal",
      });
      const url = res?.data?.url;
      if (url) window.location.href = url;
      else throw new Error("No url");
    } catch (e) {
      alert("Could not open the billing portal. Please try again later.");
    }
    setBillingBusy(false);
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
        <div className="max-w-5xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-hand text-accent text-2xl mb-2">sponsor portal</p>
            <h1 className="font-heading text-4xl sm:text-5xl font-400 leading-tight">
              Welcome back{user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""}.
            </h1>
            <p className="text-muted-foreground text-lg mt-3">Stay connected with the child(ren) you sponsor.</p>
          </div>
          <div className="flex gap-2 self-start sm:self-end">
            {sponsorships.length > 0 && (
              <button
                onClick={() => { dismissTutorial(); setShowTutorial(true); }}
                className="btn-outline-warm !py-2.5 !px-5 !text-sm"
              >
                <HelpCircle className="w-4 h-4" /> Take the tour
              </button>
            )}
            <Link to="/penpal" className="btn-outline-warm !py-2.5 !px-5 !text-sm">
              <MessageSquare className="w-4 h-4" /> PenPal portal
            </Link>
            <button onClick={() => setShowReceipt(true)} className="btn-outline-warm !py-2.5 !px-5 !text-sm">
              <Receipt className="w-4 h-4" /> Annual giving summary
            </button>
          </div>
        </div>
      </section>

      <section className="pb-32">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          {sponsorships.length === 0 ? (
            <div className="text-center py-20 rounded-[1.75rem] bg-secondary/40">
              <Heart className="w-10 h-10 text-accent/50 mx-auto mb-4" />
              <p className="font-heading text-2xl mb-2">You're not sponsoring a child yet.</p>
              <p className="text-muted-foreground mb-6">When you sponsor a child, they'll appear here with updates, progress, and a way to write letters.</p>
              <Link to="/children" className="btn-warm">Sponsor a Child</Link>
            </div>
          ) : (
            <div className="space-y-8">
              {sponsorships.map((s) => {
                const child = children[s.child_id];
                const childUpdates = updates[s.child_id] || [];
                const childProgress = progress[s.child_id] || [];
                const childLetters = letters.filter((l) => l.child_id === s.child_id);
                const totalContributed = donations.filter((d) => d.child_id === s.child_id).reduce((sum, d) => sum + (d.amount || 0), 0);
                const duration = monthsSince(s.started_date);
                const bdayDays = child ? daysUntilBirthday(child.birthday) : null;
                const latest = childUpdates[0];
                const milestones = childUpdates.filter((u) => u.is_milestone);

                return (
                  <div key={s.id} className="rounded-[1.75rem] bg-card border border-border overflow-hidden shadow-[0_20px_50px_-25px_rgba(61,31,10,0.3)]">
                    <div className="grid sm:grid-cols-[200px_1fr] gap-0">
                      <div className="aspect-square sm:aspect-auto overflow-hidden relative">
                        {child ? (
                          <Image src={child.photo_url} alt={child.name} fittingType="fill" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-secondary grid place-items-center"><ImageIcon className="w-8 h-8 text-muted-foreground" /></div>
                        )}
                        {bdayDays !== null && bdayDays <= 30 && (
                          <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background/90 text-accent text-xs font-700 backdrop-blur-sm">
                            <Cake className="w-3.5 h-3.5" /> {bdayDays === 0 ? "Birthday today!" : `Birthday in ${bdayDays}d`}
                          </div>
                        )}
                      </div>

                      <div className="p-6 sm:p-8">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div>
                            <h2 className="font-heading text-2xl font-600">{child?.name || "Your child"}</h2>
                            {child && <p className="text-muted-foreground text-sm">{child.age} yrs · {child.location} · Dreams of {child.dream}</p>}
                          </div>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-olive/15 text-olive text-xs font-700 shrink-0">
                            <span className="w-2 h-2 rounded-full bg-olive" /> Sponsored
                          </span>
                        </div>

                        {/* Impact dashboard */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
                          <Stat label="Sponsoring" value={`${duration}mo`} icon={Clock} />
                          <Stat label="Contributed" value={formatCurrency(totalContributed)} icon={Heart} />
                          <Stat label="Updates" value={childUpdates.length} icon={Sparkles} />
                          <Stat label="Milestones" value={milestones.length} icon={Star} />
                        </div>

                        <SponsorTimeline
                          updates={childUpdates}
                          progress={childProgress}
                          onPrayerClick={() => { setComposing(s.id); setLetterBody(""); }}
                        />

                        {/* Letters */}
                        <div className="mt-6">
                          <p className="text-xs uppercase tracking-wider text-muted-foreground font-600 mb-3">Letters</p>
                          {childLetters.length === 0 && composing !== s.id ? (
                            <p className="text-muted-foreground text-sm mb-4">No letters yet. Write the first one below.</p>
                          ) : (
                            <div className="space-y-2.5 mb-4 max-h-72 overflow-y-auto no-scrollbar">
                              {childLetters.map((l) => (
                                <div key={l.id} className={`rounded-2xl p-4 text-sm ${l.direction === "to_child" ? "bg-accent/8 border border-accent/20" : "bg-olive/8 border border-olive/20"}`}>
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="font-600 text-xs uppercase tracking-wider text-muted-foreground">
                                      {l.direction === "to_child" ? "You wrote" : child?.name?.split(" ")[0] + " wrote"}
                                      {l.category === "prayer" && <span className="ml-2 text-olive">· prayer</span>}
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
                                <button onClick={() => sendLetter(s, latest?.prayer_request ? "prayer" : "general")} disabled={sending || !letterBody.trim()} className="btn-warm !py-2.5 !px-5 !text-sm disabled:opacity-60">
                                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send Letter
                                </button>
                                <button onClick={() => { setComposing(null); setLetterBody(""); }} className="btn-outline-warm !py-2.5 !px-5 !text-sm">Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <button onClick={() => { setComposing(s.id); setLetterBody(""); }} className="inline-flex items-center gap-2 text-sm font-600 text-accent hover:gap-3 transition-all">
                              <PenLine className="w-4 h-4" /> Write a letter
                            </button>
                          )}
                        </div>

                        {/* Request an update */}
                        <div className="mt-6">
                          {requestSent === s.id ? (
                            <div className="rounded-2xl bg-olive/10 border border-olive/25 p-4 text-center animate-fade-in">
                              <CheckCircle2 className="w-6 h-6 text-olive mx-auto mb-2" />
                              <p className="font-600 text-sm text-foreground">Your request has been sent to our team.</p>
                              <p className="text-xs text-muted-foreground mt-1">We'll post an update for {child?.name?.split(" ")[0] || "your child"} soon.</p>
                            </div>
                          ) : requestingFor === s.id ? (
                            <div className="rounded-2xl bg-secondary/40 p-4 border border-border">
                              <p className="text-xs uppercase tracking-wider text-muted-foreground font-600 mb-2 flex items-center gap-1.5">
                                <Bell className="w-3.5 h-3.5" /> Request an update for {child?.name?.split(" ")[0] || "your child"}
                              </p>
                              <textarea
                                value={requestMessage}
                                onChange={(e) => setRequestMessage(e.target.value)}
                                placeholder="Anything specific you'd like to hear about? (optional)"
                                rows={2}
                                className="w-full px-4 py-3 rounded-2xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-accent resize-none text-[15px] mb-3"
                              />
                              <div className="flex gap-2">
                                <button onClick={() => submitUpdateRequest(s)} disabled={requestSending} className="btn-warm !py-2.5 !px-5 !text-sm disabled:opacity-60">
                                  {requestSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bell className="w-4 h-4" />} Send Request
                                </button>
                                <button onClick={() => { setRequestingFor(null); setRequestMessage(""); }} className="btn-outline-warm !py-2.5 !px-5 !text-sm">Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <button onClick={() => { setRequestingFor(s.id); setRequestMessage(""); }} className="inline-flex items-center gap-2 text-sm font-600 text-accent hover:gap-3 transition-all">
                              <Bell className="w-4 h-4" /> Ask for a child update
                            </button>
                          )}
                        </div>

                        {/* Actions: share + manage subscription */}
                        <div className="mt-6 pt-5 border-t border-border flex flex-wrap items-center gap-3">
                          <ShareButton child={child || { id: s.child_id, name: "my child", location: "", dream: "" }} />
                          {s.stripe_subscription_id && (
                            <button onClick={openBillingPortal} disabled={billingBusy} className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-600 bg-secondary text-foreground hover:bg-accent hover:text-accent-foreground transition-all disabled:opacity-60">
                              <CreditCard className="w-4 h-4" /> {billingBusy ? "Opening…" : "Manage subscription"}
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

      {showReceipt && user && (
        <AnnualReceipt email={user.email} sponsorName={user.full_name} onClose={() => setShowReceipt(false)} />
      )}

      {showTutorial && <PortalTutorial onClose={() => setShowTutorial(false)} />}
    </div>
  );
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="rounded-2xl bg-secondary/40 p-3 text-center">
      <Icon className="w-4 h-4 text-accent mx-auto mb-1" />
      <div className="font-heading text-lg font-700 leading-none">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">{label}</div>
    </div>
  );
}