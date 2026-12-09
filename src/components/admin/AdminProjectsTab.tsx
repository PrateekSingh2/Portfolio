"use client";

import * as React from "react";
import { Plus, Save, Trash2, Loader2, Star } from "lucide-react";
import type { ManagedProject } from "@/lib/portfolioStore";
import { CloudinaryUploader } from "./CloudinaryUploader";

interface AdminProjectsTabProps {
  projects: ManagedProject[];
  setProjects: React.Dispatch<React.SetStateAction<ManagedProject[]>>;
  getIdToken: () => Promise<string | null>;
  onNotify: (type: "success" | "error", msg: string) => void;
}

function createEmptyProject(order: number): ManagedProject {
  return {
    id: `project-${Date.now()}`,
    title: "New Project",
    category: "WebDev",
    featured: false,
    thumbnail:
      "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796756216/portfolio/projects/oloxy16u0uor7y9py6cf.png",
    shortDesc: "",
    description: "",
    challenges: "",
    metrics: "",
    tech: [],
    github: "",
    live: "",
    linkedin: "",
    order,
  };
}

export function AdminProjectsTab({
  projects,
  setProjects,
  getIdToken,
  onNotify,
}: AdminProjectsTabProps) {
  const [selectedId, setSelectedId] = React.useState<string>(
    projects[0]?.id || "",
  );
  const [draft, setDraft] = React.useState<ManagedProject>(
    projects[0] || createEmptyProject(1),
  );
  const [techInput, setTechInput] = React.useState<string>(
    (projects[0]?.tech || []).join(", "),
  );
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const selectProject = (proj: ManagedProject) => {
    setSelectedId(proj.id);
    setDraft({ ...proj });
    setTechInput((proj.tech || []).join(", "));
  };

  const handleNew = () => {
    const fresh = createEmptyProject(projects.length + 1);
    setSelectedId("__new__");
    setDraft(fresh);
    setTechInput("");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = await getIdToken();
      if (!token) {
        onNotify("error", "Authentication expired. Please sign in again.");
        return;
      }

      const payload: ManagedProject = {
        ...draft,
        tech: techInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };

      const res = await fetch("/api/admin/projects", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ project: payload }),
      });

      const data = (await res.json()) as {
        project?: ManagedProject;
        error?: string;
      };
      if (!res.ok || !data.project) {
        onNotify("error", data.error || "Failed to save project.");
        return;
      }

      const saved = data.project;
      setProjects((prev) => {
        const exists = prev.some((p) => p.id === saved.id);
        const updated = exists
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [...prev, saved];
        return updated.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
      });
      setSelectedId(saved.id);
      setDraft(saved);
      onNotify("success", `Saved project "${saved.title}".`);
    } catch {
      onNotify("error", "Network error saving project.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!draft.id || selectedId === "__new__") return;
    if (!confirm(`Delete "${draft.title}" from Firestore?`)) return;

    setDeleting(true);
    try {
      const token = await getIdToken();
      if (!token) return;

      const res = await fetch(
        `/api/admin/projects?id=${encodeURIComponent(draft.id)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        onNotify("error", data.error || "Failed to delete project.");
        return;
      }

      const remaining = projects.filter((p) => p.id !== draft.id);
      setProjects(remaining);
      if (remaining[0]) {
        selectProject(remaining[0]);
      } else {
        handleNew();
      }
      onNotify("success", `Deleted "${draft.title}".`);
    } catch {
      onNotify("error", "Network error deleting project.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Project Selector */}
      <div className="lg:col-span-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">
            Projects ({projects.length})
          </span>
          <button
            type="button"
            onClick={handleNew}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-mono font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>

        <div className="space-y-1.5 max-h-[560px] overflow-y-auto pr-1">
          {projects.map((p) => {
            const active = selectedId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectProject(p)}
                className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-black/[0.1] dark:border-white/[0.1] bg-white/40 dark:bg-white/[0.02] hover:border-primary/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-mono text-muted-foreground">
                    #{p.order ?? "-"} · {p.category}
                  </span>
                  {p.featured && (
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                  )}
                </div>
                <div className="text-xs font-semibold truncate">{p.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Editor */}
      <div className="lg:col-span-8 p-4 sm:p-5 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-white/45 dark:bg-white/[0.02] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-black/[0.08] dark:border-white/[0.09]">
          <div className="font-mono text-xs text-muted-foreground">
            {selectedId === "__new__"
              ? "Creating New Project"
              : `Editing: ${draft.id}`}
          </div>
          <div className="flex items-center gap-2">
            {selectedId !== "__new__" && (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-destructive/30 text-destructive hover:bg-destructive/10 text-xs font-mono font-semibold cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deleting ? "Deleting..." : "Delete"}</span>
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-mono font-semibold cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>{saving ? "Saving..." : "Save Project"}</span>
            </button>
          </div>
        </div>

        <CloudinaryUploader
          label="Thumbnail Image (Cloudinary CDN)"
          value={draft.thumbnail}
          onChange={(url) => setDraft({ ...draft, thumbnail: url })}
          folder="projects"
          getIdToken={getIdToken}
          onNotify={onNotify}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="sm:col-span-2 space-y-1">
            <label className="block text-[11px] uppercase text-muted-foreground">
              Title
            </label>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] uppercase text-muted-foreground">
              Slug / ID
            </label>
            <input
              type="text"
              value={draft.id}
              onChange={(e) => setDraft({ ...draft, id: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="space-y-1">
            <label className="block text-[11px] uppercase text-muted-foreground">
              Category
            </label>
            <select
              value={draft.category}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  category:
                    e.target.value === "AI/ML/DL" ? "AI/ML/DL" : "WebDev",
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-background text-foreground"
            >
              <option value="AI/ML/DL">AI/ML/DL</option>
              <option value="WebDev">WebDev</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] uppercase text-muted-foreground">
              Display Order
            </label>
            <input
              type="number"
              value={draft.order ?? 1}
              onChange={(e) =>
                setDraft({ ...draft, order: Number(e.target.value) || 1 })
              }
              className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03]"
            />
          </div>
          <div className="flex items-end pb-1">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(draft.featured)}
                onChange={(e) =>
                  setDraft({ ...draft, featured: e.target.checked })
                }
                className="w-4 h-4 accent-primary"
              />
              <span className="text-xs font-mono font-semibold">
                Featured Project
              </span>
            </label>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[11px] font-mono uppercase text-muted-foreground">
            Short Summary (Card)
          </label>
          <textarea
            rows={2}
            value={draft.shortDesc}
            onChange={(e) => setDraft({ ...draft, shortDesc: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03] text-xs font-sans"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-[11px] font-mono uppercase text-muted-foreground">
            Architecture Overview (Modal)
          </label>
          <textarea
            rows={3}
            value={draft.description}
            onChange={(e) =>
              setDraft({ ...draft, description: e.target.value })
            }
            className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03] text-xs font-sans"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-[11px] font-mono uppercase text-muted-foreground">
              Engineering Challenges
            </label>
            <textarea
              rows={3}
              value={draft.challenges}
              onChange={(e) =>
                setDraft({ ...draft, challenges: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03] text-xs font-sans"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] font-mono uppercase text-muted-foreground">
              Impact &amp; Metrics
            </label>
            <textarea
              rows={3}
              value={draft.metrics}
              onChange={(e) => setDraft({ ...draft, metrics: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03] text-xs font-sans"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[11px] font-mono uppercase text-muted-foreground">
            Tech Stack (comma separated)
          </label>
          <input
            type="text"
            value={techInput}
            onChange={(e) => setTechInput(e.target.value)}
            placeholder="Next.js, LangGraph, Python, PostgreSQL"
            className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03] text-xs font-mono"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="space-y-1">
            <label className="block text-[11px] uppercase text-muted-foreground">
              Live URL
            </label>
            <input
              type="text"
              value={draft.live}
              onChange={(e) => setDraft({ ...draft, live: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] uppercase text-muted-foreground">
              GitHub URL
            </label>
            <input
              type="text"
              value={draft.github}
              onChange={(e) => setDraft({ ...draft, github: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] uppercase text-muted-foreground">
              LinkedIn Post URL
            </label>
            <input
              type="text"
              value={draft.linkedin || ""}
              onChange={(e) => setDraft({ ...draft, linkedin: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
