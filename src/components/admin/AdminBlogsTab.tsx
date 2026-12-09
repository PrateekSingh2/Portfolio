"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Plus, Save, Trash2, Loader2, Eye, Edit3, Columns } from "lucide-react";
import type { ManagedBlogPost } from "@/lib/portfolioStore";
import { CloudinaryUploader } from "./CloudinaryUploader";

interface AdminBlogsTabProps {
  posts: ManagedBlogPost[];
  setPosts: React.Dispatch<React.SetStateAction<ManagedBlogPost[]>>;
  getIdToken: () => Promise<string | null>;
  onNotify: (type: "success" | "error", msg: string) => void;
}

function createEmptyPost(): ManagedBlogPost {
  const today = new Date().toISOString().slice(0, 10);
  return {
    slug: "",
    title: "New Engineering Article",
    excerpt: "",
    author: "Prateek Singh",
    authorAvatar:
      "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796792595/portfolio/profile/ogjsp9uasepe5bikquur.png",
    publishedAt: today,
    tags: ["Systems"],
    content: "# Introduction\n\nWrite your technical article in Markdown...",
    published: true,
    coverImage: "",
  };
}

export function AdminBlogsTab({
  posts,
  setPosts,
  getIdToken,
  onNotify,
}: AdminBlogsTabProps) {
  const [selectedSlug, setSelectedSlug] = React.useState<string>(
    posts[0]?.slug || "__new__",
  );
  const [draft, setDraft] = React.useState<ManagedBlogPost>(
    posts[0] || createEmptyPost(),
  );
  const [tagsInput, setTagsInput] = React.useState<string>(
    (posts[0]?.tags || []).join(", "),
  );
  const [editorMode, setEditorMode] = React.useState<
    "write" | "preview" | "split"
  >("split");
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const selectPost = (p: ManagedBlogPost) => {
    setSelectedSlug(p.slug);
    setDraft({ ...p });
    setTagsInput((p.tags || []).join(", "));
  };

  const handleNew = () => {
    const fresh = createEmptyPost();
    setSelectedSlug("__new__");
    setDraft(fresh);
    setTagsInput("Systems");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = await getIdToken();
      if (!token) {
        onNotify("error", "Authentication expired. Please sign in again.");
        return;
      }

      const payload: ManagedBlogPost = {
        ...draft,
        tags: tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };

      const res = await fetch("/api/admin/blogs", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ post: payload }),
      });

      const data = (await res.json()) as {
        post?: ManagedBlogPost;
        error?: string;
      };
      if (!res.ok || !data.post) {
        onNotify("error", data.error || "Failed to save blog post.");
        return;
      }

      const saved = data.post;
      setPosts((prev) => {
        const exists = prev.some((p) => p.slug === saved.slug);
        return exists
          ? prev.map((p) => (p.slug === saved.slug ? saved : p))
          : [saved, ...prev];
      });
      setSelectedSlug(saved.slug);
      setDraft(saved);
      onNotify("success", `Saved article "${saved.title}".`);
    } catch {
      onNotify("error", "Network error saving article.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!draft.slug || selectedSlug === "__new__") return;
    if (!confirm(`Delete "${draft.title}" from Firestore?`)) return;

    setDeleting(true);
    try {
      const token = await getIdToken();
      if (!token) return;

      const res = await fetch(
        `/api/admin/blogs?slug=${encodeURIComponent(draft.slug)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        onNotify("error", data.error || "Failed to delete article.");
        return;
      }

      const remaining = posts.filter((p) => p.slug !== draft.slug);
      setPosts(remaining);
      if (remaining[0]) {
        selectPost(remaining[0]);
      } else {
        handleNew();
      }
      onNotify("success", `Deleted "${draft.title}".`);
    } catch {
      onNotify("error", "Network error deleting article.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Article Selector */}
      <div className="lg:col-span-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">
            Articles ({posts.length})
          </span>
          <button
            type="button"
            onClick={handleNew}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-mono font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>

        <div className="space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
          {posts.map((p) => {
            const active = selectedSlug === p.slug;
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => selectPost(p)}
                className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-black/[0.1] dark:border-white/[0.1] bg-white/40 dark:bg-white/[0.02] hover:border-primary/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {p.publishedAt}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      p.published !== false
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {p.published !== false ? "Published" : "Draft"}
                  </span>
                </div>
                <div className="text-xs font-semibold line-clamp-2">
                  {p.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Markdown Studio */}
      <div className="lg:col-span-8 p-4 sm:p-5 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-white/45 dark:bg-white/[0.02] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-black/[0.08] dark:border-white/[0.09]">
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs font-mono cursor-pointer">
              <input
                type="checkbox"
                checked={draft.published !== false}
                onChange={(e) =>
                  setDraft({ ...draft, published: e.target.checked })
                }
                className="w-4 h-4 accent-primary"
              />
              <span className="font-semibold">Published</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            {selectedSlug !== "__new__" && (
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
              <span>{saving ? "Saving..." : "Save Article"}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          <div className="space-y-1">
            <label className="block text-[11px] uppercase text-muted-foreground">
              Article Title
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
              URL Slug (auto if blank)
            </label>
            <input
              type="text"
              value={draft.slug}
              onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
              placeholder="e.g. distributed-locks-in-redis"
              className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] uppercase text-muted-foreground">
              Published Date
            </label>
            <input
              type="text"
              value={draft.publishedAt}
              onChange={(e) =>
                setDraft({ ...draft, publishedAt: e.target.value })
              }
              placeholder="YYYY-MM-DD"
              className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[11px] uppercase text-muted-foreground">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03]"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[11px] font-mono uppercase text-muted-foreground">
            Excerpt / SEO Summary
          </label>
          <textarea
            rows={2}
            value={draft.excerpt}
            onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-black/12 dark:border-white/12 bg-white/60 dark:bg-white/[0.03] text-xs font-sans"
          />
        </div>

        {/* Markdown Editor Toolbar + Cloudinary Inline Image Upload */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="inline-flex items-center p-1 rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] text-xs font-mono">
            <button
              type="button"
              onClick={() => setEditorMode("write")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded cursor-pointer ${
                editorMode === "write"
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-muted-foreground"
              }`}
            >
              <Edit3 className="w-3 h-3" /> Write
            </button>
            <button
              type="button"
              onClick={() => setEditorMode("split")}
              className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded cursor-pointer ${
                editorMode === "split"
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-muted-foreground"
              }`}
            >
              <Columns className="w-3 h-3" /> Split
            </button>
            <button
              type="button"
              onClick={() => setEditorMode("preview")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded cursor-pointer ${
                editorMode === "preview"
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-muted-foreground"
              }`}
            >
              <Eye className="w-3 h-3" /> Preview
            </button>
          </div>

          <CloudinaryUploader
            compact
            value=""
            folder="blogs"
            getIdToken={getIdToken}
            onNotify={onNotify}
            onChange={(url) =>
              setDraft((prev) => ({
                ...prev,
                content: `${prev.content}\n\n![Article image](${url})\n`,
              }))
            }
          />
        </div>

        {/* Markdown Split / Write / Preview Area */}
        <div
          className={`grid gap-3 ${
            editorMode === "split"
              ? "grid-cols-1 md:grid-cols-2"
              : "grid-cols-1"
          }`}
        >
          {(editorMode === "write" || editorMode === "split") && (
            <textarea
              rows={16}
              value={draft.content}
              onChange={(e) => setDraft({ ...draft, content: e.target.value })}
              className="w-full p-3 rounded-lg border border-black/12 dark:border-white/12 bg-white/70 dark:bg-[#090d16]/80 text-xs font-mono leading-relaxed focus:outline-none focus:border-primary"
              placeholder="# Heading..."
            />
          )}

          {(editorMode === "preview" || editorMode === "split") && (
            <div className="p-4 rounded-lg border border-black/12 dark:border-white/12 bg-white/70 dark:bg-[#090d16]/60 max-h-[380px] overflow-y-auto prose prose-sm dark:prose-invert max-w-none text-xs sm:text-sm">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {draft.content || "*Nothing to preview yet.*"}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
