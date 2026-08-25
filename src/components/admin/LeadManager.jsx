import React, { useEffect, useState } from "react";
import { Trash2, Loader2, Mail, UserPlus } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function LeadManager() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const all = await base44.entities.Lead.list("-created_date", 200);
      setLeads(all);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const remove = async (l) => {
    if (!confirm(`Delete lead from ${l.name}?`)) return;
    try {
      await base44.entities.Lead.delete(l.id);
      load();
    } catch (e) { alert("Could not delete."); }
  };

  if (loading) {
    return <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>;
  }

  if (leads.length === 0) {
    return (
      <div className="text-center py-16 rounded-[1.5rem] bg-secondary/40">
        <UserPlus className="w-10 h-10 text-accent/50 mx-auto mb-3" />
        <p className="font-heading text-xl mb-2">No leads yet.</p>
        <p className="text-muted-foreground text-sm">When the help bot captures a visitor's info, it'll show up here.</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-muted-foreground text-sm mb-5">{leads.length} lead{leads.length !== 1 ? "s" : ""} · captured by the help bot</p>
      <div className="space-y-3">
        {leads.map((l) => (
          <div key={l.id} className="rounded-2xl bg-card border border-border p-5 flex items-start gap-4">
            <span className="grid place-items-center w-10 h-10 rounded-full bg-accent/15 text-accent shrink-0">
              <Mail className="w-5 h-5" />
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="font-600 text-sm">{l.name}</h3>
                <span className="text-xs text-muted-foreground shrink-0">
                  {new Date(l.created_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
              </div>
              <a href={`mailto:${l.email}`} className="text-sm text-accent hover:underline block">{l.email}</a>
              {l.topic && <p className="text-xs text-muted-foreground mt-1.5"><span className="font-600">Interested in:</span> {l.topic}</p>}
              {l.question_snippet && (
                <p className="text-xs text-muted-foreground/80 mt-1 italic line-clamp-2">"{l.question_snippet}"</p>
              )}
            </div>
            <button onClick={() => remove(l)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive shrink-0">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}