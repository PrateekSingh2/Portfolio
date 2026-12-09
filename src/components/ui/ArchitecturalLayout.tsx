"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Full-screen edge-to-edge horizontal rule band with centered 768px vertical rails.
 */
export function FullScreenBand({
  children,
  className,
  innerClassName,
  borderTop = false,
  borderBottom = true,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  borderTop?: boolean;
  borderBottom?: boolean;
  id?: string;
}) {
  return (
    <div
      id={id}
      className={cn(
        "w-full",
        borderTop && "border-t border-black/[0.08] dark:border-white/[0.09]",
        borderBottom && "border-b border-black/[0.08] dark:border-white/[0.09]",
        className,
      )}
    >
      <div
        className={cn(
          "relative max-w-3xl mx-auto w-full border-x border-black/[0.08] dark:border-white/[0.09] bg-white/[0.03] dark:bg-white/[0.01]",
          innerClassName,
        )}
      >
        {/* Subtle Drafting Corner Crosshairs (+) on 768px rail intersections */}
        {borderTop && (
          <>
            <span
              aria-hidden="true"
              className="hidden sm:block absolute -top-[5px] -left-[5px] w-[9px] h-[9px] pointer-events-none select-none z-20 before:content-[''] before:absolute before:left-1/2 before:top-0 before:bottom-0 before:w-px before:-translate-x-1/2 before:bg-foreground/35 after:content-[''] after:absolute after:top-1/2 after:left-0 after:right-0 after:h-px after:-translate-y-1/2 after:bg-foreground/35"
            />
            <span
              aria-hidden="true"
              className="hidden sm:block absolute -top-[5px] -right-[5px] w-[9px] h-[9px] pointer-events-none select-none z-20 before:content-[''] before:absolute before:left-1/2 before:top-0 before:bottom-0 before:w-px before:-translate-x-1/2 before:bg-foreground/35 after:content-[''] after:absolute after:top-1/2 after:left-0 after:right-0 after:h-px after:-translate-y-1/2 after:bg-foreground/35"
            />
          </>
        )}
        {borderBottom && (
          <>
            <span
              aria-hidden="true"
              className="hidden sm:block absolute -bottom-[5px] -left-[5px] w-[9px] h-[9px] pointer-events-none select-none z-20 before:content-[''] before:absolute before:left-1/2 before:top-0 before:bottom-0 before:w-px before:-translate-x-1/2 before:bg-foreground/35 after:content-[''] after:absolute after:top-1/2 after:left-0 after:right-0 after:h-px after:-translate-y-1/2 after:bg-foreground/35"
            />
            <span
              aria-hidden="true"
              className="hidden sm:block absolute -bottom-[5px] -right-[5px] w-[9px] h-[9px] pointer-events-none select-none z-20 before:content-[''] before:absolute before:left-1/2 before:top-0 before:bottom-0 before:w-px before:-translate-x-1/2 before:bg-foreground/35 after:content-[''] after:absolute after:top-1/2 after:left-0 after:right-0 after:h-px after:-translate-y-1/2 after:bg-foreground/35"
            />
          </>
        )}
        {children}
      </div>
    </div>
  );
}

/**
 * Enclosed section heading row with full-screen top & bottom borders and soft typography.
 */
export function SectionHeaderBand({
  title,
  as = "h2",
  subtitle,
  rightSlot,
  id,
  borderTop = false,
}: {
  title: string;
  as?: "h1" | "h2";
  subtitle?: string;
  rightSlot?: React.ReactNode;
  id?: string;
  borderTop?: boolean;
}) {
  const HeadingTag = as;
  return (
    <FullScreenBand
      id={id}
      borderTop={borderTop}
      className={id ? "scroll-mt-24" : undefined}
    >
      <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-[2px] bg-primary/80 shrink-0"
          />
          <HeadingTag className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground font-sans">
            {title}
          </HeadingTag>
          {subtitle && (
            <span className="text-xs font-mono text-muted-foreground/75 truncate hidden sm:inline">
              {subtitle}
            </span>
          )}
        </div>
        {rightSlot}
      </div>
    </FullScreenBand>
  );
}

/**
 * 32px tall full-screen edge-to-edge diagonal hatched architectural separator.
 * Shows live measured height (32) on the outer right rail on desktop.
 */
export function HatchedSeparator({
  showDimension = true,
  borderTop = false,
  borderBottom = true,
  className,
}: {
  showDimension?: boolean;
  borderTop?: boolean;
  borderBottom?: boolean;
  className?: string;
}) {
  const bandRef = React.useRef<HTMLDivElement>(null);
  const [heightPx, setHeightPx] = React.useState(32);

  React.useEffect(() => {
    const el = bandRef.current;
    if (!el) return;
    const update = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) setHeightPx(h);
    };
    const t = setTimeout(update, 0);
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      clearTimeout(t);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      className={cn(
        "w-full",
        borderTop && "border-t border-black/[0.08] dark:border-white/[0.09]",
        borderBottom && "border-b border-black/[0.08] dark:border-white/[0.09]",
        className,
      )}
    >
      <div
        ref={bandRef}
        className="relative max-w-3xl mx-auto w-full h-6 sm:h-8 border-x border-black/[0.08] dark:border-white/[0.09]"
      >
        <div
          className="w-full h-full opacity-45 dark:opacity-35"
          style={{
            backgroundImage:
              "repeating-linear-gradient(315deg, currentColor 0, currentColor 1px, transparent 0, transparent 50%)",
            backgroundSize: "10px 10px",
            color: "color-mix(in oklab, var(--foreground) 22%, transparent)",
          }}
        />
        {showDimension && (
          <div
            aria-hidden="true"
            className="hidden md:flex items-center gap-1 absolute -right-10 top-0 bottom-0 text-[10px] font-mono text-muted-foreground/85 select-none pointer-events-none"
          >
            <div className="h-full flex flex-col items-center justify-between py-0.5">
              <span className="w-2 h-px bg-black/30 dark:bg-white/30" />
              <span className="w-px flex-1 bg-black/20 dark:bg-white/20" />
              <span className="w-2 h-px bg-black/30 dark:bg-white/30" />
            </div>
            <span suppressHydrationWarning className="tabular-nums">
              {heightPx}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Live-measured horizontal architectural dimension rule (<--- 768 --->).
 */
export function WidthDimensionRule({ className }: { className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [widthPx, setWidthPx] = React.useState(768);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const w = Math.round(el.getBoundingClientRect().width);
      if (w > 0) setWidthPx(w);
    };
    const t = setTimeout(update, 0);
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      clearTimeout(t);
      observer.disconnect();
    };
  }, []);

  return (
    <div className={cn("w-full", className)}>
      <div
        ref={ref}
        className="max-w-3xl mx-auto w-full flex items-center justify-between gap-2 py-1.5 text-xs sm:text-[13px] font-mono text-muted-foreground/85 select-none"
      >
        <div className="flex items-center flex-1">
          <span className="h-2.5 w-px bg-black/30 dark:bg-white/30 shrink-0" />
          <span className="text-[10px] leading-none text-muted-foreground/75 px-1">
            ←
          </span>
          <div className="h-px flex-1 bg-black/[0.16] dark:bg-white/[0.18]" />
        </div>
        <span
          suppressHydrationWarning
          className="px-2 tabular-nums tracking-wider font-semibold"
        >
          {widthPx}
        </span>
        <div className="flex items-center flex-1">
          <div className="h-px flex-1 bg-black/[0.16] dark:bg-white/[0.18]" />
          <span className="text-[10px] leading-none text-muted-foreground/75 px-1">
            →
          </span>
          <span className="h-2.5 w-px bg-black/30 dark:bg-white/30 shrink-0" />
        </div>
      </div>
    </div>
  );
}

/**
 * Live-measured full viewport width architectural rule (<--- 1536 --->).
 */
export function ViewportDimensionRule({ className }: { className?: string }) {
  const [viewportWidth, setViewportWidth] = React.useState(1536);

  React.useEffect(() => {
    const update = () => {
      setViewportWidth(window.innerWidth);
    };
    const t = setTimeout(update, 0);
    window.addEventListener("resize", update, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      className={cn(
        "w-full px-3 py-1.5 flex items-center justify-between gap-2 text-xs font-mono text-muted-foreground/80 select-none",
        className,
      )}
    >
      <div className="flex items-center flex-1">
        <span className="text-[9px] leading-none pr-1">←</span>
        <div className="h-px flex-1 bg-black/[0.16] dark:bg-white/[0.18]" />
      </div>
      <span suppressHydrationWarning className="px-2 tabular-nums">
        {viewportWidth}
      </span>
      <div className="flex items-center flex-1">
        <div className="h-px flex-1 bg-black/[0.16] dark:bg-white/[0.18]" />
        <span className="text-[9px] leading-none pl-1">→</span>
      </div>
    </div>
  );
}
