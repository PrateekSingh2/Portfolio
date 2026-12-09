"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { preloadImages } from "@/lib/mediaCache";
import { Cpu, Database, Globe, Layers, Boxes } from "lucide-react";
import {
  FullScreenBand,
  SectionHeaderBand,
} from "@/components/ui/ArchitecturalLayout";
import {
  DEFAULT_PROFILE_CONTENT,
  type SkillItemData,
} from "@/lib/portfolioDefaults";

export interface SkillItem extends SkillItemData {
  customIcon?: React.ReactNode;
}

const ICON_MAP: Record<
  NonNullable<SkillItemData["iconKey"]>,
  React.ReactNode
> = {
  layers: <Layers className="w-3.5 h-3.5" />,
  boxes: <Boxes className="w-3.5 h-3.5" />,
  cpu: <Cpu className="w-3.5 h-3.5" />,
  database: <Database className="w-3.5 h-3.5" />,
  globe: <Globe className="w-3.5 h-3.5" />,
};

const MONO_SLUGS = new Set(["nextdotjs", "github", "express"]);

type StackCategoryKey =
  "language" | "ai" | "frontend" | "backend" | "cloud" | "systems";

const STACK_CATEGORY_DEFS: Array<{
  key: StackCategoryKey;
  label: string;
}> = [
  { key: "language", label: "Languages" },
  { key: "ai", label: "AI & LLM" },
  { key: "frontend", label: "Frontend" },
  { key: "backend", label: "Backend & DB" },
  { key: "cloud", label: "Cloud & DevOps" },
  { key: "systems", label: "CS Core & Systems" },
];

function classifySkillCategory(skill: SkillItemData): StackCategoryKey {
  const id = skill.id.toLowerCase().trim();
  const slug = (skill.slug || "").toLowerCase().trim();
  const name = skill.name.toLowerCase().trim();
  const combined = `${id} ${slug} ${name}`;

  if (
    ["cpp", "java", "python", "ts", "js", "golang", "go", "rust"].includes(
      id,
    ) ||
    /\b(c\+\+|java|python|typescript|javascript|golang|rust)\b/.test(combined)
  ) {
    return "language";
  }

  if (
    ["langchain", "langgraph", "rag-vector"].includes(id) ||
    /\b(langchain|langgraph|rag|vector|llm|genai|openai|anthropic|claude|gemini|cursor)\b/.test(
      combined,
    )
  ) {
    return "ai";
  }

  if (
    ["react", "nextjs"].includes(id) ||
    /\b(react|next\.?js|nextdotjs|tailwind|shadcn|radix|framer|motion|css|html|redux|zustand|expo)\b/.test(
      combined,
    )
  ) {
    return "frontend";
  }

  if (
    ["nodejs", "express", "postgres", "mongodb"].includes(id) ||
    /\b(node\.?js|express|fastapi|django|flask|postgres|postgresql|mongodb|mysql|redis|sqlite|prisma|supabase|firebase|graphql|nginx)\b/.test(
      combined,
    )
  ) {
    return "backend";
  }

  if (
    [
      "docker",
      "kubernetes",
      "aws-ec2",
      "aws-s3",
      "linux",
      "git",
      "github",
    ].includes(id) ||
    /\b(docker|kubernetes|k8s|aws|azure|gcp|linux|git|github|vercel|netlify)\b/.test(
      combined,
    )
  ) {
    return "cloud";
  }

  return "systems";
}

function SkillChip({
  skill,
  isDark,
  isSelected,
  onSelect,
}: {
  skill: SkillItem;
  isDark: boolean;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const [imgError, setImgError] = React.useState(false);

  const iconUrl = skill.customLogoUrl
    ? skill.customLogoUrl
    : skill.slug
      ? MONO_SLUGS.has(skill.slug)
        ? `https://cdn.simpleicons.org/${skill.slug}/${isDark ? "ffffff" : "000000"}`
        : `https://cdn.simpleicons.org/${skill.slug}`
      : null;

  return (
    <button
      type="button"
      onMouseEnter={onSelect}
      onFocus={onSelect}
      onClick={onSelect}
      aria-pressed={isSelected}
      className={`group/chip inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] border text-xs font-sans font-medium transition-all duration-150 cursor-pointer select-none ${
        isSelected
          ? "border-primary/50 bg-primary/[0.08] dark:bg-primary/[0.14] text-foreground shadow-2xs"
          : "border-black/[0.1] dark:border-white/[0.12] bg-white/[0.18] dark:bg-white/[0.03] hover:border-black/25 dark:hover:border-white/25 hover:bg-white/[0.35] dark:hover:bg-white/[0.06] text-foreground/90"
      }`}
    >
      <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
        {iconUrl && !imgError ? (
          <img
            src={iconUrl}
            alt=""
            onError={() => setImgError(true)}
            className="w-3.5 h-3.5 object-contain opacity-85 group-hover/chip:opacity-100 transition-opacity"
            loading="lazy"
          />
        ) : skill.customIcon || (skill.iconKey && ICON_MAP[skill.iconKey]) ? (
          <span className="text-muted-foreground group-hover/chip:text-foreground transition-colors flex items-center justify-center">
            {skill.customIcon ||
              (skill.iconKey ? ICON_MAP[skill.iconKey] : null)}
          </span>
        ) : (
          <span className="text-[9px] font-mono font-bold text-muted-foreground">
            {skill.name.slice(0, 2).toUpperCase()}
          </span>
        )}
      </span>
      <span className="whitespace-nowrap leading-none">{skill.name}</span>
    </button>
  );
}

export function CoreSkills({
  skills = DEFAULT_PROFILE_CONTENT.skills,
}: {
  skills?: SkillItemData[];
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [activeSkillId, setActiveSkillId] = React.useState<string>(
    skills[0]?.id || "",
  );

  const groupedRows = React.useMemo(() => {
    const buckets: Record<StackCategoryKey, SkillItemData[]> = {
      language: [],
      ai: [],
      frontend: [],
      backend: [],
      cloud: [],
      systems: [],
    };
    for (const s of skills) {
      buckets[classifySkillCategory(s)].push(s);
    }
    return STACK_CATEGORY_DEFS.map((def) => ({
      ...def,
      items: buckets[def.key],
    })).filter((row) => row.items.length > 0);
  }, [skills]);

  const activeSkill = React.useMemo(
    () => skills.find((s) => s.id === activeSkillId) || skills[0],
    [skills, activeSkillId],
  );

  React.useEffect(() => {
    const urls = skills
      .map((s) => {
        if (s.customLogoUrl) return s.customLogoUrl;
        if (!s.slug) return null;
        return MONO_SLUGS.has(s.slug)
          ? `https://cdn.simpleicons.org/${s.slug}/${isDark ? "ffffff" : "000000"}`
          : `https://cdn.simpleicons.org/${s.slug}`;
      })
      .filter(Boolean) as string[];
    preloadImages(urls);
  }, [isDark, skills]);

  return (
    <section className="w-full relative scroll-mt-24" id="skills">
      <SectionHeaderBand
        title="Stack"
        rightSlot={
          <span className="text-[11px] font-mono text-muted-foreground/75 hidden sm:inline">
            Hover or tap any chip to inspect spec
          </span>
        }
      />

      <FullScreenBand>
        <div className="divide-y divide-dashed divide-black/[0.08] dark:divide-white/[0.09]">
          {groupedRows.map((row, idx) => (
            <div
              key={row.key}
              className="grid grid-cols-1 sm:grid-cols-[195px_1fr] items-stretch"
            >
              {/* Left Index + Category Label */}
              <div className="px-3.5 sm:px-5 pt-3 pb-1.5 sm:py-3.5 sm:border-r sm:border-dashed border-black/[0.08] dark:border-white/[0.09] flex items-center gap-2.5 font-sans">
                <span className="font-mono text-xs text-muted-foreground/65 tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-xs sm:text-[13px] font-medium text-foreground/85">
                  {row.label}
                </span>
              </div>

              {/* Right Wrapped Chip List */}
              <div className="px-3.5 sm:px-5 pb-3.5 pt-1 sm:py-3.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
                {row.items.map((skill) => (
                  <SkillChip
                    key={skill.id}
                    skill={skill}
                    isDark={isDark}
                    isSelected={activeSkill?.id === skill.id}
                    onSelect={() => setActiveSkillId(skill.id)}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Interactive Spec Inspector Bar */}
          {activeSkill && (
            <div className="px-3.5 sm:px-5 py-2.5 bg-white/[0.04] dark:bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3 text-xs">
              <div className="flex items-center gap-2 shrink-0 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                <span className="font-bold text-foreground">
                  {activeSkill.name}
                </span>
                <span className="px-1.5 py-0.5 rounded border border-primary/25 bg-primary/10 text-primary text-[10px] font-semibold">
                  {activeSkill.proficiency}
                </span>
              </div>
              <p className="text-muted-foreground font-sans text-xs leading-snug sm:text-right">
                {activeSkill.description}
              </p>
            </div>
          )}
        </div>
      </FullScreenBand>
    </section>
  );
}
