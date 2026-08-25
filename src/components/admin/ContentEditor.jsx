import React, { useEffect, useState, useMemo } from "react";
import { Loader2, RotateCcw, Check, Image as ImageIcon, Link2, Type, AlignLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { CONTENT_PAGES, defaultMap } from "@/lib/contentRegistry";

export default function ContentEditor() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageKey, setPageKey] = useState(CONTENT_PAGES[0].page);
  const [dirty, setDirty] = useState({}); // key -> true if changed since save
  const [savedKey, setSavedKey] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const all = await base44.entities.SiteContent.list("-created_date", 500);
        setRows(all);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  // key -> record id (if an override record exists)
  const recordBy = useMemo(() => {
    const m = {};
    rows.forEach((r) => { if (r.key) m[r.key] = r; });
    return m;
  }, [rows]);

  const page = CONTENT_PAGES.find((p) => p.page === pageKey);

  const currentValue = (key) => {
    const rec = recordBy[key];
    if (rec && rec.value !== undefined && rec.value !== null && rec.value !== "") return rec.value;
    return defaultMap[key] !== undefined ? defaultMap[key] : "";
  };

  const isOverridden = (key) => !!recordBy[key];

  const save = async (block, value) => {
    const rec = recordBy[block.key];
    try {
      if (rec) {
        await base44.entities.SiteContent.update(rec.id, { value });
        setRows((rs) => rs.map((r) => (r.id === rec.id ? { ...r, value } : r)));
      } else {
        const created = await base44.entities.SiteContent.create({
          key: block.key,
          page: block.page,
          group: block.group,
          label: block.label,
          type: block.type,
          value,
        });
        setRows((rs) => [...rs, created]);
      }
      setSavedKey(block.key);
      setDirty((d) => ({ ...d, [block.key]: false }));
      setTimeout(() => setSavedKey((k) => (k === block.key ? null : k)), 1500);
    } catch (e) {
      alert("Could not save: " + (e.message || "error"));
    }
  };

  const reset = async (block) => {
    const rec = recordBy[block.key];
    if (!rec) return;
    if (!confirm("Reset this to the default?")) return;
    try {
      await base44.entities.SiteContent.delete(rec.id);
      setRows((rs) => rs.filter((r) => r.id !== rec.id));
    } catch (e) {
      alert("Could not reset.");
    }
  };

  if (loading) {
    return <div className="py-20 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>;
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-5 flex-wrap">
        {CONTENT_PAGES.map((p) => (
          <button
            key={p.page}
            onClick={() => setPageKey(p.page)}
            className={`px-4 py-2 rounded-full text-sm font-600 transition-all ${
              pageKey === p.page ? "bg-accent text-accent-foreground shadow" : "bg-secondary text-foreground hover:bg-secondary/70"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <p className="text-muted-foreground text-xs mb-6 max-w-2xl leading-relaxed">
        Tip: in any text field, wrap words in *asterisks* to make them italic (e.g. *Kingdom*), and press Enter for a line break. Changes go live for every visitor instantly.
      </p>

      <div className="space-y-8">
        {page.groups.map((g) => (
          <div key={g.group} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-7">
            <h3 className="font-heading text-lg font-600 mb-5 text-foreground">{g.group}</h3>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-5">
              {g.blocks.map((b) => (
                <Field
                  key={b.key}
                  block={b}
                  value={currentValue(b.key)}
                  overridden={isOverridden(b.key)}
                  dirty={!!dirty[b.key]}
                  saved={savedKey === b.key}
                  onChange={(v) => setDirty((d) => ({ ...d, [b.key]: true }))}
                  onSave={(v) => save(b, v)}
                  onReset={() => reset(b)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Field({ block, value, overridden, dirty, saved, onChange, onSave, onReset }) {
  const [local, setLocal] = useState(value);

  // Keep local in sync when the stored value changes externally (e.g. after save/reset).
  useEffect(() => { setLocal(value); }, [value]);

  const commit = () => {
    if (local === value) { onChange(local); return; }
    onSave(local);
  };

  const typeIcon = {
    text: Type, longtext: AlignLeft, image: ImageIcon, link: Link2, number: Type,
  }[block.type] || Type;

  const Icon = typeIcon;

  return (
    <div className={block.type === "longtext" ? "sm:col-span-2" : ""}>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-600 text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Icon className="w-3.5 h-3.5" /> {block.label}
        </label>
        <div className="flex items-center gap-2">
          {saved && <span className="text-xs text-olive font-600 flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Saved</span>}
          {overridden && (
            <button onClick={onReset} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1" title="Reset to default">
              <RotateCcw className="w-3.5 h-3.5" /> reset
            </button>
          )}
        </div>
      </div>

      {block.type === "longtext" ? (
        <textarea
          value={local}
          onChange={(e) => { setLocal(e.target.value); onChange(e.target.value); }}
          onBlur={commit}
          rows={2}
          className="adm-in resize-y"
        />
      ) : (
        <input
          type={block.type === "number" ? "number" : "text"}
          value={local}
          onChange={(e) => { setLocal(e.target.value); onChange(e.target.value); }}
          onBlur={commit}
          className="adm-in"
        />
      )}

      {block.type === "image" && local && (
        <div className="mt-2 w-20 h-20 rounded-xl overflow-hidden border border-border bg-secondary">
          <img src={local} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.opacity = 0.2; }} />
        </div>
      )}
      {dirty && !saved && <p className="text-[11px] text-accent mt-1">Unsaved — click away to save.</p>}
    </div>
  );
}