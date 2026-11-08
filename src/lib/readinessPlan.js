// The organizational readiness plan. This file is the canonical content:
// phases, actions, why each one matters, and how completion is verified.
// Tracking state (status, owner, due date, notes, approvals) lives in the
// ReadinessItem entity, keyed by `slug`.

export const PHASES = [
  {
    id: 1,
    key: "safeguarding",
    name: "Safeguarding & Privacy",
    blurb:
      "Know exactly what sensitive data lives where, restrict who can reach it, and decide how long it is kept.",
    accent: "bg-olive/15 text-olive",
  },
  {
    id: 2,
    key: "donations",
    name: "Donation Operations",
    blurb:
      "Make every dollar traceable from Stripe through the ledger to the receipt, with a staff process for exceptions.",
    accent: "bg-accent/15 text-accent",
  },
  {
    id: 3,
    key: "reliability",
    name: "Operational Reliability",
    blurb:
      "Protect the records and automations the organization cannot afford to lose, and notice failures early.",
    accent: "bg-secondary text-foreground",
  },
  {
    id: 4,
    key: "accessibility",
    name: "Accessibility & Mobile",
    blurb:
      "Make the public site and the giving journey usable by keyboard, screen reader, and small screens.",
    accent: "bg-secondary text-foreground",
  },
  {
    id: 5,
    key: "communications",
    name: "Communications Completion",
    blurb:
      "Finish and verify the two outstanding message flows so nothing stays half-wired.",
    accent: "bg-secondary text-foreground",
  },
];

export const PLAN_ITEMS = [
  // ───────────── Phase 1 · Safeguarding & Privacy ─────────────
  {
    slug: "saf-1",
    phase: 1,
    title: "Inventory and classify sensitive data",
    priority: "high",
    risk: "high",
    why: "You cannot protect what you have not listed. Child profiles, donor contact details, PenPal letters, volunteer sign-ups, and page analytics each carry a different level of sensitivity and a different legal duty.",
    steps: [
      "List every entity holding personal information: Child, ChildUpdate, Story, DonorProfile, Donation, Sponsorship, PenPalMatch, InboxThread, InboxMessage, VolunteerSignup, Letter, PrayerRequest, Lead, PageView.",
      "Mark each as: public by design, donor-only, matched-person-only, or staff-only.",
      "Record the lawful basis and the person responsible for each group.",
    ],
    acceptance: [
      "One written inventory covers all entities and matches what the app actually stores.",
      "Every group has a named data owner on the board.",
    ],
  },
  {
    slug: "saf-2",
    phase: 1,
    title: "Review what child information is public",
    priority: "high",
    risk: "high",
    requiresApproval: true,
    why: "Child profiles, photos, bios, and stories currently read publicly so the site can invite sponsorship. That is a deliberate trade-off that needs an explicit, documented decision rather than a default.",
    steps: [
      "Decide which fields may ever appear publicly: first name only, age band instead of exact age, region instead of community, no school names.",
      "Decide whether full-name portraits are acceptable or whether photos should be limited to non-identifying contexts.",
      "Record the decision, then request the change so field-level or record-level visibility can be applied.",
    ],
    acceptance: [
      "A written visibility standard exists and is signed off by leadership.",
      "Public child pages match the standard exactly.",
    ],
  },
  {
    slug: "saf-3",
    phase: 1,
    title: "Set PenPal message access, review, and retention",
    priority: "high",
    risk: "high",
    requiresApproval: true,
    why: "PenPal letters are correspondence between an adult and a child. Staff review exists in the app, but the rule for who reads what, how long threads are kept, and what happens after a match ends still needs to be written down.",
    steps: [
      "Confirm that no letter reaches a child without staff review, and that the review step cannot be skipped.",
      "Decide a retention period for threads after a match ends or a sponsor lapses.",
      "Decide whether letters are ever exported, and if so, who may hold a copy.",
    ],
    acceptance: [
      "Review-before-delivery is confirmed on a real test letter.",
      "Retention period and export rule are documented and known to staff.",
    ],
  },
  {
    slug: "saf-4",
    phase: 1,
    title: "Set donor information and receipt retention",
    priority: "high",
    risk: "medium",
    requiresApproval: true,
    why: "Donor addresses and giving history are held for tax receipts. The retention period is usually set by charity and tax rules, not by preference, and it should be confirmed rather than assumed.",
    steps: [
      "Confirm the number of years donation records and receipt copies must be kept in your jurisdiction.",
      "Decide when a lapsed donor's contact details are removed while keeping the financial record.",
      "Write down who may see donor contact details versus aggregate giving.",
    ],
    acceptance: [
      "A retention period is recorded with its source (accountant or regulator).",
      "The retention rule is reflected in a yearly housekeeping task.",
    ],
  },
  {
    slug: "saf-5",
    phase: 1,
    title: "Confirm the least-privilege role matrix",
    priority: "high",
    risk: "high",
    requiresApproval: true,
    why: "The app separates admin, marketing, and team roles, but the intended boundary needs a one-page matrix so new staff are granted the minimum and nothing quietly widens.",
    steps: [
      "For each role, list which entities it may read, create, edit, and delete.",
      "Confirm marketing cannot reach donor financial records, safeguarding records, or payment keys.",
      "Confirm team members can only submit drafts and see their own submissions.",
    ],
    acceptance: [
      "A one-page matrix exists and matches the current access rules.",
      "Any mismatch is either fixed or explicitly accepted with a note.",
    ],
  },
  {
    slug: "saf-6",
    phase: 1,
    title: "Verify the public data endpoints leak nothing",
    priority: "high",
    risk: "high",
    why: "Several functions are open to anonymous visitors on purpose: public impact totals, private reply links, and the sitemap. Each must return only what it was designed to return.",
    steps: [
      "Call the public impact function and confirm it returns totals only, never donor rows.",
      "Confirm a private reply link reveals one thread and only that thread.",
      "Confirm the sitemap lists public pages only.",
    ],
    acceptance: [
      "Each public endpoint has been called and its response reviewed.",
      "No endpoint returns names, emails, addresses, or child identifiers it should not.",
    ],
  },
  {
    slug: "saf-7",
    phase: 1,
    title: "Hold consent and photo-release records for minors",
    priority: "medium",
    risk: "high",
    requiresApproval: true,
    why: "Publishing a child's photo or letter without a guardian's documented consent is the single highest-risk exposure for an organization like this.",
    steps: [
      "Decide where signed guardian consent lives and who verifies it before publication.",
      "Add a verification step before any new photo, story, or update is published.",
      "Decide what happens to existing content when consent cannot be located.",
    ],
    acceptance: [
      "Every currently published child photo has a matching consent record, or is removed.",
      "The verification step is written into the publishing routine.",
    ],
  },
  {
    slug: "saf-8",
    phase: 1,
    title: "Keep personal data out of logs and messages",
    priority: "medium",
    risk: "medium",
    why: "Server functions log errors for staff to diagnose. A message body or email address in a log becomes a copy of sensitive data outside the retention rules.",
    steps: [
      "Review the error paths in the payment, inbox, and newsletter functions.",
      "Confirm logs carry record identifiers and outcomes, not letter bodies or addresses.",
      "Ask for any logging that includes personal content to be trimmed.",
    ],
    acceptance: [
      "Function logs reviewed and free of message bodies and contact details.",
    ],
  },
  {
    slug: "saf-9",
    phase: 1,
    title: "Write the staff offboarding and access-removal checklist",
    priority: "high",
    risk: "medium",
    requiresApproval: true,
    why: "Access outlives employment unless someone owns the removal step. This is the most common way safeguarding controls quietly fail.",
    steps: [
      "List every place access is granted: app roles, team invitations, Stripe, hosting, email, file storage.",
      "Name who performs each removal and within how many days.",
      "Log removals in the security activity trail so there is a record.",
    ],
    acceptance: [
      "Checklist covers all access points and is stored where staff can find it.",
      "One removal has been rehearsed and logged.",
    ],
  },

  // ───────────── Phase 2 · Donation Operations ─────────────
  {
    slug: "don-1",
    phase: 2,
    title: "Map the payment path end to end",
    priority: "high",
    risk: "high",
    why: "A gift passes through checkout, Stripe, the webhook, a donation record, a sponsorship record, and possibly a receipt email. Any gap in that chain means money with no record, or a record with no money.",
    steps: [
      "Document each step: checkout session created, payment succeeded, webhook received, donation written, sponsorship activated, receipt sent.",
      "Note which step can fail silently and what the visible symptom would be.",
      "Keep the map with the accounting procedures.",
    ],
    acceptance: [
      "One diagram or list covers the full path for one-time, recurring, gift, and campaign payments.",
      "Each silent failure has a known symptom staff can recognize.",
    ],
  },
  {
    slug: "don-2",
    phase: 2,
    title: "Define recurring gift and failed-payment handling",
    priority: "high",
    risk: "high",
    why: "Monthly sponsorship is the backbone of the program. A card that expires fails quietly, and the child's sponsorship can lapse without anyone noticing.",
    steps: [
      "Confirm how a recurring payment failure appears and who is alerted.",
      "Decide the outreach sequence and when a sponsorship is marked ended.",
      "Decide how a recovered payment is reconciled back to the donor record.",
    ],
    acceptance: [
      "A failing card produces a visible task for staff within one business day.",
      "The lapse and recovery sequence is written down.",
    ],
  },
  {
    slug: "don-3",
    phase: 2,
    title: "Write the refund, dispute, and receipt-correction procedure",
    priority: "high",
    risk: "medium",
    requiresApproval: true,
    why: "Refunds and chargebacks need to change the donation record and, if a receipt was already issued, that receipt must be corrected. Doing this ad hoc creates two versions of the truth.",
    steps: [
      "Decide who is authorized to refund and through which system.",
      "Decide how the donation record is amended and whether a corrected receipt is issued.",
      "Record the policy with the accountant's input.",
    ],
    acceptance: [
      "Refund authority is named and documented.",
      "One test refund was traced from Stripe to the corrected donor ledger.",
    ],
  },
  {
    slug: "don-4",
    phase: 2,
    title: "Run a monthly reconciliation",
    priority: "high",
    risk: "high",
    why: "Comparing Stripe payouts against donation records is the only reliable way to catch missing or duplicated gifts, and it is far easier monthly than at year end.",
    steps: [
      "Each month, export the Stripe payout report and the donation history for the same period.",
      "Match totals and investigate every variance over a small threshold.",
      "Record the reconciliation date and the reviewer's name.",
    ],
    acceptance: [
      "One reconciliation has been completed and signed off.",
      "The monthly task exists with a named owner.",
    ],
  },
  {
    slug: "don-5",
    phase: 2,
    title: "Make payment exceptions visible to staff",
    priority: "medium",
    risk: "medium",
    why: "Webhooks can arrive out of order, be retried, or fail. Without a visible queue, an unmatched payment is only discovered when a donor complains.",
    steps: [
      "Decide how an unmatched or failed payment event becomes a staff-visible item.",
      "Confirm retries cannot create duplicate donation records.",
      "Assign who clears the queue each week.",
    ],
    acceptance: [
      "A deliberately replayed payment event does not create a second donation record.",
      "The exception queue has a named owner and a weekly check.",
    ],
  },
  {
    slug: "don-6",
    phase: 2,
    title: "Fix receipt numbering, EIN, and year-end close",
    priority: "high",
    risk: "medium",
    requiresApproval: true,
    why: "Tax receipts carry legal weight. The organization's legal name, EIN, and the statement that no goods or services were received must be correct on every receipt before the first one goes out.",
    steps: [
      "Enter the organization's legal name, address, and EIN in the receipt settings.",
      "Have the accountant approve the receipt wording, including the goods-and-services statement.",
      "Decide the deadline for issuing annual receipts and who runs the year-end export.",
    ],
    acceptance: [
      "One sample receipt is reviewed and approved by the accountant before any real send.",
      "Year-end close date and owner are recorded.",
    ],
  },
  {
    slug: "don-7",
    phase: 2,
    title: "Agree how fees and cover-fee gifts are recorded",
    priority: "medium",
    risk: "medium",
    requiresApproval: true,
    why: "When a donor covers the processing fee, the gift and the fee are different amounts for accounting purposes even though they arrive as one payment.",
    steps: [
      "Decide whether the ledger records gross or net, and whether cover-fee amounts are split.",
      "Confirm the receipt shows the correct deductible amount.",
      "Record the treatment with the accountant.",
    ],
    acceptance: [
      "One cover-fee donation traced correctly through the ledger and receipt.",
    ],
  },

  // ───────────── Phase 3 · Operational Reliability ─────────────
  {
    slug: "rel-1",
    phase: 3,
    title: "Register critical data and automations",
    priority: "high",
    risk: "high",
    why: "Some records would be a serious loss and some automations would cause embarrassment if they stopped. Naming them turns vague worry into a list with owners.",
    steps: [
      "List critical data: donation and sponsorship history, donor profiles, child records, PenPal correspondence.",
      "List critical automations: payment webhook, receipt emails, newsletter send, birthday and overdue reminders.",
      "Mark what happens to the organization if each stops for a week.",
    ],
    acceptance: [
      "A single register covers all critical data and automations.",
      "Each entry has a named owner.",
    ],
  },
  {
    slug: "rel-2",
    phase: 3,
    title: "Set a backup schedule and custody plan",
    priority: "high",
    risk: "high",
    requiresApproval: true,
    why: "Exports held only by one person, on one laptop, are not a backup. Custody and frequency need to be decided, and financial records especially must survive a lost device.",
    steps: [
      "Decide how often donations, sponsorships, and child records are exported.",
      "Decide where exports live and who besides the administrator can reach them.",
      "Decide how long each backup is kept.",
    ],
    acceptance: [
      "Backup frequency, location, and custodian are documented.",
      "Two named people can produce the latest export on request.",
    ],
  },
  {
    slug: "rel-3",
    phase: 3,
    title: "Give staff visibility into automation failures",
    priority: "high",
    risk: "medium",
    why: "A newsletter that silently fails, or a reminder that stops running, looks identical to nothing happening. Failures need somewhere staff already look.",
    steps: [
      "Confirm each automation records its outcome and last run.",
      "Confirm the security activity view shows failed sensitive actions.",
      "Decide how a failure reaches a person rather than a log.",
    ],
    acceptance: [
      "A deliberately failed send is visible in the staff view.",
      "Staff know where to look when a send is reported missing.",
    ],
  },
  {
    slug: "rel-4",
    phase: 3,
    title: "Agree a monitoring cadence and owner",
    priority: "medium",
    risk: "medium",
    why: "Reliability is a habit, not a feature. A short weekly check catches most problems before a donor or sponsor does.",
    steps: [
      "List the five things worth checking weekly: payments, inbox backlog, failed sends, reminders, backups.",
      "Assign the check to a role, not a name, so it survives staff changes.",
      "Record where the check is logged.",
    ],
    acceptance: [
      "The weekly check exists as a recurring task with a role owner.",
      "Four consecutive weeks have been logged.",
    ],
  },
  {
    slug: "rel-5",
    phase: 3,
    title: "Schedule credential and key rotation",
    priority: "medium",
    risk: "medium",
    requiresApproval: true,
    why: "Payment keys and API keys accumulate unseen access over time. Rotating on a schedule, and after any staff departure, limits how long a leaked key stays useful.",
    steps: [
      "List the keys in use: Stripe, Anthropic, analytics, email sending.",
      "Decide a rotation interval and who holds each key.",
      "Decide the immediate rotation trigger: departure, lost device, suspected exposure.",
    ],
    acceptance: [
      "Rotation interval and holder are recorded per key.",
      "One rotation has been completed successfully without downtime.",
    ],
  },
  {
    slug: "rel-6",
    phase: 3,
    title: "Run a restore drill and sign it off",
    priority: "medium",
    risk: "high",
    why: "An untested backup is an assumption. A restore drill proves the export can actually be read and used when it matters.",
    steps: [
      "Take a fresh export and open it on a machine that did not produce it.",
      "Confirm amounts, dates, and donor identity columns are intact and readable.",
      "Note how long the restore took.",
    ],
    acceptance: [
      "A drill has been completed and timed.",
      "Any gap found is added to this plan as an action.",
    ],
  },

  // ───────────── Phase 4 · Accessibility & Mobile ─────────────
  {
    slug: "a11y-1",
    phase: 4,
    title: "Keyboard and focus pass on the giving journey",
    priority: "high",
    risk: "medium",
    why: "A donor who cannot use a mouse must still be able to choose an amount, enter details, and pay. Focus that disappears or a control that cannot be reached stops the gift entirely.",
    steps: [
      "Tab through sponsorship, catalog, campaign, and donation checkout without touching a mouse.",
      "Confirm every interactive element is reachable and shows a visible focus ring.",
      "Confirm dialogs trap focus and return it when closed.",
    ],
    acceptance: [
      "A full gift can be completed using only the keyboard.",
      "No control is reachable only by hover.",
    ],
  },
  {
    slug: "a11y-2",
    phase: 4,
    title: "Audit contrast in the warm palette",
    priority: "high",
    risk: "medium",
    why: "Soft cream backgrounds with muted brown text read beautifully but can fall below contrast thresholds, especially for older supporters reading small print or receipts.",
    steps: [
      "Check body text, muted captions, and button labels against their backgrounds.",
      "Check form placeholder and helper text in particular.",
      "Raise any pair that falls short, keeping the palette's warmth.",
    ],
    acceptance: [
      "Body and label text meets the standard contrast level sitewide.",
      "Placeholder and helper text remain legible in the donation form.",
    ],
  },
  {
    slug: "a11y-3",
    phase: 4,
    title: "Fix structure, labels, and error messages on forms",
    priority: "high",
    risk: "medium",
    why: "Screen readers depend on real labels and headings. A placeholder is not a label, and an error that only changes border color is invisible to a screen reader.",
    steps: [
      "Confirm every field has an associated label, not just placeholder text.",
      "Confirm errors are announced and describe how to fix the problem.",
      "Confirm headings run in order without skipped levels.",
    ],
    acceptance: [
      "Donation, registration, contact, and volunteer forms pass a screen-reader walkthrough.",
      "Every validation error is readable without seeing the screen.",
    ],
  },
  {
    slug: "a11y-4",
    phase: 4,
    title: "Mobile pass on the journeys that matter",
    priority: "high",
    risk: "medium",
    why: "Most supporters arrive on a phone. A cramped donation form or a table that scrolls sideways loses gifts quietly.",
    steps: [
      "Complete a gift on a small screen end to end.",
      "Check the sponsor portal, PenPal composer, and contact forms on a phone.",
      "Check that no admin table forces horizontal scrolling on a phone.",
    ],
    acceptance: [
      "A gift completes on a small screen without pinch-zoom.",
      "Every public page is readable and operable at phone width.",
    ],
  },
  {
    slug: "a11y-5",
    phase: 4,
    title: "Respect reduced-motion preferences",
    priority: "low",
    risk: "low",
    why: "Animated reveals and floating elements are pleasant for most visitors and genuinely unpleasant for some. The setting is one line of respect.",
    steps: [
      "Confirm entrance animations and floating effects are suppressed when the visitor asks for reduced motion.",
      "Confirm nothing depends on animation to become visible.",
    ],
    acceptance: [
      "With reduced motion enabled, all content is visible and stable.",
    ],
  },

  // ───────────── Phase 5 · Communications Completion ─────────────
  {
    slug: "com-1",
    phase: 5,
    title: "Verify newsletter delivery end to end",
    priority: "high",
    risk: "medium",
    why: "The newsletter send exists but has not been closed out against real subscribers. An issue that reports success while reaching nobody is worse than a visible failure.",
    steps: [
      "Send a test issue to a small, known subscriber list.",
      "Confirm the recipient count matches the real subscriber count.",
      "Confirm the issue records a sent status and date, and that a re-run does not resend.",
    ],
    acceptance: [
      "A test issue arrives, counts match, and status is recorded.",
      "Re-running the same issue does not deliver it twice.",
    ],
  },
  {
    slug: "com-2",
    phase: 5,
    title: "Verify the volunteer reply flow",
    priority: "high",
    risk: "medium",
    why: "Replying to a volunteer should email them, mark the sign-up as answered, and keep the conversation in the staff inbox. If any of those three steps is missing, volunteers wait without knowing it.",
    steps: [
      "Reply to a test sign-up from the admin volunteer view.",
      "Confirm the email arrives, the sign-up shows a responded date, and a matching inbox thread exists.",
      "Confirm a failed send shows an error rather than a false success.",
    ],
    acceptance: [
      "All three side effects occur on one test reply.",
      "A failed send is reported to staff, not swallowed.",
    ],
  },
  {
    slug: "com-3",
    phase: 5,
    title: "Review contact, receipt, and thank-you copy",
    priority: "medium",
    risk: "low",
    why: "Every automated message is a letter from the organization. Confirmation copy, receipt language, and thank-you tone should sound like one voice and set an accurate expectation for a reply.",
    steps: [
      "Read every automated message as a recipient would.",
      "Check the promised response time matches what staff can actually do.",
      "Confirm the organization's name and contact details are correct in all of them.",
    ],
    acceptance: [
      "Each automated message reviewed and signed off.",
      "No message promises a response faster than staff deliver.",
    ],
  },
  {
    slug: "com-4",
    phase: 5,
    title: "Confirm consent and unsubscribe for newsletters",
    priority: "high",
    risk: "high",
    requiresApproval: true,
    why: "Sending a newsletter to someone who never asked for it, or with no way to stop, is both a legal and a reputational problem.",
    steps: [
      "Decide how subscribers give consent and where it is recorded.",
      "Decide how an unsubscribe request is honored and how quickly.",
      "Confirm transactional donor emails stay separate from marketing sends.",
    ],
    acceptance: [
      "Consent source is recorded for every subscriber.",
      "An unsubscribe request takes effect before the next send.",
    ],
  },
  {
    slug: "com-5",
    phase: 5,
    title: "Set PenPal response-time expectations honestly",
    priority: "medium",
    risk: "medium",
    why: "The portal tells PenPals that replies take a couple of weeks. If staff cannot hold that, the portal is mis setting expectations and relationships fade.",
    steps: [
      "Confirm what the portal tells PenPals about timing.",
      "Compare it with actual turnaround measured over a few weeks.",
      "Adjust the wording or the staffing, whichever is wrong.",
    ],
    acceptance: [
      "Promised turnaround matches measured turnaround.",
      "Staff know what happens when the queue runs long.",
    ],
  },
];

export const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

export const STATUS_META = {
  not_started: { label: "Not started", cls: "bg-secondary text-muted-foreground" },
  in_progress: { label: "In progress", cls: "bg-accent/15 text-accent" },
  blocked: { label: "Blocked", cls: "bg-destructive/10 text-destructive" },
  done: { label: "Done", cls: "bg-olive/15 text-olive" },
};

export const APPROVAL_META = {
  not_required: { label: "No approval needed", cls: "bg-secondary text-muted-foreground" },
  needs_approval: { label: "Decision needed", cls: "bg-accent/15 text-accent" },
  approved: { label: "Approved", cls: "bg-olive/15 text-olive" },
  declined: { label: "Declined", cls: "bg-destructive/10 text-destructive" },
};

export const RISK_META = {
  high: { label: "High risk", cls: "text-destructive" },
  medium: { label: "Medium risk", cls: "text-accent" },
  low: { label: "Low risk", cls: "text-muted-foreground" },
};