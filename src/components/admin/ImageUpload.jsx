import React, { useRef, useState } from "react";
import { Upload, Loader2, Link2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

/**
 * Image field with an upload button + optional manual URL entry.
 * Props: value (string URL), onChange (fn), label (string)
 */
export default function ImageUpload({ value, onChange, label = "Image URL", acceptMedia = false, hideLabel = false }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [showUrl, setShowUrl] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      onChange(file_url);
    } catch (err) {
      alert("Upload failed: " + (err.message || "error"));
    }
    setUploading(false);
    // reset so the same file can be re-selected
    if (fileRef.current) fileRef.current.value = "";
  };

  const isVideo = acceptMedia && value && /\.(mp4|mov|webm|avi|mkv|m4v)$/i.test(value);

  return (
    <div>
      {!hideLabel && (
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-600 text-muted-foreground uppercase tracking-wider">{label}</span>
          <button
            type="button"
            onClick={() => setShowUrl((v) => !v)}
            className="text-xs text-accent hover:underline inline-flex items-center gap-1"
          >
            <Link2 className="w-3 h-3" /> {showUrl ? "Hide URL" : "Paste URL instead"}
          </button>
        </div>
      )}

      <div className="flex gap-2">
        <input
          className="adm-in flex-1"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={showUrl ? "https://…" : ""}
          type={showUrl ? "url" : "text"}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-accent text-accent-foreground text-sm font-600 hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? "Uploading…" : "Upload"}
        </button>
        <input ref={fileRef} type="file" accept={acceptMedia ? "image/*,video/*" : "image/*"} className="hidden" onChange={handleFile} />
      </div>

      {value && (
        <div className="mt-2 rounded-xl overflow-hidden w-24 h-24 bg-secondary border border-border">
          {isVideo ? (
            <video src={value} className="w-full h-full object-cover" muted playsInline />
          ) : (
            <img src={value} alt="Preview" className="w-full h-full object-cover" />
          )}
        </div>
      )}
    </div>
  );
}