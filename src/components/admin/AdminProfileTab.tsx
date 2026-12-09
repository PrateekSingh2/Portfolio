"use client";

import * as React from "react";
import { Plus, Trash2, Save, Loader2 } from "lucide-react";
import type { ProfileContent } from "@/lib/portfolioDefaults";
import { renderHighlightedBioText } from "@/lib/bioHighlight";
import { CloudinaryUploader } from "./CloudinaryUploader";

interface AdminProfileTabProps {
  profile: ProfileContent;
  onChange: (next: ProfileContent) => void;
  onSave: () => Promise<void>;
  saving: boolean;
  getIdToken: () => Promise<string | null>;
  onNotify: (type: "success" | "error", msg: string) => void;
}

function FieldInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-white/60 dark:bg-white/[0.03] text-xs font-mono text-foreground focus:outline-none focus:border-primary"
      />
    </div>
  );
}

export function AdminProfileTab({
  profile,
  onChange,
  onSave,
  saving,
  getIdToken,
  onNotify,
}: AdminProfileTabProps) {
  const updateField = <K extends keyof ProfileContent>(
    key: K,
    val: ProfileContent[K],
  ) => {
    onChange({ ...profile, [key]: val });
  };

  return (
    <div className="space-y-6">
      {/* Top Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/[0.1] dark:border-white/[0.1]">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Profile, Contact &amp; About Bio
          </h2>
          <p className="text-xs font-mono text-muted-foreground">
            Updates the hero identity block, spec grid, links, and intro
            summary.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={onSave}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-mono text-xs font-semibold hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Save className="w-3.5 h-3.5" />
          )}
          <span>{saving ? "Saving..." : "Save Profile & Bio"}</span>
        </button>
      </div>

      {/* Identity & Avatar */}
      <div className="p-4 sm:p-5 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-white/40 dark:bg-white/[0.02] space-y-4">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-primary">
          01 {"//"} Identity &amp; Avatar
        </div>

        <CloudinaryUploader
          label="Profile Avatar (Cloudinary CDN or Local Path)"
          value={profile.avatarUrl}
          onChange={(url) => updateField("avatarUrl", url)}
          folder="profile"
          getIdToken={getIdToken}
          onNotify={onNotify}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FieldInput
            label="Full Name"
            value={profile.name}
            onChange={(v) => updateField("name", v)}
          />
          <FieldInput
            label="Availability Badge"
            value={profile.availabilityLabel}
            onChange={(v) => updateField("availabilityLabel", v)}
          />
          <FieldInput
            label="Role Label"
            value={profile.roleLabel}
            onChange={(v) => updateField("roleLabel", v)}
          />
          <FieldInput
            label="Company / Handle"
            value={profile.companyName}
            onChange={(v) => updateField("companyName", v)}
          />
          <FieldInput
            label="Company URL"
            value={profile.companyUrl}
            onChange={(v) => updateField("companyUrl", v)}
          />
          <FieldInput
            label="Education Summary"
            value={profile.educationSummary}
            onChange={(v) => updateField("educationSummary", v)}
          />
        </div>
      </div>

      {/* Contact & Links */}
      <div className="p-4 sm:p-5 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-white/40 dark:bg-white/[0.02] space-y-4">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-primary">
          02 {"//"} Contact, Location &amp; Links
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FieldInput
            label="Email"
            value={profile.email}
            onChange={(v) => updateField("email", v)}
          />
          <FieldInput
            label="Phone Number"
            value={profile.phone}
            onChange={(v) => updateField("phone", v)}
          />
          <FieldInput
            label="Display Location"
            value={profile.location}
            onChange={(v) => updateField("location", v)}
          />
          <FieldInput
            label="Google Maps Search Query"
            value={profile.mapQuery}
            onChange={(v) => updateField("mapQuery", v)}
          />
          <FieldInput
            label="GitHub URL"
            value={profile.githubUrl}
            onChange={(v) => updateField("githubUrl", v)}
          />
          <FieldInput
            label="LinkedIn URL"
            value={profile.linkedinUrl}
            onChange={(v) => updateField("linkedinUrl", v)}
          />
          <div className="sm:col-span-2">
            <FieldInput
              label="Resume URL"
              value={profile.resumeUrl}
              onChange={(v) => updateField("resumeUrl", v)}
            />
          </div>
        </div>
      </div>

      {/* Sliding Hero Titles */}
      <div className="p-4 sm:p-5 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-white/40 dark:bg-white/[0.02] space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-primary">
            03 {"//"} Rotating Hero Titles
          </div>
          <button
            type="button"
            onClick={() => updateField("titles", [...profile.titles, ""])}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-black/15 dark:border-white/15 hover:border-primary text-xs font-mono cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add Title
          </button>
        </div>

        <div className="space-y-2">
          {profile.titles.map((title, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  const next = [...profile.titles];
                  next[idx] = e.target.value;
                  updateField("titles", next);
                }}
                className="flex-1 px-3 py-1.5 rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-white/60 dark:bg-white/[0.03] text-xs font-mono"
              />
              <button
                type="button"
                onClick={() =>
                  updateField(
                    "titles",
                    profile.titles.filter((_, i) => i !== idx),
                  )
                }
                className="p-1.5 rounded-lg border border-black/10 dark:border-white/10 text-muted-foreground hover:text-destructive cursor-pointer"
                aria-label="Remove title"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Live Rendered Bio Preview */}
        <div className="pt-3 border-t border-black/[0.08] dark:border-white/[0.08] space-y-2">
          <div className="text-[10.5px] font-mono uppercase tracking-wider text-muted-foreground">
            Live Highlight Preview
          </div>
          <div className="p-3.5 rounded-lg border border-black/[0.08] dark:border-white/[0.08] bg-background/60 text-xs text-muted-foreground leading-relaxed space-y-2">
            <p className="text-foreground/85">
              {renderHighlightedBioText(profile.bioParagraph)}
            </p>
            <ul className="space-y-1.5">
              {profile.bioBullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary/70 shrink-0 mt-1.5" />
                  <span>{renderHighlightedBioText(b)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bio Paragraph & Proof-of-Work Bullets */}
      <div className="p-4 sm:p-5 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-white/40 dark:bg-white/[0.02] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-primary">
            04 {"//"} About Intro &amp; Proof of Work
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-muted-foreground">
            <span className="px-1.5 py-0.5 rounded bg-black/[0.04] dark:bg-white/[0.05] border border-black/10 dark:border-white/10">
              <code>**pill**</code> →{" "}
              <span className="font-semibold text-primary bg-primary/[0.08] px-1 rounded">
                highlight pill
              </span>
            </span>
            <span className="px-1.5 py-0.5 rounded bg-black/[0.04] dark:bg-white/[0.05] border border-black/10 dark:border-white/10">
              <code>`keyword`</code> →{" "}
              <span className="font-semibold text-foreground">
                bold keyword
              </span>
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
            Lead Paragraph
          </label>
          <textarea
            rows={3}
            value={profile.bioParagraph}
            onChange={(e) => updateField("bioParagraph", e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-white/60 dark:bg-white/[0.03] text-xs font-sans leading-relaxed focus:outline-none focus:border-primary"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
              Proof-of-Work Highlights
            </label>
            <button
              type="button"
              onClick={() =>
                updateField("bioBullets", [...profile.bioBullets, ""])
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-black/15 dark:border-white/15 hover:border-primary text-xs font-mono cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Bullet
            </button>
          </div>

          {profile.bioBullets.map((bullet, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <textarea
                rows={2}
                value={bullet}
                onChange={(e) => {
                  const next = [...profile.bioBullets];
                  next[idx] = e.target.value;
                  updateField("bioBullets", next);
                }}
                className="flex-1 px-3 py-2 rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-white/60 dark:bg-white/[0.03] text-xs font-sans leading-relaxed focus:outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() =>
                  updateField(
                    "bioBullets",
                    profile.bioBullets.filter((_, i) => i !== idx),
                  )
                }
                className="p-2 rounded-lg border border-black/10 dark:border-white/10 text-muted-foreground hover:text-destructive cursor-pointer mt-0.5"
                aria-label="Remove bullet"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Live Rendered Bio Preview */}
        <div className="pt-3 border-t border-black/[0.08] dark:border-white/[0.08] space-y-2">
          <div className="text-[10.5px] font-mono uppercase tracking-wider text-muted-foreground">
            Live Highlight Preview
          </div>
          <div className="p-3.5 rounded-lg border border-black/[0.08] dark:border-white/[0.08] bg-background/60 text-xs text-muted-foreground leading-relaxed space-y-2">
            <p className="text-foreground/85">
              {renderHighlightedBioText(profile.bioParagraph)}
            </p>
            <ul className="space-y-1.5">
              {profile.bioBullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary/70 shrink-0 mt-1.5" />
                  <span>{renderHighlightedBioText(b)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
