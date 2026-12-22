"use client";

import dynamic from "next/dynamic";
import gsap from "gsap";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from "react";
import { SceneErrorBoundary } from "@/components/3d/SceneErrorBoundary";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { getPortfolioTheme, subscribeToTheme } from "@/lib/theme";

const MotionScene = dynamic(() => import("./HeroLabScene"), { ssr: false });
const motionQuery = "(prefers-reduced-motion: no-preference)";
const webglQuery = "(any-pointer: fine) and (prefers-reduced-motion: no-preference)";
const skyline = [
  [-1, 8, 48], [4, 5, 69], [8, 5, 43], [12, 6, 33], [17, 5, 26], [21, 4, 14],
  [76, 5, 19], [80, 6, 32], [85, 5, 45], [89, 6, 35], [93, 4, 62], [97, 5, 50],
];

function observeMotion(listener: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

function canAnimate() {
  return window.matchMedia(motionQuery).matches;
}

function observeWebGLMotion(listener: () => void) {
  const query = window.matchMedia(webglQuery);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

function canRenderWebGL() {
  return window.matchMedia(webglQuery).matches;
}

function staticOnServer() {
  return false;
}

function darkThemeOnServer() {
  return "dark" as const;
}

function LiveLab({ layer, pointer, animate, hovered, matrix }: {
  layer: RefObject<HTMLDivElement | null>;
  pointer: RefObject<{ x: number; y: number }>;
  animate: boolean;
  hovered: RefObject<boolean>;
  matrix: boolean;
}) {
  const webgl = useWebGLSupport();
  const theme = useSyncExternalStore(subscribeToTheme, getPortfolioTheme, darkThemeOnServer);
  const [ready, setReady] = useState(false);
  if (webgl !== "supported") return null;

  return (
    <SceneErrorBoundary fallback={null}>
      <div className="hero-lab-live" data-ready={ready || undefined}>
        <MotionScene layer={layer} pointer={pointer} animate={animate} hovered={hovered}
          theme={theme} matrix={matrix} onReady={setReady} />
      </div>
    </SceneErrorBoundary>
  );
}

export function HeroLab({ matrix = false }: { matrix?: boolean }) {
  const motion = useSyncExternalStore(observeMotion, canAnimate, staticOnServer);
  const webglMotion = useSyncExternalStore(observeWebGLMotion, canRenderWebGL, staticOnServer);
  const layer = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const hovered = useRef(false);
  const [visible, setVisible] = useState(true);
  const scanner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = layer.current?.parentElement;
    const terminal = section?.querySelector<HTMLElement>("#hero-terminal");
    if (!section || !terminal || !motion) return;

    const observer = typeof IntersectionObserver === "function" ? new IntersectionObserver(([entry]) => {
      if (entry) setVisible(entry.isIntersecting);
    }) : undefined;
    observer?.observe(section);

    // Keep the DOM terminal responsive even if WebGL is loading, suspended or unavailable.
    const target = { x: 0, y: 0 };
    let frame = 0;
    let lastTime: number | undefined;

    function tick(time: number) {
      frame = 0;
      const elapsed = lastTime === undefined ? 16 : Math.min(50, time - lastTime);
      lastTime = time;
      const amount = 1 - Math.exp(-elapsed / 115);
      const current = pointer.current;
      current.x += (target.x - current.x) * amount;
      current.y += (target.y - current.y) * amount;
      const settled = Math.abs(current.x - target.x) < 0.002 && Math.abs(current.y - target.y) < 0.002;
      if (settled) {
        current.x = target.x;
        current.y = target.y;
      }
      terminal!.style.setProperty("--hero-pointer-x", String(current.x));
      terminal!.style.setProperty("--hero-pointer-y", String(current.y));
      if (settled) lastTime = undefined;
      else frame = requestAnimationFrame(tick);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(tick);
    }

    function reset() {
      target.x = 0;
      target.y = 0;
      hovered.current = false;
      if (pointer.current.x || pointer.current.y) schedule();
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const rect = section!.getBoundingClientRect();
      if (!rect.width || !rect.height || event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) {
        reset();
        return;
      }
      target.x = (event.clientX - rect.left) / rect.width * 2 - 1;
      target.y = (event.clientY - rect.top) / rect.height * 2 - 1;
      hovered.current = event.target instanceof Node && terminal!.contains(event.target);
      schedule();
    }

    function pointerOut(event: PointerEvent) {
      if (!event.relatedTarget) reset();
    }

    window.addEventListener("pointermove", move, { passive: true, capture: true });
    window.addEventListener("pointerout", pointerOut, { passive: true, capture: true });
    window.addEventListener("blur", reset);
    return () => {
      observer?.disconnect();
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerout", pointerOut, true);
      window.removeEventListener("blur", reset);
      cancelAnimationFrame(frame);
      pointer.current = { x: 0, y: 0 };
      hovered.current = false;
      terminal.style.removeProperty("--hero-pointer-x");
      terminal.style.removeProperty("--hero-pointer-y");
    };
  }, [motion]);

  useEffect(() => {
    if (!motion || !visible || !scanner.current) return;
    const scene = gsap.fromTo(scanner.current, { yPercent: -100, opacity: 0 }, {
      keyframes: {
        "0%": { opacity: 0, yPercent: -100 },
        "32%": { opacity: 0.55 },
        "100%": { opacity: 0, yPercent: 100 },
      },
      duration: 1.35, ease: "none", delay: 2.8, repeat: -1, repeatDelay: 8,
    });
    return () => { scene.revert(); };
  }, [matrix, motion, visible]);

  return (
    <div ref={layer} className="hero-lab" aria-hidden="true">
      {!matrix && <>
        <div className="hero-lab-wall" />
        <div className="hero-lab-city">
          {skyline.map(([left, width, height]) => (
            <i key={left} style={{ left: `${left}%`, width: `${width}%`, height: `${height}%` } as CSSProperties} />
          ))}
        </div>
        <div className="hero-lab-floor" />
        <div ref={scanner} className="hero-lab-scan" />
      </>}
      {webglMotion && <LiveLab layer={layer} pointer={pointer} animate={visible} hovered={hovered} matrix={matrix} />}
    </div>
  );
}
