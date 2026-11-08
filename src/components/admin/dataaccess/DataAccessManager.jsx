import React, { useState } from "react";
import { ShieldCheck, Activity, Clock, Database } from "lucide-react";
import SafeguardingAudit from "./SafeguardingAudit";
import AccessMatrix from "./AccessMatrix";
import RetentionCard from "./RetentionCard";
import BackupCard from "./BackupCard";

const SECTIONS = [
  { k: "audit", label: "Check", icon: ShieldCheck, comp: SafeguardingAudit },
  { k: "access", label: "Who can see what", icon: Activity, comp: AccessMatrix },
  { k: "retention", label: "Retention", icon: Clock, comp: RetentionCard },
  { k: "backup", label: "Backup", icon: Database, comp: BackupCard },
];

export default function DataAccessManager() {
  const [section, setSection] = useState("audit");
  const Active = SECTIONS.find((s) => s.k === section)?.comp || SafeguardingAudit;

  return (
    <div>
      <div className="mb-5 max-w-2xl">
        <h2 className="font-heading text-2xl font-600">Data &amp; access</h2>
        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
          The working parts of the safeguarding and reliability phases: verify what the public can reach, read the access
          boundaries, clear data you no longer need, and keep a copy of the records that matter.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {SECTIONS.map((s) => (
          <button
            key={s.k}
            onClick={() => setSection(s.k)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-600 transition-all ${
              section === s.k ? "bg-accent text-accent-foreground" : "bg-secondary text-foreground hover:bg-secondary/70"
            }`}
          >
            <s.icon className="w-4 h-4" /> {s.label}
          </button>
        ))}
      </div>

      <Active />
    </div>
  );
}