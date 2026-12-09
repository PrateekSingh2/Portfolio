"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const emptySubscribe = () => () => {};

export function InteractiveBackground() {
  const { theme, resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = Math.round((e.clientX / window.innerWidth) * 100);
      const y = Math.round((e.clientY / window.innerHeight) * 100);
      setMousePos({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  if (!mounted) return null;

  const isDark = (resolvedTheme || theme) === "dark";

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-50 overflow-hidden select-none"
    >
      {/* =========================================================================
          LIGHT THEME: Rich Peach → Blush Rose → Lilac Gradient + Rough Sand Dots
         ========================================================================= */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
          isDark ? "opacity-0" : "opacity-100"
        }`}
      >
        {/* Layer 1: Base seamless gradient canvas */}
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat opacity-85"
          style={{
            backgroundImage: "url('/ambient-mesh-bg.png')",
          }}
        />

        {/* Layer 2: Richer, deeper multi-stop warm-to-lilac gradient sweep */}
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            background: `
              radial-gradient(ellipse 68% 60% at 8% 18%, rgba(255, 206, 168, 0.78), transparent 62%),
              radial-gradient(ellipse 64% 58% at 10% 88%, rgba(255, 198, 166, 0.72), transparent 60%),
              radial-gradient(ellipse 68% 58% at 92% 14%, rgba(242, 196, 255, 0.78), transparent 64%),
              radial-gradient(ellipse 65% 58% at 88% 88%, rgba(235, 198, 255, 0.72), transparent 62%),
              radial-gradient(ellipse 60% 50% at 50% 48%, rgba(255, 208, 224, 0.65), transparent 68%),
              linear-gradient(112deg, #FFE0C2 0%, #FFDCD2 20%, #FFD5DC 42%, #FBD6EE 66%, #F2D2FF 86%, #EAD6FF 100%)
            `,
            mixBlendMode: "multiply",
            opacity: 0.72,
          }}
        />

        {/* Layer 3: Subtle dynamic ambient cursor glow */}
        <div
          className="absolute inset-0 w-full h-full transition-transform duration-1000 ease-out"
          style={{
            background: `radial-gradient(circle 440px at ${mousePos.x}% ${mousePos.y}%, rgba(255, 250, 245, 0.42), transparent 78%)`,
          }}
        />

        {/* Layer 4: Fine Sand Texture Asset Overlay */}
        <div
          className="absolute inset-0 w-full h-full pointer-events-none opacity-45 mix-blend-multiply"
          style={{
            backgroundImage: "url('/sand-grain.png')",
            backgroundRepeat: "repeat",
            backgroundSize: "190px 190px",
          }}
        />

        {/* Layer 5: Crisp Stippled Micro Sand-Dots (rough tactile paper grit) */}
        <div
          className="absolute inset-0 w-full h-full pointer-events-none opacity-60 mix-blend-multiply"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='sandDotsLight'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.35' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='linear' slope='1.7' intercept='-0.38'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23sandDotsLight)' opacity='0.52'/%3E%3C/svg%3E")`,
            backgroundRepeat: "repeat",
            backgroundSize: "120px 120px",
          }}
        />
      </div>

      {/* =========================================================================
          DARK THEME: Deep Obsidian Multi-Gradient Aura + Stippled Cosmic Sand Grit
         ========================================================================= */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
          isDark ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Layer 1: Multi-stop Deep Obsidian → Midnight Slate → Twilight Canvas */}
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            background:
              "linear-gradient(125deg, #060912 0%, #09101d 38%, #0b0e1c 68%, #070911 100%)",
          }}
        />

        {/* Layer 2: Richer Blueprint Cobalt / Cyan / Indigo Atmospheric Gradient Blooms */}
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            background: `
              radial-gradient(ellipse 75% 48% at 50% 0%, rgba(56, 189, 248, 0.19), transparent 65%),
              radial-gradient(ellipse 65% 52% at 10% 22%, rgba(37, 99, 235, 0.16), transparent 60%),
              radial-gradient(ellipse 70% 56% at 90% 80%, rgba(14, 165, 233, 0.14), transparent 65%),
              radial-gradient(ellipse 55% 48% at 88% 18%, rgba(99, 102, 241, 0.13), transparent 58%),
              radial-gradient(ellipse 55% 45% at 10% 85%, rgba(56, 189, 248, 0.10), transparent 55%)
            `,
            mixBlendMode: "screen",
          }}
        />

        {/* Layer 3: Dynamic Ambient Cursor Aura */}
        <div
          className="absolute inset-0 w-full h-full transition-transform duration-1000 ease-out"
          style={{
            background: `radial-gradient(circle 480px at ${mousePos.x}% ${mousePos.y}%, rgba(56, 189, 248, 0.10), rgba(37, 99, 235, 0.045) 42%, transparent 80%)`,
          }}
        />

        {/* Layer 4: Fine Stippled Sand Dots Texture for Dark Surface */}
        <div
          className="absolute inset-0 w-full h-full pointer-events-none opacity-50 mix-blend-overlay"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='sandDotsDark'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.35' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='linear' slope='1.65' intercept='-0.35'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23sandDotsDark)' opacity='0.55'/%3E%3C/svg%3E")`,
            backgroundRepeat: "repeat",
            backgroundSize: "120px 120px",
          }}
        />
      </div>
    </div>
  );
}
