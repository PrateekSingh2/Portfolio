"use client";

import { TypewriterEffect } from "@/components/ui/typewriter-effect";
import { buttonVariants } from "@/components/ui/button";
import {
  FileText,
  Mail,
  Check,
  Copy,
  ArrowUpRight,
  Clock,
  Code2,
  MapPin,
  GraduationCap,
  Phone,
  BadgeCheck,
} from "lucide-react";
import { motion } from "framer-motion";
import React from "react";
import { HeroBlueprint } from "@/components/ui/HeroBlueprint";
import { GithubAnalytics } from "@/components/sections/GithubAnalytics";
import {
  FullScreenBand,
  HatchedSeparator,
  WidthDimensionRule,
} from "@/components/ui/ArchitecturalLayout";
import {
  DEFAULT_PROFILE_CONTENT,
  type ProfileContent,
} from "@/lib/portfolioDefaults";
import { renderHighlightedBioText } from "@/lib/bioHighlight";
import Image from "next/image";

function GithubIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedinIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

// Prateek's home timezone: India Standard Time (Asia/Kolkata, UTC+05:30)
const OWNER_UTC_OFFSET_MINUTES = 330;

function getGreetingForHour(hour: number): string {
  if (hour >= 4 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 21) return "Good evening";
  return "Good night";
}

function getOwnerTimeParts(now: Date): { hh: string; mm: string; ss: string } {
  const istMs = now.getTime() + OWNER_UTC_OFFSET_MINUTES * 60_000;
  const istDate = new Date(istMs);
  return {
    hh: String(istDate.getUTCHours()).padStart(2, "0"),
    mm: String(istDate.getUTCMinutes()).padStart(2, "0"),
    ss: String(istDate.getUTCSeconds()).padStart(2, "0"),
  };
}

function getTimezoneDifferenceLabel(now: Date): string {
  const visitorOffsetMinutes = -now.getTimezoneOffset();
  const diffMinutes = OWNER_UTC_OFFSET_MINUTES - visitorOffsetMinutes;

  if (diffMinutes === 0) {
    return "same time";
  }

  const absMinutes = Math.abs(diffMinutes);
  const hours = Math.floor(absMinutes / 60);
  const minutes = absMinutes % 60;
  const direction = diffMinutes > 0 ? "ahead" : "behind";

  if (hours > 0 && minutes > 0) {
    return `${hours}h ${minutes}m ${direction}`;
  }
  if (hours > 0) {
    return `${hours} ${hours === 1 ? "hour" : "hours"} ${direction}`;
  }
  return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ${direction}`;
}

export function HeroSection({
  profile = DEFAULT_PROFILE_CONTENT,
}: {
  profile?: ProfileContent;
}) {
  const ownerEmail = profile.email || DEFAULT_PROFILE_CONTENT.email;
  const contactPhone =
    profile.phone ||
    process.env.NEXT_PUBLIC_CONTACT_PHONE ||
    DEFAULT_PROFILE_CONTENT.phone;
  const titles =
    profile.titles?.length > 0
      ? profile.titles
      : DEFAULT_PROFILE_CONTENT.titles;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    profile.mapQuery || profile.location || "Gwalior, India",
  )}`;
  const [copied, setCopied] = React.useState(false);
  const [greeting, setGreeting] = React.useState("Good day");
  const [timeParts, setTimeParts] = React.useState<{
    hh: string;
    mm: string;
    ss: string;
  }>({ hh: "--", mm: "--", ss: "--" });
  const [colonVisible, setColonVisible] = React.useState(true);
  const [timezoneDiff, setTimezoneDiff] = React.useState<string>("same time");
  const avatarRef = React.useRef<HTMLDivElement>(null);
  const [avatarSize, setAvatarSize] = React.useState(160);

  React.useEffect(() => {
    const syncClock = () => {
      const now = new Date();
      setGreeting(getGreetingForHour(now.getHours()));
      setTimeParts(getOwnerTimeParts(now));
      setTimezoneDiff(getTimezoneDifferenceLabel(now));
      setColonVisible((prev) => !prev);
    };

    const initTimer = setTimeout(() => {
      const now = new Date();
      setGreeting(getGreetingForHour(now.getHours()));
      setTimeParts(getOwnerTimeParts(now));
      setTimezoneDiff(getTimezoneDifferenceLabel(now));
      setColonVisible(true);
    }, 0);
    const interval = setInterval(syncClock, 1000);

    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
    };
  }, []);

  React.useEffect(() => {
    const el = avatarRef.current;
    if (!el) return;
    const update = () => {
      const size = Math.round(el.getBoundingClientRect().width);
      if (size > 0) setAvatarSize(size);
    };
    const t = setTimeout(update, 0);
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      clearTimeout(t);
      observer.disconnect();
    };
  }, []);

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText(ownerEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="hero"
      className="w-full pt-[68px] relative flex flex-col justify-center"
    >
      {/* Subtle dot grid background (dark mode only) */}
      <div className="absolute inset-0 -z-10 w-full dark:bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] dark:opacity-10 pointer-events-none hidden dark:block" />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full"
      >
        {/* Top Architectural Width Dimension Bar (<--- 768 --->) */}
        <WidthDimensionRule />

        {/* 1. Interactive 3D Isometric Architectural Blueprint (PS extends down above Name beside Ø160 photo) */}
        <FullScreenBand
          borderTop
          className="relative z-20"
          innerClassName="bg-transparent dark:bg-transparent"
        >
          <div className="relative px-3 sm:px-6 pt-1.5 pb-2 sm:pb-0 sm:-mb-18 md:-mb-[84px]">
            <HeroBlueprint />
            <p className="lg:hidden text-center font-[family-name:var(--font-caveat)] text-base font-medium text-primary/85 select-none mt-0.5">
              tap PS for a sound
            </p>

            {/* Outside Right Margin Handwritten Callout ("Follows your cursor / click for a sound") */}
            <div
              aria-hidden="true"
              className="hidden lg:flex flex-col items-start gap-0.5 absolute left-[calc(100%+12px)] bottom-10 sm:bottom-20 text-primary/85 select-none pointer-events-none"
            >
              <svg
                width="52"
                height="34"
                viewBox="0 0 52 34"
                fill="none"
                className="-ml-8 mb-0.5"
              >
                <path
                  d="M 42 30 C 40 15, 26 7, 5 9"
                  stroke="currentColor"
                  strokeWidth="1.45"
                  strokeLinecap="round"
                />
                <path
                  d="M 12.5 4 L 4 9 L 12 14"
                  stroke="currentColor"
                  strokeWidth="1.45"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-[family-name:var(--font-caveat)] text-xl font-semibold leading-none tracking-wide -rotate-2 whitespace-nowrap">
                Follows your cursor
              </span>
              <span className="font-[family-name:var(--font-caveat)] text-xl font-semibold leading-none tracking-wide -rotate-2 whitespace-nowrap">
                click for a sound
              </span>
            </div>
          </div>
        </FullScreenBand>

        {/* 2. Profile Photo (Ø160) on Left & Name + Sliding Subtitle at Bottom-Right beneath PS */}
        <FullScreenBand
          className="relative z-10"
          innerClassName="bg-white/[0.03] dark:bg-white/[0.01]"
        >
          <div className="relative flex flex-row items-stretch">
            {/* Left Ø160 Architectural Height Callout (Desktop) */}
            <div
              aria-hidden="true"
              className="hidden md:flex flex-col items-center justify-between py-1 absolute -left-10 top-0 bottom-0 text-xs font-mono font-medium text-muted-foreground/85 select-none pointer-events-none"
            >
              <div className="flex flex-col items-center">
                <span className="w-2.5 h-px bg-black/30 dark:bg-white/30" />
                <span className="text-[9px] leading-none mt-0.5">↑</span>
              </div>
              <span
                suppressHydrationWarning
                className="-rotate-90 whitespace-nowrap tracking-wider tabular-nums"
              >
                Ø{avatarSize}
              </span>
              <div className="flex flex-col items-center">
                <span className="text-[9px] leading-none mb-0.5">↓</span>
                <span className="w-2.5 h-px bg-black/30 dark:bg-white/30" />
              </div>
            </div>

            {/* Circular Photo Cell with Precision Drafting Reticle */}
            <div className="p-2.5 sm:p-2 border-r border-black/[0.08] dark:border-white/[0.09] flex items-center justify-center shrink-0">
              <div className="relative group" ref={avatarRef}>
                {/* Subtle rotating CAD reticle ring */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 180"
                  className="absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)] text-primary/35 group-hover:text-primary/65 transition-colors duration-300 pointer-events-none animate-[spin_42s_linear_infinite]"
                >
                  <circle
                    cx="90"
                    cy="90"
                    r="86"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="6 6"
                  />
                  <line
                    x1="90"
                    y1="0"
                    x2="90"
                    y2="7"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <line
                    x1="90"
                    y1="173"
                    x2="90"
                    y2="180"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <line
                    x1="0"
                    y1="90"
                    x2="7"
                    y2="90"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <line
                    x1="173"
                    y1="90"
                    x2="180"
                    y2="90"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                </svg>

                <div className="relative w-20 h-20 sm:w-36 sm:h-36 md:w-[156px] md:h-[156px] rounded-full p-0.5 bg-card/85 backdrop-blur-md border border-black/15 dark:border-white/15 shadow-sm group-hover:border-primary/50 transition-all duration-300 overflow-hidden">
                  <Image
                    src={
                      profile.avatarUrl ||
                      "https://res.cloudinary.com/dmmv8phgq/image/upload/v1796792595/portfolio/profile/ogjsp9uasepe5bikquur.png"
                    }
                    alt={profile.name}
                    width={160}
                    height={160}
                    priority
                    className="w-full h-full object-cover object-center rounded-full select-none group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>

                {/* Live Availability Status Beacon */}
                <span
                  title={profile.availabilityLabel}
                  className="absolute bottom-1 right-1 sm:bottom-2 sm:right-2 flex h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full bg-background items-center justify-center border border-black/15 dark:border-white/20 shadow-xs"
                >
                  <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
              </div>
            </div>

            {/* Right Identity Column: Open space under PS on top, Name & Sliding Role pinned below */}
            <div className="flex-1 min-w-0 flex flex-col justify-end">
              <div
                className="hidden sm:block sm:h-[76px] md:h-[88px]"
                aria-hidden="true"
              />

              {/* Name in Architectural Display Font + Verified Badge */}
              <div className="px-3 sm:px-5 py-1.5 sm:py-2 sm:border-t border-b border-black/[0.08] dark:border-white/[0.09] flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h1 className="font-[family-name:var(--font-display)] text-xl sm:text-3xl font-bold tracking-tight text-foreground leading-tight">
                  {profile.name}
                </h1>
                {profile.verified && (
                  <BadgeCheck
                    className="w-4 h-4 sm:w-5 sm:h-5 text-sky-500 shrink-0"
                    aria-label="Verified"
                  />
                )}
              </div>

              {/* Continuous Sliding-Up Title Row */}
              <div className="px-3 sm:px-5 py-1.5 sm:py-2 flex items-center min-w-0">
                <div className="text-[11px] sm:text-sm text-muted-foreground font-mono h-5 flex items-center max-w-full overflow-hidden">
                  <TypewriterEffect words={titles} />
                </div>
              </div>
            </div>
          </div>
        </FullScreenBand>

        {/* 3. Architectural 32px Diagonal Hatched Divider Band (Edge-to-edge) */}
        <HatchedSeparator />

        {/* 4. Structured 2-Column Info Spec Grid */}
        <FullScreenBand>
          <div className="grid grid-cols-1 sm:grid-cols-2 text-xs sm:text-[13px] font-mono">
            {/* Left Column */}
            <div className="p-3.5 sm:p-5 space-y-2.5 sm:space-y-3 sm:border-r border-b sm:border-b-0 border-black/[0.08] dark:border-white/[0.09] min-w-0">
              <div className="flex items-center gap-2.5 text-foreground/90 min-w-0">
                <span className="w-6 h-6 rounded-md border border-black/[0.08] dark:border-white/[0.1] bg-black/[0.02] dark:bg-white/[0.03] flex items-center justify-center text-muted-foreground shrink-0">
                  <Code2 className="w-3.5 h-3.5" />
                </span>
                <span className="truncate">
                  {profile.roleLabel}{" "}
                  <a
                    href={profile.companyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary hover:underline font-semibold"
                  >
                    {profile.companyName}
                  </a>
                </span>
              </div>

              {/* Clickable Address -> Google Maps search */}
              <div className="flex items-center gap-2.5 text-foreground/90 min-w-0">
                <span className="w-6 h-6 rounded-md border border-black/[0.08] dark:border-white/[0.1] bg-black/[0.02] dark:bg-white/[0.03] flex items-center justify-center text-muted-foreground shrink-0">
                  <MapPin className="w-3.5 h-3.5" />
                </span>
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="truncate hover:text-primary hover:underline underline-offset-4 transition-colors"
                  title={`Search ${profile.location} on Google Maps`}
                >
                  {profile.location}
                </a>
              </div>

              {/* Clickable Email (mailto:) + inline copy */}
              <div className="flex items-center gap-2 text-foreground/90 min-w-0">
                <span className="w-6 h-6 rounded-md border border-black/[0.08] dark:border-white/[0.1] bg-black/[0.02] dark:bg-white/[0.03] flex items-center justify-center text-muted-foreground shrink-0">
                  <Mail className="w-3.5 h-3.5" />
                </span>
                <a
                  href={`mailto:${ownerEmail}`}
                  className="truncate hover:text-primary hover:underline underline-offset-4 transition-colors"
                  title={`Send email to ${ownerEmail}`}
                >
                  {ownerEmail}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  title={copied ? "Copied!" : "Copy email address"}
                  className="p-1 rounded hover:bg-black/[0.05] dark:hover:bg-white/[0.08] text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0"
                >
                  {copied ? (
                    <Check className="w-3 h-3 text-emerald-500" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
              </div>
            </div>

            {/* Right Column */}
            <div className="p-3.5 sm:p-5 space-y-2.5 sm:space-y-3 min-w-0">
              {/* Live Clock HH:MM:SS + Dynamic Timezone Difference */}
              <div className="flex items-center gap-2.5 text-foreground/90">
                <span className="w-6 h-6 rounded-md border border-black/[0.08] dark:border-white/[0.1] bg-black/[0.02] dark:bg-white/[0.03] flex items-center justify-center text-primary shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                </span>
                <div className="flex items-center gap-1.5 flex-wrap tabular-nums">
                  <span
                    suppressHydrationWarning
                    className="font-semibold text-foreground inline-flex items-center"
                  >
                    <span>{timeParts.hh}</span>
                    <span
                      className={`transition-opacity duration-150 ${
                        colonVisible ? "opacity-100" : "opacity-20"
                      }`}
                    >
                      :
                    </span>
                    <span>{timeParts.mm}</span>
                    <span
                      className={`transition-opacity duration-150 ${
                        colonVisible ? "opacity-100" : "opacity-20"
                      }`}
                    >
                      :
                    </span>
                    <span>{timeParts.ss}</span>
                  </span>
                  <span
                    suppressHydrationWarning
                    className="text-muted-foreground/80"
                  >
                    {"//"} {timezoneDiff}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-foreground/90">
                <span className="w-6 h-6 rounded-md border border-black/[0.08] dark:border-white/[0.1] bg-black/[0.02] dark:bg-white/[0.03] flex items-center justify-center text-muted-foreground shrink-0">
                  <GraduationCap className="w-3.5 h-3.5" />
                </span>
                <span className="truncate">{profile.educationSummary}</span>
              </div>

              {/* Contact Number */}
              <div className="flex items-center gap-2.5 text-foreground/90">
                <span className="w-6 h-6 rounded-md border border-black/[0.08] dark:border-white/[0.1] bg-black/[0.02] dark:bg-white/[0.03] flex items-center justify-center text-muted-foreground shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </span>
                {contactPhone ? (
                  <a
                    href={`tel:${contactPhone.replace(/\s+/g, "")}`}
                    className="truncate hover:text-primary hover:underline underline-offset-4 transition-colors tabular-nums"
                  >
                    {contactPhone}
                  </a>
                ) : (
                  <span className="truncate text-muted-foreground tabular-nums">
                    +91 ••••• •••••
                  </span>
                )}
              </div>
            </div>
          </div>
        </FullScreenBand>

        {/* 5. Follow Me Row (LinkedIn & Mail Swapped: LinkedIn | GitHub | Mail) */}
        <FullScreenBand>
          <div className="relative px-3.5 py-3 sm:px-5 sm:py-4 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            {/* Handwritten "Follow me" annotation on outer left margin (desktop) */}
            <div
              aria-hidden="true"
              className="hidden lg:flex flex-col items-end absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 text-primary/85 select-none pointer-events-none"
            >
              <span className="font-[family-name:var(--font-caveat)] text-xl font-semibold leading-none -rotate-6 whitespace-nowrap">
                Follow me
              </span>
              <svg
                width="36"
                height="24"
                viewBox="0 0 36 24"
                fill="none"
                className="mt-0.5 -mr-4"
              >
                <path
                  d="M 4 3 C 7 14, 17 18, 31 17"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  d="M 24 12.5 L 32 17 L 24.5 21.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Social Square Icon Tiles: LinkedIn, GitHub, Mail */}
            <div className="flex items-center gap-2.5">
              <span className="lg:hidden font-[family-name:var(--font-caveat)] text-xl font-medium text-muted-foreground mr-1">
                Follow me:
              </span>

              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="w-9 h-9 rounded-lg border border-black/15 dark:border-white/15 bg-white/[0.08] dark:bg-white/[0.03] hover:bg-white/[0.18] dark:hover:bg-white/[0.08] hover:border-primary/50 flex items-center justify-center text-foreground/85 hover:text-foreground transition-all hover:scale-105 active:scale-95 shadow-2xs"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>

              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                title="GitHub"
                className="w-9 h-9 rounded-lg border border-black/15 dark:border-white/15 bg-white/[0.08] dark:bg-white/[0.03] hover:bg-white/[0.18] dark:hover:bg-white/[0.08] hover:border-primary/50 flex items-center justify-center text-foreground/85 hover:text-foreground transition-all hover:scale-105 active:scale-95 shadow-2xs"
              >
                <GithubIcon className="w-4 h-4" />
              </a>

              <a
                href={`mailto:${ownerEmail}`}
                aria-label="Send Email"
                title={`Send email to ${ownerEmail}`}
                className="w-9 h-9 rounded-lg border border-black/15 dark:border-white/15 bg-white/[0.08] dark:bg-white/[0.03] hover:bg-white/[0.18] dark:hover:bg-white/[0.08] hover:border-primary/50 flex items-center justify-center text-foreground/85 hover:text-foreground transition-all hover:scale-105 active:scale-95 shadow-2xs"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>

            {/* Resume CTA Button */}
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({
                variant: "default",
                className:
                  "group/btn relative h-9 px-4 gap-2 font-mono text-xs font-bold rounded-lg shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer inline-flex items-center overflow-hidden",
              })}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>Resume</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
            </a>
          </div>
        </FullScreenBand>

        {/* 6. GitHub Heatmap directly below Social Logos & above Bio */}
        <HatchedSeparator />
        <GithubAnalytics />
        <HatchedSeparator />

        {/* 7. Greeting as Enclosed Heading + Proof-of-Work Bio */}
        <FullScreenBand>
          <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2">
            <h2
              suppressHydrationWarning
              className="font-signature font-[family-name:var(--font-caveat)] text-[26px] sm:text-[34px] font-bold text-foreground tracking-wide select-none leading-none"
            >
              {greeting}
            </h2>
            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-medium">
              ● {profile.availabilityLabel}
            </span>
          </div>
        </FullScreenBand>

        <FullScreenBand>
          <div className="p-3.5 sm:px-5 sm:py-5">
            {/* Proof-of-Work About Summary with High-Impact Keyword Highlights */}
            <div className="text-xs sm:text-sm text-muted-foreground leading-relaxed space-y-2.5">
              <p className="text-foreground/85">
                {renderHighlightedBioText(profile.bioParagraph)}
              </p>

              <ul className="space-y-2 pl-0.5">
                {profile.bioBullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary/70 shrink-0 mt-2" />
                    <span>{renderHighlightedBioText(bullet)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </FullScreenBand>
      </motion.div>
    </section>
  );
}
