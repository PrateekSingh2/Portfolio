"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

const emptySubscribe = () => () => {};

/**
 * Architectural precision cursor reticle with magnetic hover expansion,
 * subtle live coordinate telemetry, and click pulse feedback.
 */
export function CursorReticle() {
  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const pathname = usePathname();
  const isCliPage = pathname === "/cli" || pathname?.startsWith("/cli/");

  const ringRef = React.useRef<HTMLDivElement>(null);
  const dotRef = React.useRef<HTMLDivElement>(null);
  const coordRef = React.useRef<HTMLSpanElement>(null);
  const pulseRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!isClient || isCliPage) return;
    if (typeof window === "undefined") return;
    if (window.innerWidth < 1024) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const target = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let visible = false;
    let isInteractive = false;
    let rafId = 0;

    const show = () => {
      if (!visible) {
        visible = true;
        if (ringRef.current) ringRef.current.style.opacity = "1";
        if (dotRef.current) dotRef.current.style.opacity = "1";
      }
    };

    const hide = () => {
      visible = false;
      if (ringRef.current) ringRef.current.style.opacity = "0";
      if (dotRef.current) dotRef.current.style.opacity = "0";
    };

    const onMouseMove = (e: MouseEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (ringPos.x < 0) {
        ringPos.x = e.clientX;
        ringPos.y = e.clientY;
      }
      show();

      const el = e.target as HTMLElement | null;
      const interactiveEl = el?.closest(
        'a, button, [role="button"], input, textarea, select, [data-cursor-active="true"]',
      );
      const nextInteractive = Boolean(interactiveEl);
      if (nextInteractive !== isInteractive) {
        isInteractive = nextInteractive;
        if (ringRef.current) {
          ringRef.current.dataset.active = isInteractive ? "true" : "false";
        }
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      const pulse = pulseRef.current;
      if (!pulse) return;
      pulse.style.transform = `translate3d(${e.clientX - 18}px, ${e.clientY - 18}px, 0) scale(0.55)`;
      pulse.style.opacity = "0.7";
      pulse.style.transition = "none";
      void pulse.offsetWidth;
      pulse.style.transition =
        "transform 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 420ms ease-out";
      pulse.style.transform = `translate3d(${e.clientX - 18}px, ${e.clientY - 18}px, 0) scale(1.9)`;
      pulse.style.opacity = "0";
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    document.addEventListener("mouseleave", hide);

    const tick = () => {
      ringPos.x += (target.x - ringPos.x) * 0.22;
      ringPos.y += (target.y - ringPos.y) * 0.22;

      if (ringRef.current && visible) {
        const scale = isInteractive ? 1.38 : 1;
        ringRef.current.style.transform = `translate3d(${(
          ringPos.x - 14
        ).toFixed(2)}px, ${(ringPos.y - 14).toFixed(2)}px, 0) scale(${scale})`;
      }

      if (dotRef.current && visible) {
        dotRef.current.style.transform = `translate3d(${(target.x - 2).toFixed(
          2,
        )}px, ${(target.y - 2).toFixed(2)}px, 0)`;
      }

      if (coordRef.current && visible) {
        coordRef.current.textContent = `${Math.round(target.x)},${Math.round(
          target.y,
        )}`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("mouseleave", hide);
      cancelAnimationFrame(rafId);
    };
  }, [isClient, isCliPage]);

  if (!isClient || isCliPage) return null;

  return (
    <div
      className="hidden lg:block fixed inset-0 pointer-events-none select-none z-[9998]"
      aria-hidden="true"
    >
      {/* Spring-lagged Precision Blueprint Reticle + Coordinates */}
      <div
        ref={ringRef}
        data-active="false"
        className="fixed top-0 left-0 w-7 h-7 rounded-full border border-foreground/25 dark:border-sky-400/35 data-[active=true]:border-primary/80 data-[active=true]:bg-primary/5 transition-[border-color,background-color,opacity] duration-150 will-change-transform"
        style={{ opacity: 0 }}
      >
        {/* Tiny architectural crosshair ticks */}
        <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-px h-1.5 bg-foreground/30 dark:bg-sky-400/40" />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-px h-1.5 bg-foreground/30 dark:bg-sky-400/40" />
        <span className="absolute -left-1 top-1/2 -translate-y-1/2 h-px w-1.5 bg-foreground/30 dark:bg-sky-400/40" />
        <span className="absolute -right-1 top-1/2 -translate-y-1/2 h-px w-1.5 bg-foreground/30 dark:bg-sky-400/40" />

        {/* Live Coordinate Micro-Readout */}
        <span
          ref={coordRef}
          className="absolute left-8 top-6 font-mono text-[9px] leading-none tracking-tight text-muted-foreground/55 tabular-nums whitespace-nowrap"
        />
      </div>

      {/* Crisp Center Focal Dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1 h-1 rounded-full bg-primary/80 will-change-transform"
        style={{ opacity: 0 }}
      />

      {/* Click Pulse Ring */}
      <div
        ref={pulseRef}
        className="fixed top-0 left-0 w-9 h-9 rounded-full border border-primary/60 will-change-transform"
        style={{ opacity: 0 }}
      />
    </div>
  );
}
