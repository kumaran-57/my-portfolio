"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { APPEARANCE_CHANGE, getAppearance } from "@/lib/appearance";
import { measureTextRuns } from "@/lib/text-runs";

const textBlocks = "h1, h2, h3, h4, h5, h6, p, li, dt, dd, figcaption, blockquote";
const excluded = ".hero-intro, .terminal-hud, form, [role='log'], [role='status'], [aria-live], [aria-hidden='true'], [hidden], .sr-only";

// Browser animation state stays outside React-owned markup, including during
// selective hydration of streamed page content.
const activeTyping = new WeakSet<HTMLElement>();
export function isScrollTyping(element: HTMLElement) {
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    if (activeTyping.has(node)) return true;
  }
  return false;
}

function typeIntoView(element: HTMLElement) {
  const box = element.getBoundingClientRect();
  const runs = measureTextRuns(element).sort((a, b) => a.rect.top - b.rect.top);
  const lines: { top: number; bottom: number; left: number; right: number; length: number }[] = [];

  for (const { rect, text } of runs) {
    const line = lines.at(-1);
    if (line && rect.top < line.bottom - rect.height * 0.5) {
      line.bottom = Math.max(line.bottom, rect.bottom);
      line.left = Math.min(line.left, rect.left);
      line.right = Math.max(line.right, rect.right);
      line.length += text.length;
    } else {
      lines.push({ top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, length: text.length });
    }
  }

  const total = lines.reduce((sum, { length }) => sum + length, 0);
  if (!total) return;
  let typed = 0;
  const frames = lines.flatMap((line, index) => {
    const previous = lines[index - 1];
    const next = lines[index + 1];
    const top = previous ? ((previous.bottom + line.top) / 2) - box.top : -5;
    const bottom = next ? ((line.bottom + next.top) / 2) - box.top : box.height + 5;
    const clip = (x: number) =>
      `polygon(-5px -5px, calc(100% + 5px) -5px, calc(100% + 5px) ${top}px, ${x}px ${top}px, ${x}px ${bottom}px, -5px ${bottom}px)`;
    const start = {
      offset: typed / total,
      clipPath: clip(Math.max(0, line.left - box.left)),
      easing: `steps(${Math.min(line.length, 42)}, end)`,
    };
    typed += line.length;
    return [start, { offset: typed / total, clipPath: clip(line.right - box.left + 5) }];
  });

  const duration = Math.min(1100, Math.max(260, total * 10));
  const options: KeyframeAnimationOptions = { duration, delay: 80 };
  const typing = element.animate(frames, { ...options, fill: "backwards" });
  const signal: Keyframe[] = [
    { offset: 0, textShadow: "var(--ink-split)" },
    { offset: 0.12, textShadow: "var(--ink-crossed)" },
    { offset: 0.24, textShadow: "var(--ink-echo)" },
    { offset: 0.32, textShadow: "none" },
    { offset: 0.37, textShadow: "var(--ink-split)" },
    { offset: 0.48, textShadow: "var(--ink-crossed)" },
    { offset: 0.61, textShadow: "var(--ink-echo)" },
    { offset: 0.68, textShadow: "none" },
    { offset: 0.73, textShadow: "var(--ink-split)" },
    { offset: 0.84, textShadow: "var(--ink-crossed)" },
    { offset: 0.93, textShadow: "var(--ink-echo)" },
    { offset: 1, textShadow: "none" },
  ];
  const matrixSignal: Keyframe[] = [
    { textShadow: "0 0 12px var(--accent-gold)", opacity: 0.65 },
    { offset: 0.2, textShadow: "0 0 5px var(--accent-gold)", opacity: 1 },
    { offset: 0.7, textShadow: "0 0 8px var(--accent-gold)" },
    { textShadow: "none", opacity: 1 },
  ];
  const glitch = element.animate((getAppearance() === "matrix" ? matrixSignal : signal).map((frame) => ({
    ...frame,
    easing: "steps(1, end)",
  })), options);
  return { typing, glitch };
}

export function ScrollTyping() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof IntersectionObserver !== "function" || typeof HTMLElement.prototype.animate !== "function") return;
    const roots = [...document.querySelectorAll<HTMLElement>("main, footer")];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pending = new Set<HTMLElement>();
    const shown = new WeakSet<HTMLElement>();
    const playing = new Map<HTMLElement, NonNullable<ReturnType<typeof typeIntoView>>>();

    function clearTyping(element: HTMLElement) {
      const animations = playing.get(element);
      if (animations) {
        animations.typing.onfinish = null;
        animations.typing.cancel();
        animations.glitch.cancel();
        playing.delete(element);
      }
      activeTyping.delete(element);
    }

    function reveal(element: HTMLElement, animate: boolean) {
      if (!pending.delete(element)) return;
      observer.unobserve(element);
      shown.add(element);
      const animation = animate ? typeIntoView(element) : undefined;
      if (!animation) return;
      activeTyping.add(element);
      playing.set(element, animation);
      animation.typing.onfinish = () => clearTyping(element);
    }

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting && target instanceof HTMLElement) reveal(target, !motion.matches);
      }
    }, { rootMargin: "0px" });

    function register(nodes: Iterable<HTMLElement>) {
      if (motion.matches || document.documentElement.hasAttribute("data-slicing-game")) return;
      const below = [...nodes].filter((element) =>
        !pending.has(element) && !shown.has(element) &&
        !element.closest(excluded) && !element.closest("details:not([open]) .journey-reveal") && element.textContent?.trim() &&
        !(element.matches("li, blockquote") && element.querySelector("p, h2, h3, h4, ul, ol")) &&
        element.getBoundingClientRect().top >= -2);
      for (const element of below) {
        pending.add(element);
        observer.observe(element);
      }
    }

    function registerPage() {
      for (const root of roots) register(root.querySelectorAll<HTMLElement>(textBlocks));
    }

    function onFocus(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      for (let block: Element | null = event.target; block; block = block.parentElement) {
        if (!(block instanceof HTMLElement)) continue;
        reveal(block, false);
        if (playing.has(block)) clearTyping(block);
      }
    }

    function clear() {
      observer.disconnect();
      for (const element of playing.keys()) clearTyping(element);
      pending.clear();
    }

    function onAppearanceChange() {
      for (const element of playing.keys()) clearTyping(element);
    }

    function onMotionChange() {
      if (motion.matches) clear();
      else registerPage();
    }

    const changes = new MutationObserver((mutations) => {
      const added = new Set<HTMLElement>();
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.matches(textBlocks)) added.add(node);
          for (const child of node.querySelectorAll<HTMLElement>(textBlocks)) added.add(child);
        }
      }
      for (const element of pending) {
        if (!element.isConnected) {
          pending.delete(element);
          observer.unobserve(element);
        }
      }
      register(added);
    });

    const game = new MutationObserver(() => {
      if (document.documentElement.hasAttribute("data-slicing-game")) clear();
      else registerPage();
    });
    game.observe(document.documentElement, { attributes: true, attributeFilter: ["data-slicing-game"] });
    document.addEventListener("toggle", registerPage, true);
    registerPage();
    for (const root of roots) changes.observe(root, { childList: true, subtree: true });
    document.addEventListener("focusin", onFocus);
    motion.addEventListener("change", onMotionChange);
    window.addEventListener(APPEARANCE_CHANGE, onAppearanceChange);
    return () => {
      changes.disconnect();
      game.disconnect();
      document.removeEventListener("toggle", registerPage, true);
      document.removeEventListener("focusin", onFocus);
      motion.removeEventListener("change", onMotionChange);
      window.removeEventListener(APPEARANCE_CHANGE, onAppearanceChange);
      clear();
    };
  }, [pathname]);

  return null;
}
