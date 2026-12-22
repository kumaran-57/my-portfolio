"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import type { PortalMode } from "./MonolithGeometry";
import { StaticHeroFallback } from "./StaticHeroFallback";
import { SceneErrorBoundary } from "./SceneErrorBoundary";

const LazyPortalScene = dynamic(() => import("./PortalScene"), {
  ssr: false,
  loading: () => <StaticHeroFallback reason="static" />,
});

const PORTAL_MODES: { id: PortalMode; label: string }[] = [
  { id: "monolith", label: "Monolith" },
  { id: "neural", label: "Neural Grid" },
  { id: "overdrive", label: "Overdrive" },
];

export function HeroCanvasWrapper() {
  const prefersReducedMotion = useReducedMotion();
  const webglCapability = useWebGLSupport();
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const [mode, setMode] = useState<PortalMode>("monolith");
  const [pulseCount, setPulseCount] = useState(0);

  const allowContinuousMotion =
    motionOverride !== null ? motionOverride : !prefersReducedMotion;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateViewport = () => {
      setIsMobile(window.innerWidth < 768);
    };
    updateViewport();
    window.addEventListener("resize", updateViewport, { passive: true });
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !allowContinuousMotion) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const heroHeight = Math.max(window.innerHeight, 640);
        const progress = Math.min(1, Math.max(0, window.scrollY / heroHeight));
        setScrollProgress(progress);
        rafId = 0;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [allowContinuousMotion]);

  useEffect(() => {
    if (typeof window === "undefined" || !allowContinuousMotion || isMobile) {
      return;
    }

    let rafId = 0;
    const onPointerMove = (event: PointerEvent) => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const nx = (event.clientX / window.innerWidth) * 2 - 1;
        const ny = (event.clientY / window.innerHeight) * 2 - 1;
        setPointerOffset({ x: nx, y: ny });
        rafId = 0;
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [allowContinuousMotion, isMobile]);

  if (webglCapability === "checking") {
    return <StaticHeroFallback reason="static" />;
  }

  if (webglCapability === "unsupported") {
    return <StaticHeroFallback reason="no-webgl" />;
  }

  if (contextLost) {
    return <StaticHeroFallback reason="error" />;
  }

  return (
    <SceneErrorBoundary fallback={<StaticHeroFallback reason="error" />}>
      <div
        className="relative h-full w-full cursor-grab active:cursor-grabbing"
        data-testid="webgl-hero-container"
        data-motion-mode={allowContinuousMotion ? "active" : "reduced"}
      >
        <LazyPortalScene
          isMobile={isMobile}
          animate={allowContinuousMotion}
          scrollProgress={scrollProgress}
          pointerOffset={pointerOffset}
          mode={mode}
          pulseCount={pulseCount}
          onCoreClick={() => setPulseCount((prev) => prev + 1)}
          onContextLost={() => setContextLost(true)}
        />

        {/* Interactive 3D Controls HUD */}
        <div className="pointer-events-auto absolute bottom-5 right-5 z-20 flex flex-wrap items-center gap-2 border border-border/90 bg-obsidian/85 px-3 py-2 backdrop-blur-sm">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="3D portal mode"
          >
            {PORTAL_MODES.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMode(item.id);
                    setPulseCount((prev) => prev + 1);
                  }}
                  aria-pressed={active}
                  className={`px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-wider transition-colors ${
                    active
                      ? "border border-gold bg-gold/15 text-gold"
                      : "border border-border bg-graphite text-muted hover:text-ivory"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden font-mono-label text-[10px] uppercase tracking-wider text-muted xl:inline">
              Drag to Orbit · Click Core
            </span>
            <button
              type="button"
              onClick={() => setMotionOverride(!allowContinuousMotion)}
              aria-pressed={allowContinuousMotion}
              className="inline-flex items-center gap-1 border border-border bg-graphite px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-wider text-ivory transition-colors hover:border-gold"
            >
              {allowContinuousMotion ? (
                <>
                  <Pause className="h-3 w-3 text-gold" aria-hidden="true" />
                  Spin: On
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 text-digital-blue" aria-hidden="true" />
                  Spin: Off
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setPulseCount((prev) => prev + 1)}
              className="inline-flex items-center gap-1 border border-border bg-graphite px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-wider text-digital-blue transition-colors hover:border-digital-blue hover:text-ivory"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Pulse
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("monolith");
                setPointerOffset({ x: 0, y: 0 });
                setPulseCount((prev) => prev + 1);
              }}
              aria-label="Reset 3D portal mode"
              className="inline-flex items-center border border-border bg-graphite p-1 text-muted transition-colors hover:border-gold hover:text-gold"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </SceneErrorBoundary>
  );
}
