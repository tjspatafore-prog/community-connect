import React from "react";
import { Globe, Lock, Users } from "lucide-react";

// What each store of personal data allows, so the boundary can be read at a
// glance instead of inferred from code. These mirror the live access rules.

const GROUPS = [
  {
    key: "public",
    title: "Public by design",
    icon: Globe,
    note: "Reachable without signing in — this is what the website is made of.",
    rows: [
      ["Child profiles", "Anyone", "Admins", "Names, photos, birthdays. The visibility standard is a Phase 1 decision."],
      ["Child updates", "Anyone", "Admins", "Includes letter text and prayer needs. Flagged by the check above until a sponsor link is stored on each update."],
      ["Stories, gifts, campaigns, opportunities, blog, gallery", "Anyone", "Admins", "No personal data beyond what is published."],
      ["Prayer wall requests", "Anyone (and anyone may submit)", "Admins", "Personal requests published on purpose; remove on request."],
    ],
  },
  {
    key: "personal",
    title: "Personal data",
    icon: Lock,
    note: "Only the person it belongs to, plus administrators.",
    rows: [
      ["Donation records", "The donor (by email) and admins", "Admins", "Giving history; now carries Stripe identifiers and refund state."],
      ["Donor profiles", "Admins only", "Admins", "Postal address and phone used for tax receipts."],
      ["Sponsorships", "The sponsor and admins", "Admins", "Links a sponsor to a child."],
      ["Sponsor letters", "The sponsor and admins", "Sponsor may send, admins edit", "Correspondence with a child."],
      ["PenPal matches", "The matched PenPal and admins", "Admins", "Adult-to-child pairing."],
    ],
  },
  {
    key: "staff",
    title: "Staff conversations",
    icon: Users,
    note: "The person who wrote in, plus staff.",
    rows: [
      ["Inbox conversations and messages", "The contact (by email) and admins", "Admins", "PenPal letters wait in review before they reach a child."],
      ["Volunteer sign-ups", "Admins", "Admins", "Anyone may submit; only staff can read."],
      ["Website leads", "Admins", "Admins", "Captured by the help bot."],
      ["Content drafts", "The submitter and admins", "Submitters create, admins approve", "Team workspace submissions."],
      ["Readiness plan", "Admins", "Admins", "Internal policy tracking."],
      ["Page views", "Admins and marketing", "Admins", "Anonymous; cleared after 13 months."],
    ],
  },
];

export default function AccessMatrix() {
  return (
    <div className="space-y-4">
      {GROUPS.map((group) => (
        <section key={group.key} className="rounded-2xl bg-card border border-border p-5">
          <div className="flex items-start gap-2.5 mb-4">
            <group.icon className="w-4 h-4 text-accent mt-0.5 shrink-0" />
            <div>
              <h3 className="font-heading text-lg font-600">{group.title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{group.note}</p>
            </div>
          </div>
          <div className="space-y-2">
            {group.rows.map(([name, read, write, note]) => (
              <div key={name} className="rounded-xl bg-secondary/40 p-3.5">
                <p className="text-sm font-600 leading-snug">{name}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-[11px]">
                  <span className="text-muted-foreground"><span className="font-700 uppercase tracking-wide">Read:</span> {read}</span>
                  <span className="text-muted-foreground"><span className="font-700 uppercase tracking-wide">Write:</span> {write}</span>
                </div>
                <p className="text-[11px] text-muted-foreground/90 mt-1.5 leading-relaxed">{note}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        Every rule is enforced by the database, not just hidden in the interface. If a row above stops matching what
        staff can actually see, the rule has drifted and should be fixed rather than documented around.
      </p>
    </div>
  );
}