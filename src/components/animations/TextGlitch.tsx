"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { APPEARANCE_CHANGE, getAppearance } from "@/lib/appearance";
import { isScrollTyping } from "./ScrollTyping";
import { measureTextRuns } from "@/lib/text-runs";

const targets = "[data-chromatic-glitch], main :is(h1, h2, h3, h4, h5, h6, p, blockquote, dt, dd, figcaption, li, a[href], button), header a[href], footer :is(a[href], p, h2, li)";
const ambientTargets = '[data-chromatic-glitch="hero"], main h1, main h2, main h3, [data-chromatic-glitch]';
const bands = [
  { color: "var(--ink-pink)", clip: "inset(22% -8px 48%)", x: 6, opacity: 0.95 },
  { color: "var(--ink-cyan)", clip: "inset(58% -8px 12%)", x: -5, opacity: 0.9 },
  { color: "var(--ink-violet)", clip: "inset(46% -8px 46%)", x: 3, opacity: 0.7 },
];
const inkFrames: Keyframe[] = [
  { textShadow: "var(--ink-split)" },
  { offset: 0.24, textShadow: "var(--ink-crossed)" },
  { offset: 0.47, textShadow: "var(--ink-echo)" },
  { offset: 0.58, textShadow: "var(--ink-split)" },
  { offset: 0.8, textShadow: "var(--ink-echo)" },
  { textShadow: "none" },
].map((frame) => ({ ...frame, easing: "steps(1, end)" }));

export function TextGlitch() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations: Animation[] = [];
    const typing = new Map<HTMLInputElement | HTMLTextAreaElement, Animation>();
    let timer: number | undefined;
    let lastGlitch = -Infinity;

    function clear() {
      for (const animation of animations) animation.cancel();
      animations.length = 0;
      overlay?.replaceChildren();
    }

    const matrixInk: Keyframe[] = [
      { textShadow: "0 0 10px var(--accent-gold)" },
      { offset: 0.4, textShadow: "0 0 5px var(--accent-gold)" },
      { textShadow: "none" },
    ];

    function pulse(label: HTMLElement, force = false) {
      if (motion.matches || document.hidden || document.documentElement.hasAttribute("data-slicing-game") || (!force && performance.now() - lastGlitch < 340) ||
        isScrollTyping(label) || label.closest("[inert], [aria-disabled='true'], .slice-layer, [data-pointer-sliced], [aria-hidden='true'], .sr-only, [role='log'], .terminal-form") ||
        typeof label.animate !== "function") return;
      if (getAppearance() === "matrix") {
        clear();
        lastGlitch = performance.now();
        animations.push(label.animate(matrixInk, { duration: 230, easing: "ease-out" }));
        return;
      }
      const runs = measureTextRuns(label).filter(({ rect }) => rect.bottom > 0 && rect.top < window.innerHeight).slice(0, 22);
      if (!runs.length) return;

      clear();
      lastGlitch = performance.now();
      const displacement = label.dataset.chromaticGlitch === "hero" ? 1.7 : 1;
      for (const { color, clip, x, opacity } of bands) {
        const layer = document.createElement("div");
        layer.className = "text-glitch-band";
        layer.style.color = color;
        for (const { text, rect, style } of runs) {
          const copy = document.createElement("span");
          copy.className = "text-glitch-copy";
          copy.textContent = text;
          Object.assign(copy.style, {
            left: `${rect.left}px`,
            top: `${rect.top}px`,
            fontFamily: style.fontFamily,
            fontSize: style.fontSize,
            fontWeight: style.fontWeight,
            fontStyle: style.fontStyle,
            letterSpacing: style.letterSpacing,
            textTransform: style.textTransform,
            lineHeight: `${rect.height}px`,
            clipPath: clip,
          });
          layer.append(copy);
        }
        overlay!.append(layer);
        const animation = layer.animate([
          { translate: `${x * displacement}px 0px`, opacity, easing: "steps(1, end)" },
          { offset: 0.25, translate: `${-x * displacement * 0.75}px 1px`, opacity: opacity * 0.85, easing: "steps(1, end)" },
          { offset: 0.49, translate: `${x * displacement * 0.6}px -1px`, opacity: opacity * 0.75, easing: "ease-out" },
          { translate: "0px 0px", opacity: 0 },
        ], { duration: 340, fill: "forwards" });
        animation.onfinish = () => layer.remove();
        animations.push(animation);
      }
      animations.push(label.animate(inkFrames, 340));
    }

    function play(event: PointerEvent | FocusEvent | MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLElement>(targets);
      if (!target) return;
      if (event.type === "pointerover" && ((event as PointerEvent).pointerType === "touch" ||
        (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)))) return;
      if (event.type === "focusin" && !target.matches(":focus-visible")) return;
      pulse(target, event.type === "click");
    }

    function onInput(event: Event) {
      const field = event.target;
      if (motion.matches || document.hidden || (event as InputEvent).isComposing ||
        !(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) ||
        (field instanceof HTMLInputElement && !["text", "search", "email", "tel", "url"].includes(field.type)) ||
        !field.value || field.closest("[aria-hidden='true'], [hidden]") || typeof field.animate !== "function") return;

      typing.get(field)?.cancel();
      const animation = field.animate(getAppearance() === "matrix" ? matrixInk : inkFrames, 220);
      typing.set(field, animation);
      animation.onfinish = () => {
        if (typing.get(field) === animation) typing.delete(field);
      };
    }

    function schedule() {
      window.clearTimeout(timer);
      if (motion.matches || document.hidden) return;
      timer = window.setTimeout(() => {
        const visible = Array.from(document.querySelectorAll<HTMLElement>(ambientTargets)).filter((element) => {
          if (isScrollTyping(element) || element.closest("[aria-hidden='true'], .sr-only, [role='log'], .terminal-screen") ||
            (element.matches("h1") && element.querySelector("[data-chromatic-glitch]"))) return false;
          const { top, bottom } = element.getBoundingClientRect();
          return bottom > 90 && top < window.innerHeight - 20;
        });
        const heading = visible.find((element) => element.dataset.chromaticGlitch === "hero") ??
          visible[Math.floor(Math.random() * visible.length)];
        if (heading) pulse(heading);
        schedule();
      }, 4200 + Math.random() * 3000);
    }

    function onPreferenceChange() {
      clear();
      for (const animation of typing.values()) animation.cancel();
      typing.clear();
      schedule();
    }

    schedule();
    document.addEventListener("pointerover", play, { passive: true });
    document.addEventListener("focusin", play);
    document.addEventListener("click", play, true);
    document.addEventListener("input", onInput);
    window.addEventListener("scroll", clear, { capture: true, passive: true });
    window.addEventListener("resize", clear);
    motion.addEventListener("change", onPreferenceChange);
    document.addEventListener("visibilitychange", onPreferenceChange);
    window.addEventListener(APPEARANCE_CHANGE, onPreferenceChange);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerover", play);
      document.removeEventListener("focusin", play);
      document.removeEventListener("click", play, true);
      document.removeEventListener("input", onInput);
      window.removeEventListener("scroll", clear, true);
      window.removeEventListener("resize", clear);
      motion.removeEventListener("change", onPreferenceChange);
      document.removeEventListener("visibilitychange", onPreferenceChange);
      window.removeEventListener(APPEARANCE_CHANGE, onPreferenceChange);
      clear();
      for (const animation of typing.values()) animation.cancel();
      typing.clear();
    };
  }, [pathname]);

  return <div ref={overlayRef} className="text-glitch-overlay" aria-hidden="true" inert />;
}
