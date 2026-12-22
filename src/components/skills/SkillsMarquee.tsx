"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

export function SkillsMarquee({ title, reverse, children }: { title: string; reverse: boolean; children: ReactNode }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    const row = rowRef.current;
    const viewport = viewportRef.current;
    const list = viewport?.querySelector(".skills-marquee-list");
    if (!row || !viewport || !list) return;
    const automatic = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let visible = typeof IntersectionObserver !== "function";
    let mouseHover = false;
    let touching = false;
    let resumeTimer: number | undefined;
    let disposed = false;
    let frame = 0;
    let lastTime: number | undefined;
    let position = 0;
    let width = 0;
    const speed = reverse ? -39 : 42;

    function tick(time: number) {
      if (lastTime === undefined) {
        position = viewport!.scrollLeft;
      } else {
        position += Math.min(time - lastTime, 48) * speed / 1000;
        position = ((position % width) + width) % width;
        viewport!.scrollLeft = position;
      }
      lastTime = time;
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      const play = !disposed && automatic.matches && visible && width > viewport!.clientWidth &&
        !mouseHover && !touching && resumeTimer === undefined && !row!.matches(":has(:focus-visible)");
      if (play && !frame) frame = requestAnimationFrame(tick);
      if (!play && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = undefined;
      }
    }

    function measure() {
      width = list!.getBoundingClientRect().width;
      sync();
    }

    function afterFocus() {
      queueMicrotask(sync);
    }

    function hover(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      mouseHover = event.type === "pointerenter";
      sync();
    }

    function touchStart() {
      touching = true;
      window.clearTimeout(resumeTimer);
      resumeTimer = undefined;
      sync();
    }

    function resumeAfterTouchScroll() {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        resumeTimer = undefined;
        sync();
      }, 650);
      sync();
    }

    function touchEnd(event: TouchEvent) {
      touching = event.touches.length > 0;
      if (!touching) resumeAfterTouchScroll();
    }

    function manualScroll() {
      // Native swipe momentum may continue after the finger is released.
      if (!touching && resumeTimer !== undefined) resumeAfterTouchScroll();
    }

    const observer = typeof IntersectionObserver === "function" ? new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      sync();
    }) : undefined;
    observer?.observe(viewport);
    measure();
    window.addEventListener("resize", measure);
    automatic.addEventListener("change", measure);
    row.addEventListener("pointerenter", hover);
    row.addEventListener("pointerleave", hover);
    row.addEventListener("touchstart", touchStart, { passive: true });
    row.addEventListener("touchend", touchEnd, { passive: true });
    row.addEventListener("touchcancel", touchEnd, { passive: true });
    viewport.addEventListener("scroll", manualScroll, { passive: true });
    row.addEventListener("focusin", sync);
    row.addEventListener("focusout", afterFocus);
    return () => {
      disposed = true;
      sync();
      observer?.disconnect();
      window.clearTimeout(resumeTimer);
      window.removeEventListener("resize", measure);
      automatic.removeEventListener("change", measure);
      row.removeEventListener("pointerenter", hover);
      row.removeEventListener("pointerleave", hover);
      row.removeEventListener("touchstart", touchStart);
      row.removeEventListener("touchend", touchEnd);
      row.removeEventListener("touchcancel", touchEnd);
      viewport.removeEventListener("scroll", manualScroll);
      row.removeEventListener("focusin", sync);
      row.removeEventListener("focusout", afterFocus);
    };
  }, [reverse]);

  function scroll(direction: number) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    viewport.scrollBy({ left: direction * Math.min(viewport.clientWidth * 0.8, 360), behavior: reduced ? "instant" : "smooth" });
  }

  return (
    <div ref={rowRef} className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-3 px-1">
        <h3 className="font-heading text-base font-semibold text-ivory">{title}</h3>
        <div className="flex gap-2">
          <button type="button" className="skill-scroll-control" aria-controls={id} aria-label={`Scroll ${title} left`} onClick={() => scroll(-1)}>
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button type="button" className="skill-scroll-control" aria-controls={id} aria-label={`Scroll ${title} right`} onClick={() => scroll(1)}>
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div id={id} ref={viewportRef} className="skills-marquee" role="region" aria-label={title} tabIndex={0}>
        {children}
      </div>
    </div>
  );
}
