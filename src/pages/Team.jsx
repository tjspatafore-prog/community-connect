import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2, ShieldAlert, LayoutDashboard, ClipboardList, BarChart3, FileText, PenLine, TrendingUp, Globe, CheckSquare, FileCheck, Target, Building2 } from "lucide-react";
import MarketingItemManager from "@/components/team/MarketingItemManager";
import WeeklyKPIManager from "@/components/team/WeeklyKPIManager";
import AnalyticsDashboard from "@/components/team/AnalyticsDashboard";
import GoogleAnalyticsDashboard from "@/components/team/GoogleAnalyticsDashboard";
import RequirementManager from "@/components/team/RequirementManager";
import DeliverableManager from "@/components/team/DeliverableManager";
import WeeklyMetricManager from "@/components/team/WeeklyMetricManager";
import PartnerOutreachManager from "@/components/team/PartnerOutreachManager";
import ContentDraftStudio from "@/components/team/ContentDraftStudio";

const TABS = [
  { k: "drafts", label: "Content Drafts", icon: PenLine, comp: ContentDraftStudio },
  { k: "analytics", label: "Site Analytics", icon: TrendingUp, comp: AnalyticsDashboard },
  { k: "ga", label: "Google Analytics", icon: Globe, comp: GoogleAnalyticsDashboard },
  { k: "plans", label: "Plans & Deliverables", icon: ClipboardList, comp: MarketingItemManager },
  { k: "kpis", label: "Weekly KPIs", icon: BarChart3, comp: WeeklyKPIManager },
  { k: "requirements", label: "Requirements", icon: CheckSquare, comp: RequirementManager },
  { k: "deliverables", label: "Content Approvals", icon: FileCheck, comp: DeliverableManager },
  { k: "metrics", label: "Weekly Metrics", icon: Target, comp: WeeklyMetricManager },
  { k: "partners", label: "Partners & Outreach", icon: Building2, comp: PartnerOutreachManager },
];

export default function Team() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("plans");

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

  if (user?.role !== "admin" && user?.role !== "marketing") {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24 text-center px-6">
        <div>
          <ShieldAlert className="w-12 h-12 text-accent mx-auto mb-4" />
          <h1 className="font-heading text-3xl mb-3">Team members only</h1>
          <p className="text-muted-foreground mb-6">This workspace is restricted to DEGCA marketing team members.</p>
          <Link to="/" className="btn-warm">Back home</Link>
        </div>
      </div>
    );
  }

  const Active = TABS.find((t) => t.k === tab)?.comp;

  return (
    <div className="bg-background min-h-screen">
      <section className="pt-32 pb-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <p className="font-hand text-accent text-2xl mb-1">marketing team</p>
          <h1 className="font-heading text-4xl font-400 leading-tight flex items-center gap-3">
            <LayoutDashboard className="w-8 h-8 text-accent" /> Team Workspace
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">Welcome, {user?.full_name || user?.email}. Track analytics, manage project work, and send content drafts to an admin for review.</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-32">
        <div className="flex flex-wrap gap-2 mb-8 border-b border-border pb-4">
          {TABS.map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-600 transition-all ${
                tab === t.k ? "bg-accent text-accent-foreground" : "bg-secondary text-foreground hover:bg-secondary/70"
              }`}
            >
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
          {user?.role === "admin" && (
            <Link to="/admin" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-600 bg-olive/10 text-olive hover:bg-olive/20 transition-all">
              <FileText className="w-4 h-4" /> Manage Website Content
            </Link>
          )}
        </div>
        {Active && <Active user={user} />}
      </div>
    </div>
  );
}