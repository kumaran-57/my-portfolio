"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { PortalMode } from "./MonolithGeometry";

const MODES: { id: PortalMode; label: string }[] = [
  { id: "monolith", label: "Monolith" },
  { id: "neural", label: "Neural Grid" },
  { id: "overdrive", label: "Overdrive" },
];

const SHARDS = [
  { top: "16%", left: "14%", depth: 56, size: 10, color: "#73e6f4", delay: "0s" },
  { top: "22%", right: "14%", depth: 82, size: 12, color: "#b8a8ff", delay: "0.6s" },
  { top: "70%", left: "12%", depth: 74, size: 9, color: "#b8a8ff", delay: "1.1s" },
  { top: "75%", right: "16%", depth: 62, size: 11, color: "#73e6f4", delay: "1.6s" },
  { top: "45%", left: "6%", depth: 92, size: 8, color: "#f079a4", delay: "0.8s" },
  { top: "46%", right: "8%", depth: 88, size: 9, color: "#73e6f4", delay: "1.9s" },
];

export function StaticHeroFallback({
  reason = "static",
  onEnableInteractive3D,
}: {
  reason?: "static" | "reduced-motion" | "no-webgl" | "error";
  onEnableInteractive3D?: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, rotX: 8, rotY: -12 });

  const [mode, setMode] = useState<PortalMode>("monolith");
  const [spinOverride, setSpinOverride] = useState<boolean | null>(null);
  const [rotation, setRotation] = useState({ x: 8, y: -12 });
  const [pulseKey, setPulseKey] = useState(0);

  const isSpinning =
    spinOverride !== null ? spinOverride : !prefersReducedMotion;
  const showControls = reason !== "static";

  const ringDuration =
    mode === "overdrive" ? "5s" : mode === "neural" ? "9s" : "14s";

  const coreAccent =
    mode === "neural"
      ? "#b8a8ff"
      : mode === "overdrive"
        ? "#73e6f4"
        : "#f079a4";

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    draggingRef.current = true;
    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      rotX: rotation.x,
      rotY: rotation.y,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!stageRef.current) return;

    if (draggingRef.current) {
      const dx = event.clientX - dragStartRef.current.x;
      const dy = event.clientY - dragStartRef.current.y;
      setRotation({
        x: Math.max(-28, Math.min(28, dragStartRef.current.rotX - dy * 0.16)),
        y: Math.max(-38, Math.min(38, dragStartRef.current.rotY + dx * 0.18)),
      });
      return;
    }

    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    setRotation({
      x: Number((8 - ny * 12).toFixed(2)),
      y: Number((-12 + nx * 18).toFixed(2)),
    });
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function triggerPulse() {
    setPulseKey((prev) => prev + 1);
  }

  return (
    <div
      ref={stageRef}
      data-testid="static-hero-fallback"
      data-fallback-reason={reason}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative flex h-full w-full cursor-grab select-none items-center justify-center overflow-hidden bg-transparent active:cursor-grabbing lg:justify-end lg:pr-[10%]"
    >
      {/* True CSS 3D Perspective Portal Astrolabe Overlay aligned with Glowing Arch */}
      <div
        className="relative flex h-[280px] w-[280px] items-center justify-center sm:h-[340px] sm:w-[340px] lg:h-[390px] lg:w-[390px]"
        style={{ perspective: "1100px" }}
      >
        <div
          className="relative flex h-full w-full items-center justify-center transition-transform duration-150 ease-out"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          }}
        >
          {/* Optional Neural Coordinate Halo */}
          {mode === "neural" ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 rounded-full border border-digital-blue/45"
              style={{
                transform: "translateZ(-30px)",
                backgroundImage:
                  "radial-gradient(circle, rgba(108, 159, 216, 0.16) 0%, transparent 70%)",
              }}
            />
          ) : null}

          {/* Outer Rotating Gold Gimbal Ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[210px] w-[210px] rounded-full border-2 border-gold/85 sm:h-[250px] sm:w-[250px]"
            style={{
              transform: "translateZ(42px) rotateX(22deg)",
              boxShadow: "0 0 28px rgba(212, 164, 95, 0.35)",
              animation: isSpinning
                ? `portalSpinCW ${ringDuration} linear infinite`
                : "none",
            }}
          />

          {/* Mid Digital-Blue Telemetry Ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[156px] w-[156px] rounded-full border border-dashed border-digital-blue/90 sm:h-[186px] sm:w-[186px]"
            style={{
              transform: "translateZ(68px) rotateY(28deg) rotateX(-18deg)",
              boxShadow: "0 0 20px rgba(108, 159, 216, 0.25)",
              animation: isSpinning
                ? `portalSpinCCW ${ringDuration} linear infinite`
                : "none",
            }}
          />

          {/* Shockwave Pulse Ring on Click */}
          {pulseKey > 0 ? (
            <div
              key={pulseKey}
              aria-hidden="true"
              className="pointer-events-none absolute h-20 w-20 rounded-full border-2 border-gold"
              style={{
                animation: "portalShockwave 0.75s ease-out forwards",
              }}
            />
          ) : null}

          {/* Interactive Clickable 3D Core Sigil */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerPulse();
            }}
            aria-label="Pulse 3D portal core"
            className="group relative flex h-12 w-12 items-center justify-center border-2 transition-transform duration-200 hover:scale-110 focus-visible:outline-gold"
            style={{
              transform: "translateZ(96px) rotate(45deg)",
              borderColor: coreAccent,
              backgroundColor: `${coreAccent}33`,
              boxShadow: `0 0 32px ${coreAccent}88`,
              animation: isSpinning
                ? "portalCoreSpin 9s linear infinite"
                : "none",
            }}
          >
            <span
              className="h-3.5 w-3.5 border"
              style={{
                borderColor: "#eef5ff",
                backgroundColor: coreAccent,
              }}
            />
          </button>

          {/* Floating Depth Shards */}
          {SHARDS.map((shard, idx) => (
            <div
              key={idx}
              aria-hidden="true"
              className="pointer-events-none absolute border"
              style={{
                top: shard.top,
                left: shard.left,
                right: shard.right,
                width: shard.size,
                height: shard.size,
                borderColor: shard.color,
                backgroundColor: `${shard.color}38`,
                transform: `translateZ(${shard.depth}px) rotate(45deg)`,
                animation: isSpinning
                  ? `portalFloat 3.6s ease-in-out ${shard.delay} infinite`
                  : "none",
              }}
            />
          ))}
        </div>
      </div>

      {/* Interactive 3D Controls HUD */}
      {showControls ? (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-auto absolute bottom-5 right-5 z-20 flex flex-wrap items-center gap-2 border border-border/90 bg-obsidian/85 px-3 py-2 backdrop-blur-sm"
        >
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="3D portal mode"
          >
            {MODES.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMode(item.id);
                    triggerPulse();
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

          <button
            type="button"
            onClick={() => setSpinOverride(!isSpinning)}
            aria-pressed={isSpinning}
            className="inline-flex items-center gap-1 border border-border bg-graphite px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-wider text-ivory transition-colors hover:border-gold"
          >
            {isSpinning ? (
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
            onClick={triggerPulse}
            className="inline-flex items-center gap-1 border border-border bg-graphite px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-wider text-digital-blue transition-colors hover:border-digital-blue hover:text-ivory"
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Pulse
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("monolith");
              setRotation({ x: 8, y: -12 });
              triggerPulse();
            }}
            aria-label="Reset 3D portal view"
            className="inline-flex items-center border border-border bg-graphite p-1 text-muted transition-colors hover:border-gold hover:text-gold"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
          </button>
          {reason === "reduced-motion" && onEnableInteractive3D ? (
            <button
              type="button"
              onClick={onEnableInteractive3D}
              className="border border-gold/60 bg-graphite px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-wider text-gold"
            >
              WebGL
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
