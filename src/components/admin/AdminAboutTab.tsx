"use client";

import * as React from "react";
import { Plus, Trash2, Save, Loader2 } from "lucide-react";
import type {
  ProfileContent,
  ExperienceCompanyData,
  EducationItemData,
  SkillItemData,
} from "@/lib/portfolioDefaults";

import { CloudinaryUploader } from "./CloudinaryUploader";

interface AdminAboutTabProps {
  profile: ProfileContent;
  onChange: (next: ProfileContent) => void;
  onSave: () => Promise<void>;
  saving: boolean;
  getIdToken: () => Promise<string | null>;
  onNotify: (type: "success" | "error", msg: string) => void;
}

export function AdminAboutTab({
  profile,
  onChange,
  onSave,
  saving,
  getIdToken,
  onNotify,
}: AdminAboutTabProps) {
  const updateExperiences = (experiences: ExperienceCompanyData[]) => {
    onChange({ ...profile, experiences });
  };

  const updateEducations = (educations: EducationItemData[]) => {
    onChange({ ...profile, educations });
  };

  const updateSkills = (skills: SkillItemData[]) => {
    onChange({ ...profile, skills });
  };

  return (
    <div className="space-y-6">
      {/* Header Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/[0.1] dark:border-white/[0.1]">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Experience, Education &amp; Core Skills
          </h2>
          <p className="text-xs font-mono text-muted-foreground">
            Manage timeline companies, roles, institutions, and tech stack
            badges.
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
          <span>{saving ? "Saving..." : "Save About Sections"}</span>
        </button>
      </div>

      {/* 1. Experience Section */}
      <div className="p-4 sm:p-5 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-white/40 dark:bg-white/[0.02] space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-primary">
            01 {"//"} Work Experience ({profile.experiences.length})
          </div>
          <button
            type="button"
            onClick={() =>
              updateExperiences([
                ...profile.experiences,
                {
                  id: `company-${Date.now()}`,
                  company: "New Company",
                  companyLink: "https://",
                  location: "Remote",
                  status: "Working",
                  roles: [
                    {
                      id: `role-${Date.now()}`,
                      role: "Software Engineer",
                      startDate: "2026-01",
                      endDate: null,
                      icon: "code",
                      tech: ["TypeScript", "Next.js"],
                      responsibilities: [""],
                    },
                  ],
                },
              ])
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-black/15 dark:border-white/15 hover:border-primary text-xs font-mono cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add Company
          </button>
        </div>

        <div className="space-y-4">
          {profile.experiences.map((comp, cIdx) => (
            <div
              key={comp.id + cIdx}
              className="p-4 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-background/60 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-foreground">
                  Company #{cIdx + 1}: {comp.company}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateExperiences(
                      profile.experiences.filter((_, i) => i !== cIdx),
                    )
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono text-destructive hover:bg-destructive/10 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" /> Remove
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
                <input
                  type="text"
                  value={comp.company}
                  placeholder="Company"
                  onChange={(e) => {
                    const next = [...profile.experiences];
                    next[cIdx] = { ...comp, company: e.target.value };
                    updateExperiences(next);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 bg-transparent"
                />
                <input
                  type="text"
                  value={comp.companyLink}
                  placeholder="URL"
                  onChange={(e) => {
                    const next = [...profile.experiences];
                    next[cIdx] = { ...comp, companyLink: e.target.value };
                    updateExperiences(next);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 bg-transparent"
                />
                <input
                  type="text"
                  value={comp.location}
                  placeholder="Location"
                  onChange={(e) => {
                    const next = [...profile.experiences];
                    next[cIdx] = { ...comp, location: e.target.value };
                    updateExperiences(next);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 bg-transparent"
                />
                <select
                  value={comp.status}
                  onChange={(e) => {
                    const next = [...profile.experiences];
                    next[cIdx] = {
                      ...comp,
                      status:
                        e.target.value === "Working" ? "Working" : "Completed",
                    };
                    updateExperiences(next);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 bg-background text-foreground"
                >
                  <option value="Working">Working</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <CloudinaryUploader
                label="Company Logo (Cloudinary CDN)"
                value={comp.logo || ""}
                onChange={(url) => {
                  const next = [...profile.experiences];
                  next[cIdx] = { ...comp, logo: url };
                  updateExperiences(next);
                }}
                folder="experience"
                getIdToken={getIdToken}
                onNotify={onNotify}
              />

              {/* Nested Roles */}
              <div className="space-y-2.5 pl-3 border-l-2 border-primary/25">
                {comp.roles.map((role, rIdx) => (
                  <div
                    key={role.id + rIdx}
                    className="p-3 rounded-lg border border-black/[0.08] dark:border-white/[0.09] space-y-2 text-xs font-mono"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-muted-foreground">
                        Role #{rIdx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...profile.experiences];
                          next[cIdx] = {
                            ...comp,
                            roles: comp.roles.filter((_, i) => i !== rIdx),
                          };
                          updateExperiences(next);
                        }}
                        className="text-[11px] text-destructive hover:underline cursor-pointer"
                      >
                        Delete Role
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={role.role}
                        placeholder="Role Title"
                        onChange={(e) => {
                          const next = [...profile.experiences];
                          const roles = [...comp.roles];
                          roles[rIdx] = { ...role, role: e.target.value };
                          next[cIdx] = { ...comp, roles };
                          updateExperiences(next);
                        }}
                        className="sm:col-span-2 px-2.5 py-1.5 rounded border border-black/10 dark:border-white/10 bg-transparent"
                      />
                      <input
                        type="text"
                        value={role.startDate}
                        placeholder="YYYY-MM"
                        onChange={(e) => {
                          const next = [...profile.experiences];
                          const roles = [...comp.roles];
                          roles[rIdx] = { ...role, startDate: e.target.value };
                          next[cIdx] = { ...comp, roles };
                          updateExperiences(next);
                        }}
                        className="px-2.5 py-1.5 rounded border border-black/10 dark:border-white/10 bg-transparent"
                      />
                      <input
                        type="text"
                        value={role.endDate || ""}
                        placeholder="YYYY-MM (or empty)"
                        onChange={(e) => {
                          const next = [...profile.experiences];
                          const roles = [...comp.roles];
                          roles[rIdx] = {
                            ...role,
                            endDate: e.target.value.trim() || null,
                          };
                          next[cIdx] = { ...comp, roles };
                          updateExperiences(next);
                        }}
                        className="px-2.5 py-1.5 rounded border border-black/10 dark:border-white/10 bg-transparent"
                      />
                    </div>

                    <input
                      type="text"
                      value={role.tech.join(", ")}
                      placeholder="Tech tags (comma separated)"
                      onChange={(e) => {
                        const next = [...profile.experiences];
                        const roles = [...comp.roles];
                        roles[rIdx] = {
                          ...role,
                          tech: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        next[cIdx] = { ...comp, roles };
                        updateExperiences(next);
                      }}
                      className="w-full px-2.5 py-1.5 rounded border border-black/10 dark:border-white/10 bg-transparent"
                    />

                    <textarea
                      rows={3}
                      value={role.responsibilities.join("\n")}
                      placeholder="Responsibilities (one per line)"
                      onChange={(e) => {
                        const next = [...profile.experiences];
                        const roles = [...comp.roles];
                        roles[rIdx] = {
                          ...role,
                          responsibilities: e.target.value.split("\n"),
                        };
                        next[cIdx] = { ...comp, roles };
                        updateExperiences(next);
                      }}
                      className="w-full px-2.5 py-1.5 rounded border border-black/10 dark:border-white/10 bg-transparent font-sans leading-relaxed"
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    const next = [...profile.experiences];
                    next[cIdx] = {
                      ...comp,
                      roles: [
                        ...comp.roles,
                        {
                          id: `role-${Date.now()}`,
                          role: "New Role",
                          startDate: "2026-01",
                          endDate: null,
                          icon: "code",
                          tech: [],
                          responsibilities: [""],
                        },
                      ],
                    };
                    updateExperiences(next);
                  }}
                  className="text-[11px] font-mono text-primary hover:underline cursor-pointer"
                >
                  + Add Role to {comp.company}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Education Section */}
      <div className="p-4 sm:p-5 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-white/40 dark:bg-white/[0.02] space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-primary">
            02 {"//"} Education ({profile.educations.length})
          </div>
          <button
            type="button"
            onClick={() =>
              updateEducations([
                ...profile.educations,
                {
                  id: `edu-${Date.now()}`,
                  institution: "Institution Name",
                  degree: "Degree / Program",
                  timeline: "2025 - 2029",
                  location: "India",
                  logo: "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796756212/portfolio/education/bpi0aj7omb7nd75v9vc5.webp",
                  bullets: [""],
                },
              ])
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-black/15 dark:border-white/15 hover:border-primary text-xs font-mono cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add Education
          </button>
        </div>

        <div className="space-y-3">
          {profile.educations.map((edu, eIdx) => (
            <div
              key={edu.id + eIdx}
              className="p-4 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-background/60 space-y-2.5 text-xs font-mono"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold">{edu.institution}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateEducations(
                      profile.educations.filter((_, i) => i !== eIdx),
                    )
                  }
                  className="text-[11px] text-destructive hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={edu.institution}
                  placeholder="Institution"
                  onChange={(e) => {
                    const next = [...profile.educations];
                    next[eIdx] = { ...edu, institution: e.target.value };
                    updateEducations(next);
                  }}
                  className="px-2.5 py-1.5 rounded border border-black/10 dark:border-white/10 bg-transparent"
                />
                <input
                  type="text"
                  value={edu.degree}
                  placeholder="Degree"
                  onChange={(e) => {
                    const next = [...profile.educations];
                    next[eIdx] = { ...edu, degree: e.target.value };
                    updateEducations(next);
                  }}
                  className="px-2.5 py-1.5 rounded border border-black/10 dark:border-white/10 bg-transparent"
                />
                <input
                  type="text"
                  value={edu.timeline}
                  placeholder="Timeline"
                  onChange={(e) => {
                    const next = [...profile.educations];
                    next[eIdx] = { ...edu, timeline: e.target.value };
                    updateEducations(next);
                  }}
                  className="px-2.5 py-1.5 rounded border border-black/10 dark:border-white/10 bg-transparent"
                />
                <input
                  type="text"
                  value={edu.location}
                  placeholder="Location"
                  onChange={(e) => {
                    const next = [...profile.educations];
                    next[eIdx] = { ...edu, location: e.target.value };
                    updateEducations(next);
                  }}
                  className="px-2.5 py-1.5 rounded border border-black/10 dark:border-white/10 bg-transparent"
                />
              </div>
              <textarea
                rows={2}
                value={edu.bullets.join("\n")}
                placeholder="Bullets (one per line)"
                onChange={(e) => {
                  const next = [...profile.educations];
                  next[eIdx] = { ...edu, bullets: e.target.value.split("\n") };
                  updateEducations(next);
                }}
                className="w-full px-2.5 py-1.5 rounded border border-black/10 dark:border-white/10 bg-transparent font-sans"
              />
              <CloudinaryUploader
                label="Institution Logo (Cloudinary CDN)"
                value={edu.logo || ""}
                onChange={(url) => {
                  const next = [...profile.educations];
                  next[eIdx] = { ...edu, logo: url };
                  updateEducations(next);
                }}
                folder="education"
                getIdToken={getIdToken}
                onNotify={onNotify}
              />
            </div>
          ))}
        </div>
      </div>

      {/* 3. Skills Section */}
      <div className="p-4 sm:p-5 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-white/40 dark:bg-white/[0.02] space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-primary">
            03 {"//"} Tech Stack Icons ({profile.skills.length})
          </div>
          <button
            type="button"
            onClick={() =>
              updateSkills([
                ...profile.skills,
                {
                  id: `skill-${Date.now()}`,
                  name: "New Skill",
                  slug: "typescript",
                  proficiency: "Advanced",
                  description: "",
                },
              ])
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-black/15 dark:border-white/15 hover:border-primary text-xs font-mono cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Add Skill
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {profile.skills.map((skill, sIdx) => (
            <div
              key={skill.id + sIdx}
              className="p-3 rounded-lg border border-black/[0.1] dark:border-white/[0.1] bg-background/60 flex items-center gap-2 text-xs font-mono"
            >
              <input
                type="text"
                value={skill.name}
                placeholder="Name"
                onChange={(e) => {
                  const next = [...profile.skills];
                  next[sIdx] = { ...skill, name: e.target.value };
                  updateSkills(next);
                }}
                className="w-28 px-2 py-1 rounded border border-black/10 dark:border-white/10 bg-transparent"
              />
              <input
                type="text"
                value={skill.slug || skill.customLogoUrl || ""}
                placeholder="SimpleIcons slug or URL"
                onChange={(e) => {
                  const val = e.target.value;
                  const next = [...profile.skills];
                  if (val.startsWith("http") || val.startsWith("/")) {
                    next[sIdx] = {
                      ...skill,
                      customLogoUrl: val,
                      slug: undefined,
                    };
                  } else {
                    next[sIdx] = {
                      ...skill,
                      slug: val,
                      customLogoUrl: undefined,
                    };
                  }
                  updateSkills(next);
                }}
                className="flex-1 min-w-0 px-2 py-1 rounded border border-black/10 dark:border-white/10 bg-transparent"
              />
              <button
                type="button"
                onClick={() =>
                  updateSkills(profile.skills.filter((_, i) => i !== sIdx))
                }
                className="p-1 text-muted-foreground hover:text-destructive cursor-pointer shrink-0"
                aria-label="Delete skill"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
