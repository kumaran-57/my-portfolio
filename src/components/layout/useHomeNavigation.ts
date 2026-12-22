"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { HOME_SECTION_IDS, PRIMARY_NAV_ITEMS, type HomeSectionId } from "@/data/navigation";

const activationOffset = 34;
const tolerance = 8;
const scrollKeys = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

export function useHomeNavigation(isHome: boolean, header: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState<HomeSectionId>(HOME_SECTION_IDS.home);
  const activeSection = useRef(active);
  const destination = useRef<HomeSectionId | null>(null);
  const settleTimer = useRef<number | undefined>(undefined);
  const refresh = useRef<(() => void) | null>(null);

  const select = useCallback((id: HomeSectionId) => {
    activeSection.current = id;
    setActive(id);
  }, []);

  const clearDestination = useCallback(() => {
    destination.current = null;
    window.clearTimeout(settleTimer.current);
  }, []);

  const follow = useCallback((id: HomeSectionId) => {
    clearDestination();
    destination.current = id;
    select(id);
    // Release the selection if browser scroll restoration chooses another position.
    settleTimer.current = window.setTimeout(() => {
      clearDestination();
      refresh.current?.();
    }, 1500);
  }, [clearDestination, select]);

  useEffect(() => {
    const element = header.current;
    if (!element) return;

    const root = document.documentElement;
    const readSections = () => PRIMARY_NAV_ITEMS.flatMap(({ sectionId }) => {
      const section = document.getElementById(sectionId);
      return section ? [{ id: sectionId, element: section }] : [];
    });
    let sections = isHome ? readSections() : [];
    let line = 0;
    let observer: IntersectionObserver | undefined;
    let loading: MutationObserver | undefined;
    let frame = 0;
    let atBottom = false;

    function pageEndsInView() {
      return window.scrollY > 1 && Math.ceil(window.scrollY + window.innerHeight) >= root.scrollHeight - 3;
    }

    function reconcile() {
      frame = 0;
      if (!sections.length) return;

      const last = sections.at(-1)!;
      atBottom = pageEndsInView();
      if (destination.current) {
        const target = sections.find(({ id }) => id === destination.current);
        const top = target?.element.getBoundingClientRect().top;
        const reached = top !== undefined && top >= line - 48 && top < line - tolerance;
        if (reached || (atBottom && target === last)) clearDestination();
        else return;
      }

      const candidate = atBottom ? last : sections.findLast(({ element: section }) =>
        section.getBoundingClientRect().top <= line) ?? sections[0]!;
      const currentIndex = sections.findIndex(({ id }) => id === activeSection.current);
      const candidateIndex = sections.indexOf(candidate);
      const boundary = sections[Math.max(currentIndex, candidateIndex)]!;
      if (!atBottom && Math.abs(boundary.element.getBoundingClientRect().top - line) < tolerance) return;
      if (candidate.id !== activeSection.current) select(candidate.id);
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(reconcile);
    }

    function measureHeader() {
      const height = element!.offsetHeight;
      root.style.setProperty("--portfolio-header-height", `${height}px`);
      if (!sections.length) return;
      line = Math.min(height + activationOffset, window.innerHeight - tolerance - 1);
      observer?.disconnect();
      if (typeof IntersectionObserver === "function") {
        // Watch a narrow band below the sticky header, independent of the section's height.
        const top = Math.max(0, line - tolerance - 1);
        const bottom = window.innerHeight - line - tolerance - 1;
        observer = new IntersectionObserver(schedule, { rootMargin: `-${top}px 0px -${bottom}px 0px`, threshold: 0 });
        for (const { element: section } of sections) observer.observe(section);
      }
      schedule();
    }

    function followHash(event?: HashChangeEvent) {
      const point = window.location.hash.slice(1);
      const match = sections.find(({ id }) => id === point);
      if (match) {
        follow(match.id);
        match.element.scrollIntoView?.({ block: "start", behavior: event ? "auto" : "instant" });
      } else {
        clearDestination();
      }
      schedule();
    }

    function onScroll() {
      if (!observer || destination.current || pageEndsInView() !== atBottom) schedule();
    }

    function interrupt() {
      if (!destination.current) return;
      clearDestination();
      schedule();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (scrollKeys.has(event.key) &&
        !(event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]"))) interrupt();
    }

    refresh.current = schedule;
    const size = typeof ResizeObserver === "function" ? new ResizeObserver(measureHeader) : undefined;
    size?.observe(element);
    measureHeader();
    window.addEventListener("resize", measureHeader);
    if (isHome) {
      window.addEventListener("hashchange", followHash);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("wheel", interrupt, { passive: true });
      window.addEventListener("touchmove", interrupt, { passive: true });
      window.addEventListener("keydown", onKeyDown);
      followHash();
      const main = document.getElementById("main-content");
      if (main && sections.length < PRIMARY_NAV_ITEMS.length) {
        loading = new MutationObserver(() => {
          const next = readSections();
          if (next.length !== PRIMARY_NAV_ITEMS.length) return;
          sections = next;
          loading?.disconnect();
          measureHeader();
          followHash();
        });
        loading.observe(main, { childList: true, subtree: true });
      }
    }

    return () => {
      clearDestination();
      refresh.current = null;
      window.cancelAnimationFrame(frame);
      size?.disconnect();
      observer?.disconnect();
      loading?.disconnect();
      window.removeEventListener("resize", measureHeader);
      window.removeEventListener("hashchange", followHash);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("touchmove", interrupt);
      window.removeEventListener("keydown", onKeyDown);
      root.style.removeProperty("--portfolio-header-height");
    };
  }, [clearDestination, follow, header, isHome, select]);

  return { active, follow };
}
