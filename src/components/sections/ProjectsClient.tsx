"use client";

import React, { useState, useEffect } from "react";
import {
  TerminalSquare,
  FileText,
  ShieldAlert,
  Zap,
  Layers,
  ExternalLink,
  ArrowUpRight,
  X,
} from "lucide-react";
import { GithubIcon } from "@/components/icons/GithubIcon";
import { motion } from "framer-motion";
import type { Project, ProjectCategory } from "@/lib/projectsData";
import type { ManagedProject } from "@/lib/portfolioStore";
import { preloadImages } from "@/lib/mediaCache";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Footer } from "@/components/layout/Footer";
import { Spotlight } from "@/components/ui/Spotlight";
import {
  FullScreenBand,
  HatchedSeparator,
  SectionHeaderBand,
  WidthDimensionRule,
} from "@/components/ui/ArchitecturalLayout";

function LinkedInIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

const CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: "ALL", label: "ALL" },
  { id: "AI/ML/DL", label: "AI/ML/DL" },
  { id: "WebDev", label: "WebDev" },
];

export function ProjectsClient({
  initialProjects,
}: {
  initialProjects: ManagedProject[];
}) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>("ALL");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    preloadImages(initialProjects.map((p) => p.thumbnail));
  }, [initialProjects]);

  const filteredProjects = initialProjects.filter((project) => {
    if (activeCategory === "ALL") return true;
    return project.category === activeCategory;
  });

  const isOddCount = filteredProjects.length % 2 === 1;

  return (
    <div className="min-h-screen bg-transparent text-foreground relative overflow-hidden flex flex-col justify-between font-sans transition-colors duration-300">
      <Spotlight />

      <main className="w-full pt-[68px] relative z-10 flex-grow">
        <WidthDimensionRule />

        {/* Enclosed Page Heading + Count */}
        <SectionHeaderBand
          title="Projects"
          as="h1"
          borderTop
          rightSlot={
            <span className="text-xs font-mono text-muted-foreground tabular-nums">
              {String(filteredProjects.length).padStart(2, "0")}{" "}
              {filteredProjects.length === 1 ? "system" : "systems"}
            </span>
          }
        />

        {/* Enclosed Category Filter Bar */}
        <FullScreenBand>
          <div className="px-3.5 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg border border-black/[0.08] dark:border-white/[0.09] bg-black/[0.02] dark:bg-white/[0.02]">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`relative px-3.5 py-1.5 rounded-md text-xs font-mono font-semibold transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="project-category-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-md bg-primary/10 dark:bg-primary/15 border border-primary/25 -z-10"
                      />
                    )}
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] font-mono text-muted-foreground/70 hidden sm:inline">
              Click any card to inspect architecture
            </span>
          </div>
        </FullScreenBand>

        <HatchedSeparator />

        {/* Architectural 2-Column Hairline-Bordered Project Matrix */}
        <FullScreenBand borderBottom={false}>
          <div className="grid grid-cols-1 md:grid-cols-2">
            {filteredProjects.map((project, idx) => {
              const isLeftColumn = idx % 2 === 0;
              const isLastRow =
                idx >=
                filteredProjects.length -
                  (filteredProjects.length % 2 === 0 ? 2 : 1);

              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.35 }}
                  onClick={() => setSelectedProject(project)}
                  className={`group cursor-pointer p-3.5 sm:p-5 flex flex-col justify-between transition-colors duration-200 hover:bg-black/[0.02] dark:hover:bg-white/[0.025] border-black/[0.08] dark:border-white/[0.09] ${
                    isLeftColumn ? "md:border-r" : ""
                  } ${!isLastRow ? "border-b" : "border-b md:border-b-0"}`}
                >
                  <div>
                    {/* Index & Category Telemetry Header */}
                    <div className="flex items-center justify-between gap-2 mb-3 font-mono text-[11px]">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <span className="text-foreground/70 font-semibold tabular-nums">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="text-muted-foreground/40">{"//"}</span>
                        <span>{project.category}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {project.featured && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-primary/25 bg-primary/10 text-primary text-[10px] font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                            Featured
                          </span>
                        )}
                        <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground/60 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                      </div>
                    </div>

                    {/* Crisp Bordered Thumbnail */}
                    <div className="w-full aspect-[16/9] rounded-lg overflow-hidden mb-3 sm:mb-4 border border-black/[0.08] dark:border-white/[0.09] bg-black/[0.03] dark:bg-white/[0.03] relative">
                      <img
                        src={project.thumbnail}
                        alt={project.title}
                        className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                        loading="lazy"
                      />
                    </div>

                    {/* Title & Summary */}
                    <h2 className="text-base sm:text-lg font-semibold font-sans tracking-tight text-foreground group-hover:text-primary transition-colors mb-2 leading-snug">
                      {project.title}
                    </h2>

                    <p className="text-xs text-muted-foreground leading-relaxed font-sans mb-4 line-clamp-3">
                      {project.shortDesc}
                    </p>

                    {/* Tech Stack Chips */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {project.tech.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 text-[10.5px] font-mono rounded-md border border-black/[0.08] dark:border-white/[0.09] bg-black/[0.02] dark:bg-white/[0.02] text-muted-foreground"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Action Row */}
                  <div className="pt-3 border-t border-black/[0.08] dark:border-white/[0.09] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-primary font-semibold inline-flex items-center gap-1 group-hover:underline underline-offset-4">
                      <span>Case Study</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </span>

                    <div className="flex items-center gap-2">
                      {project.live && (
                        <a
                          href={project.live}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-black/[0.08] dark:border-white/[0.09] bg-white/[0.08] dark:bg-white/[0.03] hover:border-primary/40 hover:text-primary text-foreground/85 transition-colors cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Live</span>
                        </a>
                      )}

                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-black/[0.08] dark:border-white/[0.09] bg-white/[0.08] dark:bg-white/[0.03] hover:border-primary/40 hover:text-primary text-foreground/85 transition-colors cursor-pointer"
                        >
                          <GithubIcon className="w-3 h-3" />
                          <span>Source</span>
                        </a>
                      )}

                      {project.linkedin && (
                        <a
                          href={project.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-black/[0.08] dark:border-white/[0.09] bg-white/[0.08] dark:bg-white/[0.03] hover:border-primary/40 hover:text-primary text-foreground/85 transition-colors cursor-pointer"
                        >
                          <LinkedInIcon className="w-3 h-3 text-sky-500" />
                          <span>Post</span>
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}

            {/* Subtle Hatched Filler Cell when project count is odd on desktop */}
            {isOddCount && (
              <div
                aria-hidden="true"
                className="hidden md:flex flex-col items-center justify-center p-6 relative overflow-hidden"
              >
                <div
                  className="absolute inset-0 opacity-55 dark:opacity-40"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(315deg, currentColor 0, currentColor 1px, transparent 0, transparent 50%)",
                    backgroundSize: "12px 12px",
                    color:
                      "color-mix(in oklab, var(--foreground) 20%, transparent)",
                  }}
                />
                <span className="relative z-10 px-3 py-1 rounded-md border border-black/[0.08] dark:border-white/[0.09] bg-background/80 backdrop-blur-xs font-mono text-[11px] text-muted-foreground/70">
                  more builds in progress
                </span>
              </div>
            )}
          </div>
        </FullScreenBand>
      </main>

      {/* Redesigned Architectural Project Deep-Dive Popup */}
      <Dialog
        open={selectedProject !== null}
        onOpenChange={(open) => !open && setSelectedProject(null)}
      >
        {selectedProject && (
          <DialogContent
            showCloseButton={false}
            className="w-[calc(100%-1rem)] max-w-3xl max-h-[90dvh] flex flex-col bg-white/95 dark:bg-[#0b0f17]/95 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.09] border-t border-t-black/[0.15] dark:border-t-white/[0.15] shadow-2xl p-0 rounded-xl overflow-hidden font-sans gap-0"
          >
            {/* Top Architectural Header Strip */}
            <DialogHeader className="px-4 py-3 sm:px-5 sm:py-4 border-b border-black/[0.08] dark:border-white/[0.09] space-y-1.5 sm:space-y-2 text-left shrink-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider text-muted-foreground">
                  <TerminalSquare className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>CASE STUDY</span>
                  <span className="text-muted-foreground/40">{"//"}</span>
                  <span className="text-foreground font-semibold">
                    {selectedProject.category}
                  </span>
                  {selectedProject.featured && (
                    <>
                      <span className="text-muted-foreground/40">·</span>
                      <span className="text-primary font-semibold">
                        Featured
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-black/[0.08] dark:border-white/[0.09] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-muted-foreground hover:text-foreground font-mono text-[10px] transition-colors cursor-pointer shrink-0"
                >
                  <span className="hidden sm:inline">ESC</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <DialogTitle className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-bold tracking-tight text-foreground leading-snug">
                {selectedProject.title}
              </DialogTitle>

              <DialogDescription className="text-xs font-mono text-muted-foreground leading-relaxed">
                {selectedProject.shortDesc}
              </DialogDescription>
            </DialogHeader>

            {/* Scrollable Structured Architectural Body */}
            <div className="overflow-y-auto flex-1 min-h-0">
              {/* Preview Frame */}
              <div className="p-4 sm:p-5 border-b border-black/[0.08] dark:border-white/[0.09] bg-black/[0.015] dark:bg-white/[0.015]">
                <div className="w-full aspect-[16/9] rounded-lg overflow-hidden border border-black/[0.08] dark:border-white/[0.09] bg-black/[0.03] dark:bg-white/[0.03]">
                  <img
                    src={selectedProject.thumbnail}
                    alt={selectedProject.title}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              {/* Subtle 20px Diagonal Hatched Divider */}
              <div
                aria-hidden="true"
                className="h-5 border-b border-black/[0.08] dark:border-white/[0.09] opacity-70 dark:opacity-50"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(315deg, currentColor 0, currentColor 1px, transparent 0, transparent 50%)",
                  backgroundSize: "10px 10px",
                  color:
                    "color-mix(in oklab, var(--foreground) 22%, transparent)",
                }}
              />

              {/* 01 // Overview */}
              <div className="px-4 py-3 sm:px-5 sm:py-4 border-b border-black/[0.08] dark:border-white/[0.09] space-y-2">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/75">
                  <FileText className="w-3.5 h-3.5 text-primary" />
                  <span>01 {"//"} Architecture Overview</span>
                </div>
                <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-sans">
                  {selectedProject.description}
                </p>
              </div>

              {/* 02 // Challenges & 03 // Impact Split Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 border-b border-black/[0.08] dark:border-white/[0.09]">
                <div className="px-4 py-3 sm:px-5 sm:py-4 md:border-r border-b md:border-b-0 border-black/[0.08] dark:border-white/[0.09] space-y-2">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/75">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                    <span>02 {"//"} Engineering Challenges</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed font-sans">
                    {selectedProject.challenges}
                  </p>
                </div>

                <div className="px-5 py-4 space-y-2">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/75">
                    <Zap className="w-3.5 h-3.5 text-emerald-500" />
                    <span>03 {"//"} Impact &amp; Benchmarks</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed font-sans">
                    {selectedProject.metrics}
                  </p>
                </div>
              </div>

              {/* 04 // Tech Stack */}
              <div className="px-5 py-4 space-y-2.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/75">
                  <Layers className="w-3.5 h-3.5 text-primary" />
                  <span>04 {"//"} Technology Stack</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.tech.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded-md border border-black/[0.08] dark:border-white/[0.09] bg-black/[0.02] dark:bg-white/[0.03] font-mono text-[11px] font-medium text-foreground/90"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Architectural Modal Footer Bar */}
            <div className="px-5 py-3.5 border-t border-black/[0.08] dark:border-white/[0.09] bg-black/[0.02] dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <span className="font-mono text-[11px] text-muted-foreground/70">
                id: {selectedProject.id}
              </span>

              <div className="flex flex-wrap items-center gap-2.5">
                {selectedProject.github && (
                  <a
                    href={selectedProject.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white/70 dark:bg-white/[0.04] hover:border-primary/40 hover:text-primary text-foreground font-mono text-xs font-semibold transition-colors"
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    <span>View Source</span>
                  </a>
                )}

                {selectedProject.live && (
                  <a
                    href={selectedProject.live}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 font-mono text-xs font-semibold shadow-sm transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>

      <Footer />
    </div>
  );
}
