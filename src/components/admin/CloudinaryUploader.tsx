"use client";

import * as React from "react";
import { Upload, Loader2, Image as ImageIcon, Check } from "lucide-react";

interface CloudinaryUploaderProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  getIdToken: () => Promise<string | null>;
  label?: string;
  compact?: boolean;
  onNotify?: (type: "success" | "error", msg: string) => void;
}

export function CloudinaryUploader({
  value,
  onChange,
  folder = "media",
  getIdToken,
  label = "Image URL or Upload to Cloudinary",
  compact = false,
  onNotify,
}: CloudinaryUploaderProps) {
  const [uploading, setUploading] = React.useState(false);
  const [uploadedJustNow, setUploadedJustNow] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const token = await getIdToken();
      if (!token) {
        onNotify?.("error", "Authentication expired. Please sign in again.");
        return;
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        onNotify?.("error", data.error || "Cloudinary upload failed.");
        return;
      }

      onChange(data.url);
      setUploadedJustNow(true);
      setTimeout(() => setUploadedJustNow(false), 2000);
      onNotify?.("success", "Uploaded image to Cloudinary CDN.");
    } catch {
      onNotify?.("error", "Network error during image upload.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      {label && !compact && (
        <label className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
          {label}
        </label>
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        {!compact && (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://res.cloudinary.com/..."
            className="flex-1 px-3 py-2 rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-white/60 dark:bg-white/[0.03] text-xs font-mono text-foreground focus:outline-none focus:border-primary"
          />
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-black/[0.12] dark:border-white/[0.14] bg-primary/10 hover:bg-primary/20 text-primary font-mono text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          {uploading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Uploading...</span>
            </>
          ) : uploadedJustNow ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              <span>Uploaded</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5" />
              <span>{compact ? "Upload Image (CDN)" : "Upload CDN"}</span>
            </>
          )}
        </button>
      </div>

      {!compact && value && (
        <div className="mt-2 flex items-center gap-3 p-2 rounded-lg border border-black/[0.08] dark:border-white/[0.09] bg-black/[0.02] dark:bg-white/[0.02]">
          <div className="w-16 h-10 rounded overflow-hidden border border-black/[0.08] dark:border-white/[0.1] shrink-0 bg-muted/30 flex items-center justify-center">
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 text-[11px] font-mono text-muted-foreground truncate flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 shrink-0 text-primary/70" />
            <span className="truncate">{value}</span>
          </div>
        </div>
      )}
    </div>
  );
}
