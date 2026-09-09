import React, { useEffect, useState } from "react";
import { TrendingUp, GraduationCap, Heart, Award, Target, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

function fmt(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function ChildProgressSection({ childId }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const all = await base44.entities.ChildProgress.filter({ child_id: childId }, "-recorded_date", 20);
        setRecords(all);
      } catch (e) {}
      setLoading(false);
    })();
  }, [childId]);

  if (loading) {
    return (
      <div className="mb-10 flex items-center gap-2 text-muted-foreground text-sm">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading progress…
      </div>
    );
  }

  if (records.length === 0) return null;

  const latest = records[0];

  return (
    <div className="mb-10">
      <div className="flex items-center gap-2 mb-5">
        <TrendingUp className="w-5 h-5 text-accent" />
        <h2 className="font-heading text-2xl font-600">Progress & Growth</h2>
      </div>

      {/* Latest snapshot */}
      <div className="rounded-[1.5rem] bg-card border border-border p-6 mb-5 shadow-[0_15px_40px_-20px_rgba(61,31,10,0.25)]">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {latest.grade_level && (
            <ProgressStat icon={GraduationCap} label="Current grade" value={latest.grade_level} />
          )}
          {latest.health_status && (
            <ProgressStat icon={Heart} label="Health" value={latest.health_status} />
          )}
          {latest.goal && (
            <ProgressStat icon={Target} label="Current goal" value={latest.goal} />
          )}
          {latest.achievement && (
            <ProgressStat icon={Award} label="Latest achievement" value={latest.achievement} accent />
          )}
        </div>
        {latest.academic_note && (
          <p className="text-[14px] text-foreground/70 leading-relaxed mt-4 pt-4 border-t border-border">
            {latest.academic_note}
          </p>
        )}
      </div>

      {/* History timeline */}
      {records.length > 1 && (
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-600 mb-3">Progress over time</p>
          <div className="space-y-2.5">
            {records.map((r, i) => (
              <div
                key={r.id}
                className={`rounded-xl p-4 text-sm ${i === 0 ? "bg-accent/8 border border-accent/20" : "bg-secondary/40"}`}
              >
                <p className="text-xs text-muted-foreground font-600 mb-1.5">{fmt(r.recorded_date)}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
                  {r.grade_level && <span>Grade: <span className="font-700">{r.grade_level}</span></span>}
                  {r.health_status && <span>Health: <span className="font-700">{r.health_status}</span></span>}
                  {r.goal && <span>Goal: <span className="font-600">{r.goal}</span></span>}
                </div>
                {r.achievement && (
                  <p className="text-[13px] text-accent font-600 mt-1 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> {r.achievement}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ProgressStat({ icon: Icon, label, value, accent }) {
  return (
    <div className="text-center sm:text-left">
      <span className={`inline-flex items-center justify-center w-9 h-9 rounded-xl mb-2 ${accent ? "bg-accent/15 text-accent" : "bg-olive/12 text-olive"}`}>
        <Icon className="w-4.5 h-4.5" />
      </span>
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="font-600 text-sm mt-0.5">{value}</p>
    </div>
  );
}