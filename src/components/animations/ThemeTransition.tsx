"use client";

import { getAppearance } from "@/lib/appearance";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  getPortfolioTheme,
  setPortfolioTheme,
  THEME_TRANSITION,
  THEME_TRANSITION_MS,
  type PortfolioTheme,
} from "@/lib/theme";

export function ThemeTransition() {
  const [target, setTarget] = useState<PortfolioTheme | null>(null);
  const active = useRef<PortfolioTheme | null>(null);
  const duration = target && getAppearance() === "matrix" ? 3050 : THEME_TRANSITION_MS;

  const finish = useCallback(() => {
    const next = active.current;
    if (!next) return;
    active.current = null;
    if (getPortfolioTheme() !== next) setPortfolioTheme(next);
    setTarget(null);
  }, []);

  useEffect(() => {
    function start(event: Event) {
      if (active.current) return;
      const { detail } = event as CustomEvent<PortfolioTheme>;
      if (detail !== "light" && detail !== "dark") return;
      active.current = detail;
      setTarget(detail);
    }

    window.addEventListener(THEME_TRANSITION, start);
    return () => window.removeEventListener(THEME_TRANSITION, start);
  }, []);

  useEffect(() => {
    if (!target) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) {
      queueMicrotask(finish);
      return;
    }

    const root = document.documentElement;
    root.dataset.themeShifting = "";
    const revealTimer = window.setTimeout(() => {
      setPortfolioTheme(target);
    }, Math.round(duration * .42));
    const finishTimer = window.setTimeout(finish, duration);

    function motionChanged() {
      if (motion.matches) finish();
    }

    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") finish();
    }

    motion.addEventListener("change", motionChanged);
    window.addEventListener("keydown", dismiss);

    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
      delete root.dataset.themeShifting;
      motion.removeEventListener("change", motionChanged);
      window.removeEventListener("keydown", dismiss);
    };
  }, [duration, finish, target]);

  return (
    <>
      <span role="status" className="sr-only">
        {target ? (target === "light" ? "Switching to light theme" : "Switching to dark theme") : ""}
      </span>
      {target && (
        <div className="theme-veil" data-scene={target === "light" ? "sunrise" : "nightfall"} aria-hidden="true" style={{ "--theme-duration": `${duration}ms` } as CSSProperties}>
          <div className="theme-sky" />
          <div className="theme-celestials" data-glitch-kind="theme">
            <div className="theme-fallback-disk theme-disk-setting" data-body={target === "light" ? "moon" : "sun"} />
            <div className="theme-fallback-disk" data-body={target === "light" ? "sun" : "moon"} />
            {target === "dark" ? <div className="theme-fallback-flock"><i /><i /><i /><i /><i /></div> : (
              <div className="theme-drone-flock">
                {Array.from({ length: 5 }, (_, index) => <div className="theme-drone" key={index} style={{ "--drone-index": index } as CSSProperties}>
                  <span className="theme-drone-body"><i /><i /><b /></span>
                </div>)}
              </div>
            )}
          </div>
          <div className="theme-scene-glitch" />
        </div>
      )}
    </>
  );
}
