"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useInView } from "framer-motion";
import { WaterText } from "@/components/ui/WaterText";
import {
  FullScreenBand,
  HatchedSeparator,
  ViewportDimensionRule,
} from "@/components/ui/ArchitecturalLayout";

const SIGNATURE_STROKES = [
  // 1. Expressive Calligraphic 'P' Stem & Loop
  {
    d: "M 24 54 C 27 36, 31 15, 35 11 C 37 9, 38 14, 34 24 C 30 34, 26 44, 24 50 C 22 39, 23 18, 37 14 C 53 10, 58 22, 46 31 C 38 36, 28 36, 26 34",
    strokeWidth: 2.1,
  },
  // 2. Connected Cursive 'rateek' Flowing Stroke
  {
    d: "M 42 35 C 47 29, 52 34, 54 39 C 56 34, 62 30, 66 36 C 69 40, 73 30, 77 35 C 79 20, 82 14, 83 18 C 82 28, 80 38, 84 40 C 88 41, 93 33, 98 35 C 102 36, 105 32, 109 36 C 112 39, 117 26, 120 18 C 121 24, 118 36, 121 39 C 124 41, 129 33, 134 36",
    strokeWidth: 1.85,
  },
  // 3. 't' Crossbar Flourish
  {
    d: "M 74 24 C 82 22, 91 20, 99 20",
    strokeWidth: 1.75,
  },
  // 4. Stylized 'S' + Cursive 'ingh' Tail
  {
    d: "M 150 18 C 142 15, 134 22, 142 29 C 150 35, 146 46, 136 45 C 131 44, 134 39, 144 37 C 152 36, 156 33, 160 36 C 164 39, 168 32, 173 36 C 176 39, 180 32, 184 36 C 188 41, 182 54, 174 58 C 168 60, 170 50, 180 42 C 189 35, 197 31, 204 31",
    strokeWidth: 1.9,
  },
  // 5. Signature Ink Dot
  {
    d: "M 157 25 L 158.5 24.5",
    strokeWidth: 2.3,
  },
  // 6. Sweeping Underline Swoosh
  {
    d: "M 18 57 C 66 49, 134 45, 198 47",
    strokeWidth: 1.7,
  },
];

function AnimatedSignature({ replayKey }: { replayKey: number }) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const pathRefs = React.useRef<(SVGPathElement | null)[]>([]);
  const penGroupRef = React.useRef<SVGGElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.35 });

  React.useEffect(() => {
    if (!isInView && replayKey === 0) return;

    const paths = pathRefs.current.filter(Boolean) as SVGPathElement[];
    if (paths.length === 0) return;

    const lengths = paths.map((p) => {
      try {
        return p.getTotalLength();
      } catch {
        return 0;
      }
    });
    const totalLength = lengths.reduce((acc, len) => acc + len, 0);
    if (totalLength <= 0) return;

    // Cache start and end coordinates of every stroke for smooth pen-lift transitions
    const endpoints = paths.map((p, idx) => {
      try {
        const start = p.getPointAtLength(0);
        const end = p.getPointAtLength(lengths[idx]);
        return {
          start: { x: start.x, y: start.y },
          end: { x: end.x, y: end.y },
        };
      } catch {
        return { start: { x: 0, y: 0 }, end: { x: 0, y: 0 } };
      }
    });

    // Reset all strokes cleanly before animation starts
    paths.forEach((p, idx) => {
      p.style.strokeDasharray = `${lengths[idx]}`;
      p.style.strokeDashoffset = `${lengths[idx]}`;
      p.style.opacity = "1";
    });

    type Segment =
      | { kind: "draw"; idx: number; startMs: number; endMs: number }
      | {
          kind: "lift";
          from: { x: number; y: number };
          to: { x: number; y: number };
          startMs: number;
          endMs: number;
        };

    const TOTAL_DRAW_MS = 1850;
    const LIFT_MS = 75;
    const segments: Segment[] = [];
    let cursorMs = 0;

    for (let i = 0; i < paths.length; i++) {
      const drawDur = Math.max(45, (lengths[i] / totalLength) * TOTAL_DRAW_MS);
      segments.push({
        kind: "draw",
        idx: i,
        startMs: cursorMs,
        endMs: cursorMs + drawDur,
      });
      cursorMs += drawDur;

      if (i < paths.length - 1) {
        segments.push({
          kind: "lift",
          from: endpoints[i].end,
          to: endpoints[i + 1].start,
          startMs: cursorMs,
          endMs: cursorMs + LIFT_MS,
        });
        cursorMs += LIFT_MS;
      }
    }

    const totalAnimMs = cursorMs;
    const FADE_OUT_MS = 200;

    const penEl = penGroupRef.current;
    if (penEl) {
      const p0 = endpoints[0].start;
      penEl.setAttribute(
        "transform",
        `translate(${p0.x.toFixed(2)}, ${p0.y.toFixed(2)}) rotate(-45)`,
      );
      penEl.style.opacity = "1";
    }

    const startTime = performance.now();
    let rafId = 0;

    const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

    const step = (now: number) => {
      const elapsed = now - startTime;

      if (elapsed <= totalAnimMs) {
        let penX = endpoints[0].start.x;
        let penY = endpoints[0].start.y;
        let liftAngleOffset = 0;

        for (const seg of segments) {
          if (seg.kind === "draw") {
            const p = paths[seg.idx];
            const len = lengths[seg.idx];
            if (elapsed >= seg.endMs) {
              p.style.strokeDashoffset = "0";
            } else if (elapsed <= seg.startMs) {
              p.style.strokeDashoffset = `${len}`;
            } else {
              const u = Math.min(
                1,
                Math.max(
                  0,
                  (elapsed - seg.startMs) / (seg.endMs - seg.startMs),
                ),
              );
              const easedU = easeInOutSine(u);
              const localDist = easedU * len;
              p.style.strokeDashoffset = `${len - localDist}`;
              try {
                const pt = p.getPointAtLength(localDist);
                penX = pt.x;
                penY = pt.y;
              } catch {
                // ignore
              }
            }
          } else if (elapsed >= seg.startMs && elapsed < seg.endMs) {
            const u = (elapsed - seg.startMs) / (seg.endMs - seg.startMs);
            const easedU = easeInOutSine(u);
            const arcLift = Math.sin(Math.PI * u) * 4;
            penX = seg.from.x + (seg.to.x - seg.from.x) * easedU;
            penY = seg.from.y + (seg.to.y - seg.from.y) * easedU - arcLift;
            liftAngleOffset = Math.sin(Math.PI * u) * 6;
          }
        }

        if (penEl) {
          const angle = -45 + liftAngleOffset;
          penEl.setAttribute(
            "transform",
            `translate(${penX.toFixed(2)}, ${penY.toFixed(2)}) rotate(${angle.toFixed(
              1,
            )})`,
          );
          penEl.style.opacity = "1";
        }

        rafId = requestAnimationFrame(step);
      } else {
        paths.forEach((p) => {
          p.style.strokeDashoffset = "0";
        });
        const fadeProgress = Math.min(1, (elapsed - totalAnimMs) / FADE_OUT_MS);
        if (penEl) {
          const lastPt = endpoints[endpoints.length - 1].end;
          penEl.setAttribute(
            "transform",
            `translate(${(lastPt.x + fadeProgress * 4).toFixed(2)}, ${(
              lastPt.y -
              fadeProgress * 6
            ).toFixed(2)}) rotate(-42)`,
          );
          penEl.style.opacity = `${Math.max(0, 1 - fadeProgress)}`;
        }
        if (fadeProgress < 1) {
          rafId = requestAnimationFrame(step);
        }
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, replayKey]);

  return (
    <div ref={containerRef} className="w-full">
      <svg
        viewBox="0 0 215 70"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full max-w-[144px] sm:max-w-[160px] h-auto aspect-[215/70] text-indigo-700 dark:text-sky-400 overflow-visible select-none"
        aria-label="Animated signature of Prateek Singh"
      >
        {SIGNATURE_STROKES.map((s, idx) => (
          <path
            key={idx}
            ref={(el) => {
              pathRefs.current[idx] = el;
            }}
            d={s.d}
            stroke="currentColor"
            strokeWidth={s.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: 0 }}
          />
        ))}

        {/* Angled Fountain Pen that tracks the active ink tip (0,0 = nib tip) */}
        <g
          ref={penGroupRef}
          style={{ opacity: 0 }}
          className="text-indigo-800 dark:text-sky-300 pointer-events-none"
        >
          {/* Nib tip sits at (0, 0), pen body extends upward-right along +X before -45deg rotation */}
          <path
            d="M 0 0 L 7 -3.2 L 7 3.2 Z"
            fill="currentColor"
            opacity="0.9"
          />
          <path
            d="M 7 -3.4 L 13 -4.5 L 13 4.5 L 7 3.4 Z"
            fill="var(--background, #fff)"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <rect
            x="13"
            y="-4.6"
            width="4"
            height="9.2"
            rx="0.6"
            fill="currentColor"
          />
          <rect
            x="17"
            y="-4.3"
            width="20"
            height="8.6"
            rx="1.8"
            fill="var(--background, #fff)"
            stroke="currentColor"
            strokeWidth="1.45"
          />
          <line
            x1="21"
            y1="-2.2"
            x2="33"
            y2="-2.2"
            stroke="currentColor"
            strokeWidth="0.9"
            opacity="0.45"
          />
        </g>
      </svg>
    </div>
  );
}

const BUILD_HASH = process.env.NEXT_PUBLIC_GIT_COMMIT_SHA || "main";

export function Footer() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [visits, setVisits] = React.useState<number | null>(null);
  const [todayDate, setTodayDate] = React.useState<string>("2026-12-08");
  const [signatureReplayKey, setSignatureReplayKey] = React.useState(0);

  React.useEffect(() => {
    const dateTimer = setTimeout(() => {
      setTodayDate(new Date().toISOString().slice(0, 10));
    }, 0);

    const hasVisited =
      typeof window !== "undefined" &&
      sessionStorage.getItem("portfolio_home_visited");

    if (isHomePage && !hasVisited) {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("portfolio_home_visited", "true");
      }
      fetch("/api/visits", { method: "POST" })
        .then((res) => res.json())
        .then((data) => {
          if (typeof data?.visits === "number") setVisits(data.visits);
        })
        .catch(() => {
          fetch("/api/visits")
            .then((r) => r.json())
            .then((d) => setVisits(d?.visits ?? null))
            .catch(() => setVisits(null));
        });
    } else {
      fetch("/api/visits")
        .then((res) => res.json())
        .then((data) => {
          if (typeof data?.visits === "number") setVisits(data.visits);
        })
        .catch(() => setVisits(null));
    }

    return () => clearTimeout(dateTimer);
  }, [isHomePage]);

  return (
    <footer className="w-full overflow-hidden flex flex-col items-center">
      {/* Top Architectural Separator Band dividing page content from footer */}
      <HatchedSeparator borderTop />

      {/* Wordmark & Tagline Header Band */}
      <FullScreenBand>
        <div className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <Link
            href="/"
            className="font-sans text-2xl sm:text-[28px] font-black tracking-tight leading-none select-none transition-opacity hover:opacity-80 text-transparent"
            style={{
              WebkitTextStroke:
                "1px color-mix(in oklab, var(--foreground) 32%, transparent)",
            }}
          >
            prateekdev.me
          </Link>
          <p className="text-[11px] sm:text-xs font-mono text-muted-foreground/80">
            Systems engineering, algorithms &amp; technical journal.
          </p>
        </div>
      </FullScreenBand>

      {/* Row 1: Crafted By | Build (GitHub Commit Hash) | Date | Visits */}
      <FullScreenBand>
        <div className="grid grid-cols-2 sm:grid-cols-4 font-mono text-xs">
          <div className="p-3 sm:p-3.5 min-w-0 border-r border-b sm:border-b-0 border-black/[0.08] dark:border-white/[0.09] space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              CRAFTED BY
            </div>
            <a
              href="https://github.com/PrateekSingh2"
              target="_blank"
              rel="noreferrer"
              className="block font-medium text-foreground underline underline-offset-4 decoration-foreground/30 hover:text-primary hover:decoration-primary transition-colors truncate"
            >
              @PrateekSingh2
            </a>
          </div>

          <div className="p-3 sm:p-3.5 min-w-0 sm:border-r border-b sm:border-b-0 border-black/[0.08] dark:border-white/[0.09] space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              BUILD
            </div>
            <a
              href={`https://github.com/PrateekSingh2/Portfolio/commit/${BUILD_HASH}`}
              target="_blank"
              rel="noreferrer"
              title={`Deployment commit ${BUILD_HASH}`}
              className="block font-medium text-foreground underline underline-offset-4 decoration-foreground/30 hover:text-primary hover:decoration-primary transition-colors tabular-nums"
            >
              {BUILD_HASH}
            </a>
          </div>

          <div className="p-3 sm:p-3.5 min-w-0 border-r border-black/[0.08] dark:border-white/[0.09] space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              DATE
            </div>
            <div
              suppressHydrationWarning
              className="font-medium text-foreground tabular-nums"
            >
              {todayDate}
            </div>
          </div>

          <div className="p-3 sm:p-3.5 min-w-0 space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              VISITS
            </div>
            <div className="font-medium text-foreground tabular-nums">
              {visits !== null ? visits.toLocaleString() : "..."}
            </div>
          </div>
        </div>
      </FullScreenBand>

      {/* Row 2: Deployed On | Source Code | License | Typeface */}
      <FullScreenBand>
        <div className="grid grid-cols-2 sm:grid-cols-4 font-mono text-xs">
          <div className="p-3 sm:p-3.5 min-w-0 border-r border-b sm:border-b-0 border-black/[0.08] dark:border-white/[0.09] space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              DEPLOYED ON
            </div>
            <div className="font-medium text-foreground flex items-center gap-1.5">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="w-3.5 h-3.5 text-foreground shrink-0"
              >
                <path d="M4.8 9.2 7.6 12 4.8 14.8 2 12Z" />
                <path d="M8.4 10.2V5.6l2.8-2.8L14 5.6 9.8 9.8Z" />
                <path d="M8.4 13.8 9.8 14.2 14 18.4l-2.8 2.8-2.8-2.8Z" />
                <path d="M9.8 11.2 17.4 8.6 21.2 12l-3.8 3.4-7.6-2.6Z" />
              </svg>
              <span>Netlify</span>
            </div>
          </div>

          <div className="p-3 sm:p-3.5 min-w-0 sm:border-r border-b sm:border-b-0 border-black/[0.08] dark:border-white/[0.09] space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              SOURCE CODE
            </div>
            <a
              href="https://github.com/PrateekSingh2/Portfolio"
              target="_blank"
              rel="noreferrer"
              className="block font-medium text-foreground underline underline-offset-4 decoration-foreground/30 hover:text-primary hover:decoration-primary transition-colors"
            >
              GitHub
            </a>
          </div>

          <div className="p-3 sm:p-3.5 min-w-0 border-r border-black/[0.08] dark:border-white/[0.09] space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              LICENSE
            </div>
            <a
              href="https://github.com/PrateekSingh2/Portfolio/blob/main/LICENSE"
              target="_blank"
              rel="noreferrer"
              className="block font-medium text-foreground underline underline-offset-4 decoration-foreground/30 hover:text-primary hover:decoration-primary transition-colors"
            >
              MIT License
            </a>
          </div>

          <div className="p-3 sm:p-3.5 min-w-0 space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              TYPEFACE
            </div>
            <div className="font-medium text-foreground">Inter &amp; Mono</div>
          </div>
        </div>
      </FullScreenBand>

      {/* Row 3: Stack | Analytics | For Agents */}
      <FullScreenBand>
        <div className="grid grid-cols-2 sm:grid-cols-4 font-mono text-xs">
          <div className="col-span-2 p-3.5 sm:border-r border-b sm:border-b-0 border-black/[0.08] dark:border-white/[0.09] space-y-1.5">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              STACK
            </div>
            <ul className="space-y-1 text-foreground/90">
              <li>next@16.2.11</li>
              <li>react@19.2.4</li>
              <li>@base-ui/react@1.6.0</li>
              <li>framer-motion@12.42.2</li>
              <li>tailwindcss@4</li>
            </ul>
          </div>

          <div className="p-3 sm:p-3.5 min-w-0 border-r border-black/[0.08] dark:border-white/[0.09] space-y-1.5">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              ANALYTICS
            </div>
            <ul className="space-y-1 text-foreground/90">
              <li>GitHub GraphQL</li>
              <li>CP Telemetry</li>
              <li>Visits API</li>
            </ul>
          </div>

          <div className="p-3 sm:p-3.5 min-w-0 space-y-1.5">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              FOR AGENTS
            </div>
            <ul className="space-y-1">
              <li>
                <a
                  href="/llms.txt"
                  target="_blank"
                  rel="noreferrer"
                  className="text-foreground underline underline-offset-4 decoration-foreground/30 hover:text-primary hover:decoration-primary transition-colors"
                >
                  llms.txt
                </a>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noreferrer"
                  className="text-foreground underline underline-offset-4 decoration-foreground/30 hover:text-primary hover:decoration-primary transition-colors"
                >
                  sitemap.xml
                </a>
              </li>
            </ul>
          </div>
        </div>
      </FullScreenBand>

      {/* Row 4: Inspired By | Links | Approved By (Pen-Drawn Animated Signature + Tap to Replay) */}
      <FullScreenBand>
        <div className="relative grid grid-cols-2 sm:grid-cols-4 font-mono text-xs">
          <div className="col-span-2 p-3.5 sm:border-r border-b sm:border-b-0 border-black/[0.08] dark:border-white/[0.09] space-y-1.5">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              INSPIRED BY
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-foreground/90">
              <ul className="space-y-1">
                <li>Tailwind CSS</li>
                <li>Vercel</li>
                <li>Chánh Đại</li>
                <li>Linear</li>
              </ul>
              <ul className="space-y-1">
                <li>shadcn/ui</li>
                <li>Apple</li>
                <li>Devouring Details</li>
                <li>Making Software</li>
              </ul>
            </div>
          </div>

          <div className="p-3 sm:p-3.5 min-w-0 border-r border-black/[0.08] dark:border-white/[0.09] space-y-1.5">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
              LINKS
            </div>
            <ul className="space-y-1">
              <li>
                <Link
                  href="/contact"
                  className="text-foreground underline underline-offset-4 decoration-foreground/30 hover:text-primary hover:decoration-primary transition-colors"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="text-foreground underline underline-offset-4 decoration-foreground/30 hover:text-primary hover:decoration-primary transition-colors"
                >
                  Projects
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-foreground underline underline-offset-4 decoration-foreground/30 hover:text-primary hover:decoration-primary transition-colors"
                >
                  Blog
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/PrateekSingh2"
                  target="_blank"
                  rel="noreferrer"
                  className="text-foreground underline underline-offset-4 decoration-foreground/30 hover:text-primary hover:decoration-primary transition-colors"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/in/rajawatprateeksingh/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-foreground underline underline-offset-4 decoration-foreground/30 hover:text-primary hover:decoration-primary transition-colors"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>

          {/* Interactive Tap-to-Replay Pen Signature Cell */}
          <button
            type="button"
            onClick={() => setSignatureReplayKey((k) => k + 1)}
            title="Tap to draw signature again"
            aria-label="Approved by Prateek Singh — tap to draw signature again"
            className="relative p-3.5 flex flex-col justify-between text-left cursor-pointer hover:bg-black/[0.015] dark:hover:bg-white/[0.02] transition-colors group/sig"
          >
            <div className="w-full flex items-center justify-between gap-1">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground/65">
                APPROVED BY
              </span>
            </div>

            <div className="flex flex-col items-start justify-center py-1 w-full">
              <AnimatedSignature replayKey={signatureReplayKey} />
            </div>

            <div className="w-full pt-2 border-t border-black/[0.08] dark:border-white/[0.09] flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-foreground/90">
                PRATEEK SINGH
              </span>
            </div>

            {/* Mobile & Tablet subtle hint */}
            <span className="lg:hidden mt-1.5 font-[family-name:var(--font-caveat)] text-base font-medium text-muted-foreground/85 flex items-center gap-1">
              <span>tap to draw again</span>
              <span aria-hidden="true">↺</span>
            </span>
          </button>

          {/* Desktop Handwritten Arrow Marker pointing directly to Signature ("tap to draw again") */}
          <div
            aria-hidden="true"
            className="hidden lg:flex flex-col items-start absolute left-[calc(100%+12px)] top-1/2 -translate-y-4 text-primary/85 select-none pointer-events-none"
          >
            <svg
              width="48"
              height="32"
              viewBox="0 0 48 32"
              fill="none"
              className="-ml-7 mb-0.5"
            >
              <path
                d="M 38 28 C 36 14, 24 7, 5 10"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
              />
              <path
                d="M 12 5 L 4 10 L 12.5 14.5"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-[family-name:var(--font-caveat)] text-xl font-semibold leading-none -rotate-2 whitespace-nowrap">
              tap to draw again
            </span>
          </div>
        </div>
      </FullScreenBand>

      {/* Separator above large WaterText wordmark */}
      <HatchedSeparator showDimension={false} />

      {/* Interactive Large Water-Refraction Wordmark */}
      <div className="w-full border-b border-black/[0.08] dark:border-white/[0.09] pt-5 flex items-center justify-center">
        <WaterText />
      </div>

      {/* Bottom Live Viewport Width Architectural Dimension Rule (1536) */}
      <ViewportDimensionRule />
    </footer>
  );
}
