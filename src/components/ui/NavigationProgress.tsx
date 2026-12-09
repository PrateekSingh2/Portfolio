"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

const NAV_START_EVENT = "portfolio:nav-start";

/**
 * Call before programmatic `router.push(...)` so global loading feedback triggers immediately.
 */
export function startNavigationProgress(targetHref?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(NAV_START_EVENT, { detail: { href: targetHref || "" } }),
  );
}

export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchStr = searchParams?.toString() || "";
  const routeKey = `${pathname}?${searchStr}`;

  const [navigating, setNavigating] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [showCornerPill, setShowCornerPill] = React.useState(false);

  const prevRouteRef = React.useRef(routeKey);
  const rampIntervalRef = React.useRef<ReturnType<typeof setInterval> | null>(
    null,
  );
  const pillTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const doneTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAllTimers = React.useCallback(() => {
    if (rampIntervalRef.current) clearInterval(rampIntervalRef.current);
    if (pillTimerRef.current) clearTimeout(pillTimerRef.current);
    if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
    if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
    rampIntervalRef.current = null;
    pillTimerRef.current = null;
    safetyTimerRef.current = null;
    doneTimerRef.current = null;
  }, []);

  const finishProgress = React.useCallback(() => {
    clearAllTimers();
    setProgress(100);
    setShowCornerPill(false);
    doneTimerRef.current = setTimeout(() => {
      setNavigating(false);
      setProgress(0);
    }, 220);
  }, [clearAllTimers]);

  const beginProgress = React.useCallback(() => {
    clearAllTimers();
    setNavigating(true);
    setProgress(18);
    setShowCornerPill(false);

    pillTimerRef.current = setTimeout(() => {
      setShowCornerPill(true);
    }, 120);

    rampIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        const step = Math.max(1.2, (92 - prev) * 0.14);
        return Math.min(90, prev + step);
      });
    }, 140);

    safetyTimerRef.current = setTimeout(() => {
      finishProgress();
    }, 10000);
  }, [clearAllTimers, finishProgress]);

  // Complete navigation indicator as soon as route commits
  React.useEffect(() => {
    if (prevRouteRef.current !== routeKey) {
      prevRouteRef.current = routeKey;
      finishProgress();
    }
  }, [routeKey, finishProgress]);

  // Listen for internal link clicks and programmatic navigation events
  React.useEffect(() => {
    const handleNavStart = (e: Event) => {
      const detail = (e as CustomEvent<{ href?: string }>).detail;
      const targetHref = detail?.href;
      if (targetHref && typeof window !== "undefined") {
        try {
          const dest = new URL(targetHref, window.location.href);
          if (
            dest.pathname === window.location.pathname &&
            dest.search === window.location.search
          ) {
            return;
          }
        } catch {
          // continue
        }
      }
      beginProgress();
    };

    const handleDocClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const hrefAttr = anchor.getAttribute("href");
      if (!hrefAttr || hrefAttr.startsWith("#")) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      try {
        const dest = new URL(anchor.href, window.location.href);
        if (dest.origin !== window.location.origin) return;
        if (
          dest.pathname === window.location.pathname &&
          dest.search === window.location.search
        ) {
          return;
        }
        beginProgress();
      } catch {
        // ignore invalid hrefs
      }
    };

    window.addEventListener(NAV_START_EVENT, handleNavStart);
    document.addEventListener("click", handleDocClick, true);
    return () => {
      window.removeEventListener(NAV_START_EVENT, handleNavStart);
      document.removeEventListener("click", handleDocClick, true);
      clearAllTimers();
    };
  }, [beginProgress, clearAllTimers]);

  if (!navigating) return null;

  return (
    <>
      {/* Instant Top Route Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[110] h-[2.5px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-primary shadow-[0_0_10px_var(--primary)] transition-[width,opacity] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Subtle Bottom-Left Status Pill matching localhost indicator slot */}
      {showCornerPill && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 z-[105] pointer-events-none inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-black/[0.14] dark:border-white/[0.16] bg-white/85 dark:bg-[#0c1017]/85 backdrop-blur-xl shadow-lg text-[11px] font-mono text-foreground animate-in fade-in-0 slide-in-from-bottom-2 duration-150"
        >
          <Loader2 className="w-3.5 h-3.5 animate-spin text-primary shrink-0" />
          <span>Loading page...</span>
        </div>
      )}
    </>
  );
}
