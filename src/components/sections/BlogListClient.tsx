"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  Tag,
  X,
  FileText,
  Eye,
  SlidersHorizontal,
  ChevronDown,
  Check,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { startNavigationProgress } from "@/components/ui/NavigationProgress";
import { Footer } from "@/components/layout/Footer";
import { Spotlight } from "@/components/ui/Spotlight";
import type { ManagedBlogPost } from "@/lib/portfolioStore";
import {
  FullScreenBand,
  HatchedSeparator,
  SectionHeaderBand,
  WidthDimensionRule,
} from "@/components/ui/ArchitecturalLayout";

const DEFAULT_PROFILE_AVATAR_URL =
  "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796792595/portfolio/profile/ogjsp9uasepe5bikquur.png";

export function BlogListClient({
  initialPosts,
  profileAvatarUrl,
}: {
  initialPosts: ManagedBlogPost[];
  profileAvatarUrl?: string;
}) {
  const router = useRouter();
  const [posts] = React.useState<ManagedBlogPost[]>(initialPosts);
  const [activeTag, setActiveTag] = React.useState<string>("ALL");
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [viewsMap, setViewsMap] = React.useState<Record<string, number>>({});
  const filterMenuRef = React.useRef<HTMLDivElement>(null);

  // Command Palette Popup Modal State
  const [openSearch, setOpenSearch] = React.useState(false);
  const [modalSearch, setModalSearch] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [expandedTags, setExpandedTags] = React.useState<
    Record<string, boolean>
  >({});
  const [expandedExcerpts, setExpandedExcerpts] = React.useState<
    Record<string, boolean>
  >({});
  const [navigatingSlug, setNavigatingSlug] = React.useState<string | null>(
    null,
  );

  const openArticle = React.useCallback(
    (slug: string) => {
      const target = `/blog/${slug}`;
      setNavigatingSlug(slug);
      startNavigationProgress(target);
      router.push(target);
    },
    [router],
  );

  // Warm the Next.js router cache for the top articles so clicks feel instant
  React.useEffect(() => {
    posts.slice(0, 4).forEach((post) => {
      router.prefetch(`/blog/${post.slug}`);
    });
  }, [posts, router]);

  const modalInputRef = React.useRef<HTMLInputElement>(null);
  const itemRefs = React.useRef<(HTMLDivElement | null)[]>([]);

  const toggleExcerpt = (slug: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setExpandedExcerpts((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  // Fetch live article view counts
  React.useEffect(() => {
    let active = true;
    fetch("/api/blog/views")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { views?: Record<string, number> } | null) => {
        if (active && data?.views) {
          setViewsMap(data.views);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Close filter menu on outside click or Escape
  React.useEffect(() => {
    if (!filterOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        filterMenuRef.current &&
        !filterMenuRef.current.contains(e.target as Node)
      ) {
        setFilterOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFilterOpen(false);
    };
    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [filterOpen]);

  // Derive topic filter list with counts from all articles
  const topicFilters = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) {
      for (const t of p.tags || []) {
        const clean = t.trim();
        if (clean) counts.set(clean, (counts.get(clean) || 0) + 1);
      }
    }
    return [
      { label: "ALL", count: posts.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({
        label,
        count,
      })),
    ];
  }, [posts]);

  const filteredPosts = React.useMemo(() => {
    if (activeTag === "ALL") return posts;
    return posts.filter((p) =>
      p.tags?.some((t) => t.toLowerCase() === activeTag.toLowerCase()),
    );
  }, [posts, activeTag]);

  const totalViews = React.useMemo(() => {
    return posts.reduce((acc, p) => acc + (viewsMap[p.slug] || 0), 0);
  }, [posts, viewsMap]);

  const toggleTags = (slug: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setExpandedTags((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const closeModal = React.useCallback(() => {
    setOpenSearch(false);
    setModalSearch("");
    setSelectedIndex(0);
  }, []);

  // Global Ctrl + K / Cmd + K keyboard listener
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpenSearch((prev) => {
          if (prev) {
            setModalSearch("");
            setSelectedIndex(0);
          }
          return !prev;
        });
      }
      if (e.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeModal]);

  // Auto focus search input when modal opens
  React.useEffect(() => {
    if (openSearch) {
      const timer = setTimeout(() => {
        modalInputRef.current?.focus();
        modalInputRef.current?.select();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [openSearch]);

  // Filter posts in modal search
  const modalFilteredPosts = React.useMemo(() => {
    const q = modalSearch.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (post) =>
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags?.some((t) => t.toLowerCase().includes(q)) ||
        post.author.toLowerCase().includes(q),
    );
  }, [posts, modalSearch]);

  // Auto-scroll selected item into view when navigating with Arrow keys
  React.useEffect(() => {
    if (itemRefs.current[selectedIndex]) {
      itemRefs.current[selectedIndex]?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [selectedIndex]);

  // Keyboard navigation within the search dialog
  const handleModalKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev < modalFilteredPosts.length - 1 ? prev + 1 : 0,
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev > 0 ? prev - 1 : modalFilteredPosts.length - 1,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const selected = modalFilteredPosts[selectedIndex];
      if (selected) {
        setOpenSearch(false);
        openArticle(selected.slug);
      }
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-foreground relative overflow-hidden flex flex-col justify-between font-sans transition-colors duration-300">
      <Spotlight />

      <main className="w-full pt-[68px] relative z-10 flex-grow">
        <WidthDimensionRule />

        {/* Enclosed Page Heading + Ctrl K Search Trigger */}
        <SectionHeaderBand
          title="Blog Posts"
          as="h1"
          borderTop
          rightSlot={
            <button
              type="button"
              onClick={() => setOpenSearch(true)}
              className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg border border-black/[0.09] dark:border-white/[0.11] bg-white/[0.08] dark:bg-white/[0.03] backdrop-blur-xs hover:border-primary/40 hover:bg-white/[0.16] dark:hover:bg-white/[0.06] text-xs font-mono text-muted-foreground hover:text-foreground transition-all cursor-pointer shadow-2xs group"
              title="Search blog posts (Ctrl + K)"
            >
              <Search className="w-3.5 h-3.5 group-hover:text-primary transition-colors shrink-0" />
              <span className="hidden sm:inline text-muted-foreground">
                Search articles...
              </span>
              <span className="inline sm:hidden">Search</span>
              <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-black/10 dark:border-white/10 bg-black/[0.04] dark:bg-white/[0.06] text-[10px] text-muted-foreground font-mono">
                Ctrl K
              </kbd>
            </button>
          }
        />

        {/* Enclosed Topic Filter Dropdown & Telemetry Band */}
        <FullScreenBand>
          <div className="px-3.5 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            {/* Left: Single Merged Filter Dropdown */}
            <div
              className="flex items-center gap-2 relative"
              ref={filterMenuRef}
            >
              <button
                type="button"
                onClick={() => setFilterOpen((prev) => !prev)}
                aria-expanded={filterOpen}
                aria-haspopup="listbox"
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all cursor-pointer ${
                  activeTag !== "ALL" || filterOpen
                    ? "border-primary/40 bg-primary/[0.08] text-foreground"
                    : "border-black/[0.09] dark:border-white/[0.11] bg-white/[0.08] dark:bg-white/[0.03] backdrop-blur-xs text-muted-foreground hover:text-foreground hover:border-black/25 dark:hover:border-white/25"
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="text-muted-foreground">Filter:</span>
                <span className="font-semibold text-foreground">
                  {activeTag === "ALL" ? "All Topics" : activeTag}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${
                    filterOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {activeTag !== "ALL" && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTag("ALL");
                    setFilterOpen(false);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-black/10 dark:border-white/10 text-[11px] font-mono text-muted-foreground hover:text-foreground hover:border-black/25 dark:hover:border-white/25 transition-colors cursor-pointer"
                  title="Clear topic filter"
                >
                  <X className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}

              {filterOpen && (
                <div
                  role="listbox"
                  aria-label="Filter blog posts by topic"
                  className="absolute left-0 top-full mt-2 w-64 max-h-72 overflow-y-auto z-40 rounded-xl border border-black/[0.15] dark:border-white/[0.18] bg-white/95 dark:bg-[#0c1017]/95 backdrop-blur-xl shadow-xl p-1.5 space-y-0.5 animate-in fade-in-0 zoom-in-95 duration-150"
                >
                  {topicFilters.map(({ label, count }) => {
                    const isSelected =
                      activeTag.toLowerCase() === label.toLowerCase();
                    return (
                      <button
                        key={label}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setActiveTag(label);
                          setFilterOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-muted-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.06] hover:text-foreground"
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Check
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isSelected ? "opacity-100" : "opacity-0"
                            }`}
                          />
                          <span className="truncate">
                            {label === "ALL" ? "All Topics" : label}
                          </span>
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/[0.04] dark:bg-white/[0.06] text-muted-foreground tabular-nums shrink-0">
                          {String(count).padStart(2, "0")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: Well-placed Article Count & Total Reads */}
            <div className="inline-flex items-center divide-x divide-black/[0.09] dark:divide-white/[0.11] rounded-lg border border-black/[0.09] dark:border-white/[0.11] bg-white/[0.08] dark:bg-white/[0.03] backdrop-blur-xs text-[11px] font-mono text-muted-foreground tabular-nums shrink-0">
              <span className="px-2.5 py-1 whitespace-nowrap">
                <strong className="font-semibold text-foreground">
                  {String(filteredPosts.length).padStart(2, "0")}
                </strong>{" "}
                {filteredPosts.length === 1 ? "article" : "articles"}
              </span>
              {totalViews > 0 && (
                <span className="px-2.5 py-1 inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Eye className="w-3 h-3 text-primary/85 shrink-0" />
                  <strong className="font-semibold text-foreground">
                    {totalViews.toLocaleString()}
                  </strong>{" "}
                  Total reads
                </span>
              )}
            </div>
          </div>
        </FullScreenBand>

        <HatchedSeparator />

        {/* Glassy Editorial Article Boxes */}
        <FullScreenBand borderBottom={false}>
          <div className="p-3.5 sm:p-5 space-y-4 sm:space-y-5">
            {filteredPosts.length > 0 ? (
              filteredPosts.map((post, idx) => {
                const views = viewsMap[post.slug];
                const isTagsExpanded = !!expandedTags[post.slug];
                const isExcerptExpanded = !!expandedExcerpts[post.slug];
                const showSeeMore = post.excerpt.length > 95;
                const readLabel = post.readingTime
                  ? post.readingTime.toLowerCase().includes("read")
                    ? post.readingTime
                    : `${post.readingTime} read`
                  : null;

                return (
                  <motion.article
                    key={post.slug}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.3 }}
                    onMouseEnter={() => router.prefetch(`/blog/${post.slug}`)}
                    onFocus={() => router.prefetch(`/blog/${post.slug}`)}
                    onClick={() => openArticle(post.slug)}
                    className="group relative p-4 sm:p-5 rounded-2xl border border-black/[0.09] dark:border-white/[0.11] bg-white/[0.07] dark:bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.16] dark:hover:bg-white/[0.055] hover:border-primary/35 shadow-[0_4px_20px_-8px_rgba(0,0,0,0.05)] dark:shadow-[0_6px_24px_-8px_rgba(0,0,0,0.4)] transition-all duration-200 cursor-pointer"
                  >
                    <div
                      className={
                        post.coverImage
                          ? "grid grid-cols-1 sm:grid-cols-[1fr_185px] gap-4 items-start"
                          : ""
                      }
                    >
                      <div className="min-w-0">
                        {/* Title */}
                        <h2 className="text-lg sm:text-[22px] font-bold font-sans tracking-tight text-foreground group-hover:text-primary transition-colors leading-snug">
                          <Link
                            href={`/blog/${post.slug}`}
                            onClick={(e) => e.stopPropagation()}
                            className="focus:outline-none"
                          >
                            {post.title}
                          </Link>
                        </h2>

                        {/* Author Avatar + Name • Published • Read Time • Views */}
                        <div className="flex items-center flex-wrap gap-x-2 gap-y-1 mt-2 text-xs sm:text-[13px] font-sans text-muted-foreground">
                          <Link
                            href="/#hero"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 group/author hover:opacity-90 transition-opacity"
                            title="View author profile"
                          >
                            <div className="w-5 h-5 rounded-full overflow-hidden shrink-0 border border-black/15 dark:border-white/20 bg-background relative">
                              <Image
                                src={
                                  profileAvatarUrl ||
                                  post.authorAvatar ||
                                  DEFAULT_PROFILE_AVATAR_URL
                                }
                                alt={post.author}
                                width={20}
                                height={20}
                                className="object-cover w-full h-full"
                              />
                            </div>
                            <span className="font-semibold text-primary group-hover/author:underline">
                              {post.author}
                            </span>
                          </Link>

                          <span>•</span>
                          <span>published on {post.publishedAt}</span>

                          {readLabel && (
                            <>
                              <span>•</span>
                              <span>{readLabel}</span>
                            </>
                          )}

                          {typeof views === "number" && views > 0 && (
                            <>
                              <span>•</span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Eye className="w-3 h-3 opacity-75" />
                                {views.toLocaleString()}
                              </span>
                            </>
                          )}
                        </div>

                        {/* Excerpt (2 lines by default with See more toggle) */}
                        <div className="mt-2.5">
                          <p
                            className={`text-sm sm:text-[15px] text-muted-foreground font-sans leading-relaxed ${
                              isExcerptExpanded ? "" : "line-clamp-2"
                            }`}
                          >
                            {post.excerpt}
                          </p>
                          {showSeeMore && (
                            <button
                              type="button"
                              onClick={(e) => toggleExcerpt(post.slug, e)}
                              className="mt-1 inline-flex items-center gap-1 text-xs font-mono font-semibold text-primary hover:underline underline-offset-4 cursor-pointer"
                            >
                              {isExcerptExpanded ? "See less" : "See more"}
                            </button>
                          )}
                        </div>
                      </div>

                      {post.coverImage && (
                        <Link
                          href={`/blog/${post.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="block rounded-xl overflow-hidden border border-black/[0.12] dark:border-white/[0.14] aspect-video sm:aspect-[16/10] bg-black/[0.03] dark:bg-white/[0.03] shrink-0"
                        >
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        </Link>
                      )}
                    </div>

                    {/* Bottom Row: Read Article -> on Left, First Tag + +N on Right */}
                    <div className="mt-3.5 pt-3 border-t border-black/[0.08] dark:border-white/[0.09] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-[13px] font-sans">
                      <Link
                        href={`/blog/${post.slug}`}
                        prefetch={true}
                        onClick={(e) => {
                          e.stopPropagation();
                          setNavigatingSlug(post.slug);
                          startNavigationProgress(`/blog/${post.slug}`);
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-primary hover:underline underline-offset-4 shrink-0 group/read"
                      >
                        {navigatingSlug === post.slug ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Opening...</span>
                          </>
                        ) : (
                          <>
                            <span>Read Article</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/read:translate-x-0.5" />
                          </>
                        )}
                      </Link>

                      {post.tags && post.tags.length > 0 && (
                        <div className="flex items-center gap-1.5 text-muted-foreground min-w-0 justify-end flex-wrap">
                          <Tag className="w-3.5 h-3.5 rotate-90 shrink-0 text-muted-foreground/70" />
                          {isTagsExpanded ? (
                            <>
                              {post.tags.map((tag) => (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveTag(tag);
                                  }}
                                  className="px-2 py-0.5 rounded-full text-[11px] font-mono border border-black/10 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.05] hover:border-primary/40 hover:text-primary transition-colors cursor-pointer"
                                >
                                  {tag}
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={(e) => toggleTags(post.slug, e)}
                                className="text-[10px] font-mono px-1.5 py-0.5 rounded-full border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
                                title="Collapse tags"
                              >
                                less
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveTag(post.tags[0]);
                                }}
                                className="text-xs font-sans text-muted-foreground hover:text-primary transition-colors truncate max-w-[140px] sm:max-w-none cursor-pointer"
                              >
                                {post.tags[0]}
                              </button>
                              {post.tags.length > 1 && (
                                <button
                                  type="button"
                                  onClick={(e) => toggleTags(post.slug, e)}
                                  className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[11px] font-mono font-medium border border-black/15 dark:border-white/15 bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/10 dark:hover:bg-white/10 text-foreground transition-colors cursor-pointer shrink-0"
                                  title={`View ${post.tags.length - 1} more tags`}
                                >
                                  +{post.tags.length - 1}
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.article>
                );
              })
            ) : (
              <div className="px-4 sm:px-5 py-14 text-center space-y-3 rounded-2xl border border-black/[0.09] dark:border-white/[0.11] bg-white/[0.06] dark:bg-white/[0.025] backdrop-blur-sm">
                <p className="text-muted-foreground font-mono text-sm">
                  No articles found for topic &ldquo;{activeTag}&rdquo;.
                </p>
                {activeTag !== "ALL" && (
                  <button
                    type="button"
                    onClick={() => setActiveTag("ALL")}
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 text-xs font-mono hover:border-primary text-foreground transition-colors cursor-pointer"
                  >
                    Reset Topic Filter
                  </button>
                )}
              </div>
            )}
          </div>
        </FullScreenBand>
      </main>

      {/* Command Palette Modal (Ctrl + K) */}
      {openSearch && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 dark:bg-black/75 backdrop-blur-xs flex items-start justify-center pt-20 sm:pt-28 px-4 animate-in fade-in-0 duration-150"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-black/12 dark:border-white/12 bg-white/95 dark:bg-[#0c1017]/95 backdrop-blur-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Minimalist Search Input Header */}
            <div className="flex items-center gap-3 px-3.5 py-3 border-b border-black/[0.08] dark:border-white/[0.08]">
              <Search className="w-4 h-4 text-muted-foreground/70 shrink-0 ml-1" />
              <input
                ref={modalInputRef}
                type="text"
                value={modalSearch}
                onChange={(e) => {
                  setModalSearch(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleModalKeyDown}
                placeholder="Search articles by title, tag, or summary..."
                aria-label="Search articles"
                className="w-full bg-transparent text-sm font-sans text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
              />
              {modalSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setModalSearch("");
                    setSelectedIndex(0);
                    modalInputRef.current?.focus();
                  }}
                  className="p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  title="Clear input"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <kbd
                onClick={closeModal}
                className="px-1.5 py-0.5 rounded border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.05] text-[10px] font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none"
              >
                esc
              </kbd>
            </div>

            {/* Results List */}
            <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5 font-sans">
              {modalFilteredPosts.length > 0 ? (
                modalFilteredPosts.map((item, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <div
                      key={item.slug}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      onMouseEnter={() => {
                        setSelectedIndex(idx);
                        router.prefetch(`/blog/${item.slug}`);
                      }}
                      onClick={() => {
                        setOpenSearch(false);
                        openArticle(item.slug);
                      }}
                      className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-black/[0.05] dark:bg-white/[0.08] text-foreground"
                          : "hover:bg-black/[0.02] dark:hover:bg-white/[0.03] text-muted-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            isSelected
                              ? "text-primary"
                              : "text-muted-foreground/60"
                          }`}
                        />
                        <span
                          className={`text-sm font-medium truncate ${
                            isSelected
                              ? "text-foreground font-semibold"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {item.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-mono text-muted-foreground/60 hidden sm:inline">
                          {item.publishedAt}
                        </span>
                        {isSelected && (
                          <kbd className="px-1.5 py-0.5 rounded border border-black/10 dark:border-white/15 bg-black/[0.04] dark:bg-white/[0.08] text-[10px] font-mono text-foreground">
                            ↵
                          </kbd>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-8 text-center font-mono text-xs text-muted-foreground">
                  No articles matching &ldquo;{modalSearch}&rdquo;
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-3.5 py-2 border-t border-black/[0.06] dark:border-white/[0.06] bg-black/[0.01] dark:bg-white/[0.015] flex items-center justify-between text-[11px] font-mono text-muted-foreground/60 select-none">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="px-1 rounded bg-black/5 dark:bg-white/10 text-[9px]">
                    ↑
                  </kbd>
                  <kbd className="px-1 rounded bg-black/5 dark:bg-white/10 text-[9px]">
                    ↓
                  </kbd>{" "}
                  navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 rounded bg-black/5 dark:bg-white/10 text-[9px]">
                    ↵
                  </kbd>{" "}
                  open
                </span>
              </div>
              <span className="text-[10px]">
                {modalFilteredPosts.length}{" "}
                {modalFilteredPosts.length === 1 ? "result" : "results"}
              </span>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
