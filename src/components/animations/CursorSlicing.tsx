"use client";

import { Scissors } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { sliceClip, sliceRectangle, splitSlice, type SlicePoint } from "@/lib/slice-polygons";
import { APPEARANCE_CHANGE } from "@/lib/appearance";
import { captureSliceCoverage, countSliceCoverage } from "@/lib/slice-coverage";
import { TechNinja } from "./TechNinja";
import { THEME_CHANGE } from "@/lib/theme";

const TARGETS = "img, h1, h2, h3, h4, h5, h6, p, a, button, label, li, td, th, pre, blockquote, span, summary, dt, dd, figcaption, code";
const CONTAINERS = "[data-slice-container], .skill-card, article, figure, picture, aside, section[class*='rounded'], div[class*='border'], div[class*='bg-']";
const PAGE = "main, .site-header, footer";
const RESTORE_MS = 1640;
// Copy only geometry, typography and paint styles needed by a visual snapshot.
const snapshotStyle = /^(?:display|position|inset|top|right|bottom|left|width|height|min-|max-|margin|padding|box-|border|background|color|font|line-height|letter-spacing|word-|white-space|text-|vertical-align|list-style|overflow|opacity|visibility|align-|justify-|place-|gap|row-gap|column-gap|flex|grid|object-|transform|translate|rotate|scale|filter|clip-path|fill|stroke|z-index)/;
type Mode = "idle" | "invite" | "playing" | "ninja";
type Cursor = SlicePoint & { time: number };

function visualCopy(source: HTMLElement, width: number, height: number) {
  const clone = source.cloneNode(true) as HTMLElement;
  const copies = [clone, ...clone.querySelectorAll<HTMLElement>("*")];
  const originals = [source, ...source.querySelectorAll<HTMLElement>("*")];

  for (const [index, copy] of copies.entries()) {
    const original = originals[index];
    if (!original) continue;
    const style = getComputedStyle(original);

    for (const rule of style) {
      if (snapshotStyle.test(rule)) copy.style.setProperty(rule, style.getPropertyValue(rule));
    }

    copy.removeAttribute("id");
    copy.removeAttribute("autofocus");
    copy.removeAttribute("name");
    copy.removeAttribute("form");
    copy.style.animation = "none";
    copy.style.transition = "none";
    copy.style.setProperty("pointer-events", "none", "important");

    if (copy instanceof HTMLImageElement && original instanceof HTMLImageElement) {
      copy.removeAttribute("srcset");
      copy.removeAttribute("sizes");
      copy.src = original.currentSrc || original.src;
      copy.loading = "eager";
    }
  }

  Object.assign(clone.style, {
    position: "absolute",
    inset: "0 auto auto 0",
    margin: "0",
    width: `${width}px`,
    height: `${height}px`,
    boxSizing: "border-box",
    display: getComputedStyle(source).display === "inline" ? "inline-block" : getComputedStyle(source).display,
    transform: "none",
    clipPath: "none",
  });

  return clone;
}

function wordAt(target: HTMLElement, point: SlicePoint) {
  if (target instanceof HTMLImageElement) return;
  const caret = document.caretPositionFromPoint?.(point.x, point.y);
  const fallback = caret ? undefined : document.caretRangeFromPoint?.(point.x, point.y);
  const node = caret?.offsetNode ?? fallback?.startContainer;
  const offset = caret?.offset ?? fallback?.startOffset;
  const range = document.createRange();
  if (typeof range.getClientRects !== "function") return;

  function findWord(text: Text, limit?: number) {
    for (const match of text.data.matchAll(/\S+/gu)) {
      const start = match.index;
      const end = start + match[0].length;
      if (limit !== undefined && (limit < start || limit > end)) continue;
      range.setStart(text, start);
      range.setEnd(text, end);
      for (const rect of range.getClientRects()) {
        if (point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom) return rect;
      }
    }
  }

  if (node instanceof Text && offset !== undefined && target.contains(node)) {
    const word = findWord(node, offset);
    if (word) return word;
  }

  // Caret hit testing can miss transformed text, inline icons and word edges.
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
  for (let current = walker.nextNode(); current; current = walker.nextNode()) {
    const text = current as Text;
    if (!text.data.trim() || text.parentElement?.closest("svg, .sr-only, [hidden]")) continue;
    const word = findWord(text);
    if (word) return word;
  }
}

export function CursorSlicing() {
  const [mode, setMode] = useState<Mode>("idle");
  const layerRef = useRef<HTMLDivElement>(null);
  const ninjaOffered = useRef(false);
  const [ninjaInvite, setNinjaInvite] = useState(false);
  const exitNinja = useCallback(() => setMode("idle"), []);
  const pathname = usePathname();

  useEffect(() => {
    const launch = () => { setNinjaInvite(false); setMode("ninja"); };
    window.addEventListener("portfolio-tech-ninja-start", launch);
    return () => window.removeEventListener("portfolio-tech-ninja-start", launch);
  }, []);

  useEffect(() => {
    if (mode !== "playing" && mode !== "ninja") return;
    document.documentElement.dataset.slicingGame = "";
    return () => { delete document.documentElement.dataset.slicingGame; };
  }, [mode]);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || (mode !== "idle" && mode !== "playing")) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const active = new Map<string, { target: HTMLElement; bounds: DOMRect; lastCut: number; cut: (point: Cursor, dx: number, dy: number, speed: number) => boolean; restore: () => void }>();
    const targetIds = new WeakMap<HTMLElement, number>();
    let nextTargetId = 0;
    const wordHoles = new Map<HTMLElement, Map<string, DOMRect>>();
    let last: Cursor | undefined;
    let direction: SlicePoint | undefined;
    let shakeTurns = 0;
    let travel = 0;
    let strokeLength = 0;
    let sidewaysTravel = 0;
    let windowStart = 0;
    let coverage: ReturnType<typeof captureSliceCoverage> | undefined;
    let coverageScroll = window.scrollY;

    function updateHoles(target: HTMLElement, holes: Map<string, DOMRect>, element: DOMRect) {
      if (!holes.size) {
        target.style.removeProperty("--slice-holes");
        delete target.dataset.sliceWords;
        wordHoles.delete(target);
        return;
      }
      const points = ["0px 0px", "100% 0px", "100% 100%", "0px 100%", "0px 0px"];
      for (const rect of holes.values()) {
        const left = rect.left - element.left;
        const top = rect.top - element.top;
        const right = left + rect.width;
        const bottom = top + rect.height;
        points.push(`${left}px ${top}px`, `${right}px ${top}px`, `${right}px ${bottom}px`, `${left}px ${bottom}px`, `${left}px ${top}px`, "0px 0px");
      }
      target.style.setProperty("--slice-holes", `polygon(evenodd, ${points.join(", ")})`);
      target.dataset.sliceWords = "";
    }

    function resetMotion() {
      last = undefined;
      direction = undefined;
      shakeTurns = 0;
      travel = 0;
      strokeLength = 0;
      sidewaysTravel = 0;
      windowStart = 0;
    }

    function restoreAll() {
      coverage = undefined;
      for (const fragment of active.values()) fragment.restore();
      resetMotion();
    }

    function onScroll(event: Event) {
      const scroller = event.target;
      if (scroller === window || scroller === document || scroller === document.documentElement || scroller === document.body) {
        if (Math.abs(window.scrollY - coverageScroll) > 24) {
          coverage = undefined;
          coverageScroll = window.scrollY;
        }
        for (const fragment of active.values()) fragment.restore();
      } else if (scroller instanceof Element) {
        // An auto-scrolling skill row must not reset the shake detector or unrelated cuts.
        for (const fragment of active.values()) {
          if (scroller.contains(fragment.target)) fragment.restore();
        }
      }
    }

    function slice(target: HTMLElement, point: Cursor, dx: number, dy: number, speed: number, whole = false) {
      if (active.size >= 18 || target.querySelectorAll("*").length > 55 || target.closest("[data-pointer-sliced]")) return false;

      const element = target.getBoundingClientRect();
      const measuredWord = whole ? undefined : wordAt(target, point);
      const singleWord = measuredWord && !/\s/u.test(target.textContent?.trim() ?? "") &&
        element.width <= measuredWord.width * 1.2 && element.height <= measuredWord.height * 1.5;
      const word = singleWord ? undefined : measuredWord;
      if (!whole && !measuredWord && !(target instanceof HTMLImageElement) && target.textContent?.trim() &&
        typeof Range.prototype.getClientRects === "function" && !target.matches("a, button, label, summary, .skill-card")) return false;
      const bounds = word ?? element;
      const holes = wordHoles.get(target) ?? new Map<string, DOMRect>();
      if (!word && holes.size) return false;
      let id = targetIds.get(target);
      if (id === undefined) {
        id = nextTargetId++;
        targetIds.set(target, id);
      }
      const key = `${id}/${word ? "word" : "box"}/${bounds.left}/${bounds.top}/${bounds.width}/${bounds.height}`;
      if (active.has(key) || bounds.width < 8 || bounds.height < 10) return false;

      const frame = document.createElement("div");
      frame.className = "slice-fragment";
      Object.assign(frame.style, {
        left: `${bounds.left}px`,
        top: `${bounds.top}px`,
        width: `${bounds.width}px`,
        height: `${bounds.height}px`,
      });

      // Restore already-cut descendants before capturing a containing card.
      // Otherwise the snapshot can contain transparent holes and missing text.
      if (!word) {
        for (const fragment of active.values()) {
          if (target !== fragment.target && target.contains(fragment.target)) fragment.restore();
        }
      }
      if (!ninjaOffered.current && !coverage) {
        const main = document.querySelector<HTMLElement>("main");
        if (main) coverage = captureSliceCoverage(main);
        coverageScroll = window.scrollY;
      }
      const copy = visualCopy(target, element.width, element.height);
      copy.style.left = `${element.left - bounds.left}px`;
      copy.style.top = `${element.top - bounds.top}px`;
      let pieces = [sliceRectangle];
      let timer: number;

      function cut(at: Cursor, deltaX: number, deltaY: number, velocity: number) {
        const cutX = Math.min(88, Math.max(12, (at.x - bounds.left) / bounds.width * 100));
        const cutY = Math.min(88, Math.max(12, (at.y - bounds.top) / bounds.height * 100));
        const next = pieces.flatMap((piece) => splitSlice(piece, cutX, cutY, deltaX / bounds.width, deltaY / bounds.height).filter((part) => part.length));
        if (next.length <= pieces.length || next.length > 12) return false;
        pieces = next;
        frame.replaceChildren();

        const length = Math.hypot(deltaX, deltaY);
        const tangentX = deltaX / length;
        const tangentY = deltaY / length;
        const push = Math.min(72, 28 + velocity * 11 + Math.min(bounds.width, bounds.height) * 0.12);
        const slash = document.createElement("div");
        slash.className = "slice-slash";
        slash.style.left = `${cutX}%`;
        slash.style.top = `${cutY}%`;
        slash.style.width = `${Math.min(490, Math.max(58, Math.abs(tangentX) * bounds.width + Math.abs(tangentY) * bounds.height + 30))}px`;
        slash.style.setProperty("--slash-angle", `${Math.atan2(deltaY, deltaX)}rad`);
        frame.append(slash);

        for (const [index, piece] of pieces.entries()) {
          const center = piece.reduce((sum, vertex) => ({ x: sum.x + vertex.x / piece.length, y: sum.y + vertex.y / piece.length }), { x: 0, y: 0 });
          const sign = (center.x - cutX) * -deltaY / bounds.height + (center.y - cutY) * deltaX / bounds.width >= 0 ? 1 : -1;
          const drift = 14 + (index - (pieces.length - 1) / 2) * 11;
          const mask = document.createElement("div");
          mask.className = "slice-fragment-half";
          mask.style.clipPath = sliceClip(piece);
          mask.style.setProperty("--slice-x", `${-tangentY * push * sign + tangentX * drift}px`);
          mask.style.setProperty("--slice-y", `${tangentX * push * sign + tangentY * drift}px`);
          mask.style.setProperty("--slice-angle", `${(5 + Math.min(5, velocity)) * sign}deg`);
          mask.append(copy.cloneNode(true));
          frame.append(mask);
        }

        window.clearTimeout(timer);
        timer = window.setTimeout(restore, RESTORE_MS);
        return true;
      }

      function restore() {
        window.clearTimeout(timer);
        if (word) {
          holes.delete(key);
          updateHoles(target, holes, element);
        } else {
          delete target.dataset.pointerSliced;
        }
        frame.remove();
        active.delete(key);
      }

      if (!cut(point, dx, dy, speed)) return false;
      layer!.append(frame);
      if (word) {
        holes.set(key, word);
        wordHoles.set(target, holes);
        updateHoles(target, holes, element);
      } else {
        target.dataset.pointerSliced = "";
      }
      active.set(key, { target, bounds, lastCut: point.time, cut, restore });
      if (!ninjaOffered.current && coverage && countSliceCoverage(coverage, target, bounds)) {
        ninjaOffered.current = true;
        setNinjaInvite(true);
      }
      return true;
    }

    function move(event: PointerEvent) {
      if (motion.matches || (event.pointerType !== "mouse" && event.pointerType !== "pen")) return;
      if (event.buttons || document.querySelector("dialog[open]")) return;

      const point = { x: event.clientX, y: event.clientY, time: performance.now() };
      const previous = last;
      if (!previous || point.time - previous.time > 240) {
        resetMotion();
        last = point;
        windowStart = point.time;
        return;
      }

      const dx = point.x - previous.x;
      const dy = point.y - previous.y;
      const length = Math.hypot(dx, dy);
      if (length < 5) return;
      last = point;
      const speed = length / Math.max(8, point.time - previous.time);

      if (mode === "idle") {
        if (point.time - windowStart > 950) {
          windowStart = point.time;
          travel = 0;
          strokeLength = 0;
          sidewaysTravel = 0;
          shakeTurns = 0;
          direction = undefined;
        }
        if (speed < 0.55) return;
        const vector = { x: dx / length, y: dy / length };
        if (!direction) {
          direction = vector;
          strokeLength = length;
        } else {
          const alignment = direction.x * vector.x + direction.y * vector.y;
          const lateral = Math.abs(direction.x * vector.y - direction.y * vector.x) * length;
          if (alignment < -0.55 && strokeLength >= 18 && sidewaysTravel <= Math.max(14, strokeLength * 0.55)) {
            shakeTurns += 1;
            direction = vector;
            strokeLength = length;
            sidewaysTravel = 0;
          } else {
            strokeLength += Math.max(0, alignment * length);
            sidewaysTravel += lateral;
            if (sidewaysTravel > Math.max(16, strokeLength * 0.55)) {
              shakeTurns = 0;
              travel = 0;
              direction = vector;
              strokeLength = length;
              sidewaysTravel = 0;
            }
          }
        }
        travel += length;
        if (shakeTurns >= 3 && travel > 105) setMode("invite");
        return;
      }

      if (speed < 0.35 || document.documentElement.matches("[data-theme-shifting], [data-page-transition], [data-page-fallback]")) return;
      const steps = Math.min(48, Math.ceil(length / 8));
      let cuts = 0;
      for (let index = 1; index <= steps && cuts < 6; index++) {
        const fraction = index / steps;
        const sample = { ...point, x: previous.x + dx * fraction, y: previous.y + dy * fraction };
        let alreadySliced = false;
        for (const fragment of active.values()) {
          const { bounds } = fragment;
          if (sample.x < bounds.left - 3 || sample.x > bounds.right + 3 || sample.y < bounds.top - 3 || sample.y > bounds.bottom + 3) continue;
          alreadySliced = true;
          if (sample.time - fragment.lastCut < 110 || cuts >= 6) continue;
          if (fragment.cut(sample, dx, dy, speed)) {
            fragment.lastCut = sample.time;
            cuts += 1;
          }
        }
        if (alreadySliced) continue;
        const hit = document.elementFromPoint(sample.x, sample.y);
        if (!hit?.closest(PAGE) || hit.closest("input, textarea, select, [contenteditable], [data-no-slice], [data-pointer-sliced]")) continue;
        const directText = hit instanceof HTMLElement && [...hit.childNodes].some((node) => node instanceof Text && node.data.trim());
        const target = hit.closest<HTMLElement>(TARGETS) ?? (directText ? hit : null);
        const container = hit.closest<HTMLElement>(CONTAINERS);
        const isLocal = container && container.getBoundingClientRect().height < window.innerHeight * 0.66;
        if (!target) {
          if (isLocal && slice(container, sample, dx, dy, speed, true)) cuts += 1;
        } else if (isLocal && container !== target && (target instanceof HTMLImageElement || container.closest(".journey-timeline") || container.matches("[data-slice-container], .skill-card, article, figure"))) {
          if (slice(container, sample, dx, dy, speed, true) || (target instanceof HTMLElement && slice(target, sample, dx, dy, speed))) cuts += 1;
        } else if (target instanceof HTMLElement && slice(target, sample, dx, dy, speed)) {
          cuts += 1;
          // Keep the word and its parent from masking the same pixels simultaneously.
        } else if (isLocal && slice(container, sample, dx, dy, speed, true)) {
          cuts += 1;
        }
      }
    }

    window.addEventListener("pointermove", move, { passive: true, capture: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", restoreAll);
    window.addEventListener("blur", restoreAll);
    window.addEventListener(THEME_CHANGE, restoreAll);
    window.addEventListener(APPEARANCE_CHANGE, restoreAll);
    motion.addEventListener("change", restoreAll);

    return () => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", restoreAll);
      window.removeEventListener("blur", restoreAll);
      window.removeEventListener(THEME_CHANGE, restoreAll);
      window.removeEventListener(APPEARANCE_CHANGE, restoreAll);
      motion.removeEventListener("change", restoreAll);
      restoreAll();
    };
  }, [mode, pathname]);

  return (
    <>
      <div ref={layerRef} className="slice-layer" aria-hidden="true" inert />
      {mode === "invite" && (
        <section className="slice-invite" aria-label="Mouse trails game" role="region">
          <div className="flex items-center gap-2 font-semibold text-ivory">
            <Scissors className="size-4 text-gold" aria-hidden="true" />
            Wanna play with mouse trails?
          </div>
          <p className="mt-1 text-sm leading-relaxed text-muted">Swipe through text and images. The pieces will snap back in a moment.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => { ninjaOffered.current = false; setNinjaInvite(false); setMode("playing"); }}>Yes, let’s slice</button>
            <button type="button" onClick={() => setMode("idle")}>No thanks</button>
          </div>
        </section>
      )}
      {mode === "playing" && ninjaInvite && (
        <section className="slice-invite" aria-label="Tech Ninja invitation" role="region" data-no-slice>
          <div className="flex items-center gap-2 font-semibold text-ivory"><Scissors className="size-4 text-gold" aria-hidden="true" /> Wanna play Tech Ninja?</div>
          <p className="mt-1 text-sm text-muted">Slice flying technology logos, score points, and avoid the portfolio logo.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => { setNinjaInvite(false); setMode("ninja"); }}>Play Tech Ninja</button>
            <button type="button" onClick={() => { setNinjaInvite(false); setMode("idle"); }}>Stop slicing</button>
          </div>
        </section>
      )}
      {mode === "ninja" && <TechNinja onExit={exitNinja} />}
      {mode === "playing" && !ninjaInvite && (
        <button className="slice-stop" type="button" onClick={() => setMode("idle")}>
          <Scissors className="size-4" aria-hidden="true" /> Stop slicing
        </button>
      )}
    </>
  );
}
