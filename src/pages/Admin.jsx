import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, ShieldAlert, LayoutDashboard, Gift, Sparkles, Mail, Baby, TrendingUp, UserPlus, Newspaper, Images } from "lucide-react";
import { base44 } from "@/api/base44Client";
import GiftManager from "@/components/admin/GiftManager";
import StoryManager from "@/components/admin/StoryManager";
import ChildManager from "@/components/admin/ChildManager";
import ChildUpdateManager from "@/components/admin/ChildUpdateManager";
import ChildProgressManager from "@/components/admin/ChildProgressManager";
import LetterManager from "@/components/admin/LetterManager";
import LeadManager from "@/components/admin/LeadManager";
import BlogManager from "@/components/admin/BlogManager";
import GalleryManager from "@/components/admin/GalleryManager";
import PrayerManager from "@/components/admin/PrayerManager";
import VolunteerManager from "@/components/admin/VolunteerManager";
import UpdateRequestManager from "@/components/admin/UpdateRequestManager";
import ContentEditor from "@/components/admin/ContentEditor";
import NewsletterManager from "@/components/admin/NewsletterManager";
import { FileText, Heart, Users, Bell, Mail as MailIcon, UserCog, FileCheck, ShieldCheck, Lock, Inbox as InboxIcon, MessagesSquare } from "lucide-react";
import TeamManager from "@/components/admin/TeamManager";
import DraftApprovals from "@/components/admin/DraftApprovals";
import SecurityActivity from "@/components/admin/SecurityActivity";
import TeamSecurityPanel from "@/components/admin/TeamSecurityPanel";
import InboxManager from "@/components/admin/InboxManager";
import PenPalManager from "@/components/admin/PenPalManager";
import AccountingManager from "@/components/admin/AccountingManager";
import ReportingManager from "@/components/admin/ReportingManager";
import ThankYouManager from "@/components/admin/ThankYouManager";
import CampaignManager from "@/components/admin/CampaignManager";
import ReadinessManager from "@/components/admin/readiness/ReadinessManager";
import DataAccessManager from "@/components/admin/dataaccess/DataAccessManager";
import { Calculator, FileSpreadsheet, HeartHandshake, ClipboardCheck, Database, Megaphone } from "lucide-react";

const ALL_TABS = [
  { k: "inbox", label: "Inbox", icon: InboxIcon, comp: InboxManager, adminOnly: true },
  { k: "penpals", label: "PenPal Matches", icon: MessagesSquare, comp: PenPalManager, adminOnly: true },
  { k: "accounting", label: "Accounting", icon: Calculator, comp: AccountingManager, adminOnly: true },
  { k: "reporting", label: "Reporting", icon: FileSpreadsheet, comp: ReportingManager, adminOnly: true },
  { k: "thankyou", label: "Thank You", icon: HeartHandshake, comp: ThankYouManager, adminOnly: true },
  { k: "campaigns", label: "Campaigns", icon: Megaphone, comp: CampaignManager, adminOnly: true },
  { k: "readiness", label: "Readiness Plan", icon: ClipboardCheck, comp: ReadinessManager, adminOnly: true },
  { k: "data", label: "Data & Access", icon: Database, comp: DataAccessManager, adminOnly: true },
  { k: "content", label: "Content Editor", icon: FileText, comp: ContentEditor },
  { k: "newsletter", label: "Newsletter", icon: MailIcon, comp: NewsletterManager },
  { k: "children", label: "Children", icon: Baby, comp: ChildManager },
  { k: "gifts", label: "Gift Catalog", icon: Gift, comp: GiftManager },
  { k: "stories", label: "Stories", icon: Sparkles, comp: StoryManager },
  { k: "updates", label: "Child Updates", icon: Baby, comp: ChildUpdateManager },
  { k: "progress", label: "Child Progress", icon: TrendingUp, comp: ChildProgressManager },
  { k: "letters", label: "Letters", icon: Mail, comp: LetterManager },
  { k: "leads", label: "Leads", icon: UserPlus, comp: LeadManager },
  { k: "blog", label: "Blog Posts", icon: Newspaper, comp: BlogManager },
  { k: "gallery", label: "Gallery", icon: Images, comp: GalleryManager },
  { k: "prayers", label: "Prayer Wall", icon: Heart, comp: PrayerManager },
  { k: "volunteer", label: "Volunteer", icon: Users, comp: VolunteerManager },
  { k: "update_requests", label: "Update Requests", icon: Bell, comp: UpdateRequestManager },
  { k: "team", label: "Team", icon: UserCog, comp: TeamManager, adminOnly: true },
  { k: "drafts", label: "Draft Approvals", icon: FileCheck, comp: DraftApprovals, adminOnly: true },
  { k: "security", label: "Security Activity", icon: ShieldCheck, comp: SecurityActivity, adminOnly: true },
  { k: "access", label: "Team Access", icon: Lock, comp: TeamSecurityPanel, adminOnly: true },
];

export default function Admin() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("inbox");

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24 text-center px-6">
        <div>
          <ShieldAlert className="w-12 h-12 text-accent mx-auto mb-4" />
          <h1 className="font-heading text-3xl mb-3">Admins only</h1>
          <p className="text-muted-foreground mb-6 max-w-md">
            This dashboard manages the live website, donor records, and team access, so it stays with administrators. Team members work in the project workspace and send content drafts here for review.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            {user?.role === "marketing" && <Link to="/team" className="btn-warm">Go to team workspace</Link>}
            <Link to="/" className="btn-outline-warm">Back home</Link>
          </div>
        </div>
      </div>
    );
  }

  const TABS = ALL_TABS.filter((t) => !t.adminOnly || user?.role === "admin");

  // If current tab is not accessible, reset to first available
  const validTab = TABS.some((t) => t.k === tab) ? tab : TABS[0]?.k;
  const Active = TABS.find((t) => t.k === validTab)?.comp;

  return (
    <div className="bg-background min-h-screen">
      <section className="pt-32 pb-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <p className="font-hand text-accent text-2xl mb-1">admin</p>
          <h1 className="font-heading text-4xl font-400 leading-tight flex items-center gap-3">
            <LayoutDashboard className="w-8 h-8 text-accent" /> DEGCA Dashboard
          </h1>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-32">
        <div className="flex flex-wrap gap-2 mb-8 border-b border-border pb-4">
          {TABS.map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-600 transition-all ${
                validTab === t.k ? "bg-accent text-accent-foreground" : "bg-secondary text-foreground hover:bg-secondary/70"
              }`}
            >
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>
        {Active && <Active />}
      </div>
    </div>
  );
}