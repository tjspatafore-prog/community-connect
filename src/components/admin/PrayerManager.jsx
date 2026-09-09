import React, { useEffect, useState } from "react";
import { Check, X, Trash2, Loader2, Heart, Clock, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

function fmt(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function PrayerManager() {
  const [prayers, setPrayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.PrayerRequest.list("-posted_date", 200);
      setPrayers(all);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (p, status) => {
    try {
      await base44.entities.PrayerRequest.update(p.id, { status });
      load();
    } catch (e) { alert("Could not update prayer request."); }
  };

  const remove = async (p) => {
    if (!confirm("Delete this prayer request?")) return;
    try { await base44.entities.PrayerRequest.delete(p.id); load(); } catch (e) { alert("Could not delete."); }
  };

  const filtered = prayers.filter((p) => filter === "all" || p.status === filter);
  const counts = {
    pending: prayers.filter((p) => p.status === "pending").length,
    approved: prayers.filter((p) => p.status === "approved").length,
    rejected: prayers.filter((p) => p.status === "rejected").length,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-muted-foreground text-sm">{counts.pending} pending · {counts.approved} approved · {counts.rejected} rejected</p>
        <div className="flex gap-1.5">
          {["pending", "approved", "rejected", "all"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-600 capitalize transition-colors ${
                filter === f ? "bg-accent text-accent-foreground" : "bg-secondary text-foreground hover:bg-secondary/70"
              }`}
            >
              {f} {counts[f] !== undefined ? `(${counts[f]})` : ""}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
          <Heart className="w-9 h-9 text-accent/50 mx-auto mb-3" />
          <p className="font-heading text-xl mb-2">No {filter !== "all" ? filter : ""} prayers.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => (
            <div key={p.id} className="rounded-2xl bg-card border border-border p-4 flex items-start gap-4">
              <div className="grid place-items-center w-10 h-10 rounded-full bg-accent/12 text-accent text-sm font-700 shrink-0">
                {(p.author_name || "A")[0].toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-600 text-sm">{p.author_name || "Anonymous"}</p>
                  <span className="text-xs text-muted-foreground">· {fmt(p.posted_date)}</span>
                  {p.status === "pending" && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-700 uppercase"><Clock className="w-2.5 h-2.5" /> Pending</span>}
                  {p.status === "approved" && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-olive/15 text-olive text-[10px] font-700 uppercase"><CheckCircle2 className="w-2.5 h-2.5" /> Approved</span>}
                  {p.status === "rejected" && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-700 uppercase">Rejected</span>}
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed mb-2">{p.body}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1"><Heart className="w-3 h-3" /> {p.prayer_count || 0} praying</p>
              </div>
              <div className="flex gap-1 shrink-0">
                {p.status !== "approved" && (
                  <button onClick={() => updateStatus(p, "approved")} title="Approve" className="p-2 rounded-lg hover:bg-olive/10 text-olive"><Check className="w-4 h-4" /></button>
                )}
                {p.status !== "rejected" && (
                  <button onClick={() => updateStatus(p, "rejected")} title="Reject" className="p-2 rounded-lg hover:bg-secondary text-muted-foreground"><X className="w-4 h-4" /></button>
                )}
                <button onClick={() => remove(p)} title="Delete" className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}