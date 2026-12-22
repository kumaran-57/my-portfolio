"use client";

import { useEffect, useRef } from "react";
import { APPEARANCE_CHANGE, getAppearance } from "@/lib/appearance";
import { getPortfolioTheme, THEME_CHANGE } from "@/lib/theme";

interface Point {
  x: number;
  y: number;
  time: number;
}

const TRAIL_MS = 360;
const BURST_MS = 640;

export function PointerEffects() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const trail: Point[] = [];
    const bursts: Point[] = [];
    let frame = 0;
    let width = 0;
    let height = 0;

    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      trail.length = 0;
      bursts.length = 0;
      context!.clearRect(0, 0, width, height);
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas!.width = Math.round(width * ratio);
      canvas!.height = Math.round(height * ratio);
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
      clear();
    }

    function draw(time: number) {
      frame = 0;
      const ctx = context!;
      ctx.clearRect(0, 0, width, height);
      while (trail[0] && time - trail[0].time >= TRAIL_MS) trail.shift();
      while (bursts[0] && time - bursts[0].time >= BURST_MS) bursts.shift();

      const light = getPortfolioTheme() === "light";
      const matrix = getAppearance() === "matrix";
      ctx.lineCap = "round";
      ctx.shadowColor = matrix ? (light ? "#238443" : "#45ff86") : light ? "#4676a6" : "#79a9fa";
      ctx.shadowBlur = light ? 4 : 14;
      let from = trail[0];
      for (const point of trail.slice(1)) {
        const opacity = 1 - Math.max(0, time - point.time) / TRAIL_MS;
        ctx.beginPath();
        ctx.moveTo(from!.x, from!.y);
        ctx.lineTo(point.x, point.y);
        ctx.lineWidth = 0.8 + 2.7 * opacity;
        ctx.strokeStyle = `hsla(${matrix ? 130 : 255 - 65 * opacity}, ${light ? "78%, 36%" : "98%, 76%"}, ${opacity * 0.85})`;
        ctx.stroke();
        from = point;
      }

      for (const burst of bursts) {
        const progress = Math.max(0, time - burst.time) / BURST_MS;
        const distance = 1 - (1 - progress) ** 3;
        ctx.lineWidth = 1.6 - progress;
        ctx.strokeStyle = `hsla(${matrix ? 130 : 188}, 90%, ${light ? 30 : 76}%, ${(1 - progress) ** 2})`;
        ctx.beginPath();
        ctx.arc(burst.x, burst.y, 5 + 43 * distance, 0, Math.PI * 2);
        ctx.stroke();

        for (let index = 0; index < 12; index++) {
          const angle = index * Math.PI / 6;
          const radius = 10 + distance * (index % 2 === 0 ? 66 : 48);
          const x = Math.cos(angle);
          const y = Math.sin(angle);
          ctx.strokeStyle = `hsla(${matrix ? 130 : index % 2 === 0 ? 201 : 274}, 83%, ${light ? 37 : 79}%, ${1 - progress})`;
          ctx.beginPath();
          ctx.moveTo(burst.x + x * (radius - 8 * (1 - progress)), burst.y + y * (radius - 8 * (1 - progress)));
          ctx.lineTo(burst.x + x * radius, burst.y + y * radius);
          ctx.stroke();
        }
      }

      if (trail.length > 0 || bursts.length > 0) schedule();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function move(event: PointerEvent) {
      if (!canAnimate() || (event.pointerType !== "mouse" && event.pointerType !== "pen")) return;

      const point = { x: event.clientX, y: event.clientY, time: performance.now() };
      const last = trail.at(-1);
      if (last && Math.hypot(point.x - last.x, point.y - last.y) < 2) return;
      trail.push(point);
      if (trail.length > 34) trail.shift();
      schedule();
    }

    function burst(event: PointerEvent) {
      if (!canAnimate() || !event.isPrimary || event.button !== 0) return;

      bursts.push({ x: event.clientX, y: event.clientY, time: performance.now() });
      if (bursts.length > 8) bursts.shift();
      schedule();
    }

    function canAnimate() {
      return motion.matches;
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", burst, { passive: true, capture: true });
    window.addEventListener("blur", clear);
    window.addEventListener(THEME_CHANGE, clear);
    window.addEventListener(APPEARANCE_CHANGE, clear);
    motion.addEventListener("change", clear);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", burst, true);
      window.removeEventListener("blur", clear);
      window.removeEventListener(THEME_CHANGE, clear);
      window.removeEventListener(APPEARANCE_CHANGE, clear);
      motion.removeEventListener("change", clear);
      clear();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-effects" />;
}
