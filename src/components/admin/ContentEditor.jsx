import React, { useEffect, useState, useMemo } from "react";
import { Loader2, RotateCcw, Check, Image as ImageIcon, Link2, Type, AlignLeft, Save } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { CONTENT_PAGES, defaultMap } from "@/lib/contentRegistry";
import { useSiteContent } from "@/hooks/useSiteContent";

export default function ContentEditor() {
  const { refresh } = useSiteContent();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageKey, setPageKey] = useState(CONTENT_PAGES[0].page);
  const [draft, setDraft] = useState({});
  const [draftSeeded, setDraftSeeded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const all = await base44.entities.SiteContent.list("-created_date", 500);
        setRows(all);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const recordBy = useMemo(() => {
    const m = {};
    rows.forEach((r) => { if (r.key) m[r.key] = r; });
    return m;
  }, [rows]);

  const currentValue = (key) => {
    const rec = recordBy[key];
    if (rec && rec.value !== undefined && rec.value !== null && rec.value !== "") return rec.value;
    return defaultMap[key] !== undefined ? defaultMap[key] : "";
  };

  const page = CONTENT_PAGES.find((p) => p.page === pageKey);
  const pageBlocks = useMemo(() => page.groups.flatMap((g) => g.blocks), [page]);

  // Seed draft from saved values once rows are loaded
  useEffect(() => {
    if (!loading && !draftSeeded) {
      const d = {};
      CONTENT_PAGES.forEach((p) => {
        p.groups.forEach((g) => {
          g.blocks.forEach((b) => {
            d[b.key] = currentValue(b.key);
          });
        });
      });
      setDraft(d);
      setDraftSeeded(true);
    }
  }, [loading, draftSeeded]);

  const dirtyKeys = pageBlocks
    .filter((b) => draft[b.key] !== undefined && draft[b.key] !== currentValue(b.key))
    .map((b) => b.key);
  const dirtyCount = dirtyKeys.length;

  const saveAll = async () => {
    if (dirtyCount === 0) return;
    setSaving(true);
    setJustSaved(false);
    try {
      let updatedRows = [...rows];
      for (const key of dirtyKeys) {
        const block = pageBlocks.find((b) => b.key === key);
        const value = draft[key];
        const rec = recordBy[key];
        if (rec) {
          const updated = await base44.entities.SiteContent.update(rec.id, { value });
          updatedRows = updatedRows.map((r) => (r.id === rec.id ? updated : r));
        } else {
          const groupName = page.groups.find((g) => g.blocks.some((b) => b.key === key))?.group || "";
          const created = await base44.entities.SiteContent.create({
            key: block.key,
            page: pageKey,
            group: groupName,
            label: block.label,
            type: block.type,
            value,
          });
          updatedRows = [...updatedRows, created];
        }
      }
      setRows(updatedRows);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 3000);
      refresh();
    } catch (e) {
      alert("Could not save: " + (e.message || "error"));
    }
    setSaving(false);
  };

  const reset = async (block) => {
    const rec = recordBy[block.key];
    if (!rec) return;
    if (!confirm("Reset this to the default?")) return;
    try {
      await base44.entities.SiteContent.delete(rec.id);
      setRows((rs) => rs.filter((r) => r.id !== rec.id));
      setDraft((d) => ({ ...d, [block.key]: defaultMap[block.key] !== undefined ? defaultMap[block.key] : "" }));
      refresh();
    } catch (e) {
      alert("Could not reset.");
    }
  };

  const isOverridden = (key) => !!recordBy[key];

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

      <p className="text-muted-foreground text-xs mb-4 max-w-2xl leading-relaxed">
        Tip: wrap words in *asterisks* for italics (e.g. *Kingdom*). Edit any fields below, then click Save Changes to publish them live across the site instantly.
      </p>

      {/* Save bar */}
      <div className="flex items-center justify-between gap-4 mb-6 sticky top-20 z-10 bg-background/90 backdrop-blur rounded-2xl px-5 py-3 border border-border">
        <p className="text-sm">
          {dirtyCount > 0 ? (
            <span className="text-accent font-600">{dirtyCount} unsaved change{dirtyCount !== 1 ? "s" : ""} on this page</span>
          ) : justSaved ? (
            <span className="text-olive font-600 flex items-center gap-1.5"><Check className="w-4 h-4" /> Changes published — live now!</span>
          ) : (
            <span className="text-muted-foreground">All changes published</span>
          )}
        </p>
        <button onClick={saveAll} disabled={saving || dirtyCount === 0} className="btn-warm !py-2.5 !px-6 !text-sm disabled:opacity-50">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Changes
        </button>
      </div>

      <div className="space-y-8">
        {page.groups.map((g) => (
          <div key={g.group} className="rounded-[1.5rem] bg-card border border-border p-6 sm:p-7">
            <h3 className="font-heading text-lg font-600 mb-5 text-foreground">{g.group}</h3>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-5">
              {g.blocks.map((b) => (
                <Field
                  key={b.key}
                  block={b}
                  value={draft[b.key] !== undefined ? draft[b.key] : currentValue(b.key)}
                  overridden={isOverridden(b.key)}
                  dirty={dirtyKeys.includes(b.key)}
                  onChange={(v) => setDraft((d) => ({ ...d, [b.key]: v }))}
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

function Field({ block, value, overridden, dirty, onChange, onReset }) {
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
          {overridden && (
            <button onClick={onReset} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1" title="Reset to default">
              <RotateCcw className="w-3.5 h-3.5" /> reset
            </button>
          )}
        </div>
      </div>

      {block.type === "longtext" ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={2}
          className="adm-in resize-y"
        />
      ) : (
        <input
          type={block.type === "number" ? "number" : "text"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="adm-in"
        />
      )}

      {block.type === "image" && value && (
        <div className="mt-2 w-20 h-20 rounded-xl overflow-hidden border border-border bg-secondary">
          <img src={value} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.opacity = 0.2; }} />
        </div>
      )}
      {dirty && <p className="text-[11px] text-accent mt-1">Edited — click Save Changes to publish</p>}
    </div>
  );
}