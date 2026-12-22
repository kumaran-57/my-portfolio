"use client";

import { useLayoutEffect, useRef } from "react";
import type { HomeSectionId } from "@/data/navigation";

export function ActiveNavUnderline({ active }: { active: HomeSectionId | undefined }) {
  const underline = useRef<HTMLSpanElement>(null);
  const previousRow = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    const indicator = underline.current;
    const navigation = indicator?.parentElement;
    const label = navigation?.querySelector<HTMLElement>('a[aria-current] .site-nav-label');
    if (!navigation || !indicator) return;
    if (!label) {
      previousRow.current = undefined;
      indicator.removeAttribute("data-positioned");
      return;
    }

    function place() {
      const navRect = navigation!.getBoundingClientRect();
      const textRect = label!.getBoundingClientRect();
      const row = Math.round(textRect.bottom - navRect.top + 3);
      // Wrapped rows cross labels if the indicator moves diagonally.
      indicator!.dataset.slide = String(previousRow.current === row);
      indicator!.style.setProperty("--nav-line-x", `${textRect.left - navRect.left}px`);
      indicator!.style.setProperty("--nav-line-y", `${row}px`);
      indicator!.style.setProperty("--nav-line-width", `${textRect.width}px`);
      if (previousRow.current !== undefined && previousRow.current !== row &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        indicator!.animate?.([{ opacity: 0.35 }, { opacity: 1 }], { duration: 180 });
      }
      previousRow.current = row;
      indicator!.dataset.positioned = "";
    }

    const size = typeof ResizeObserver === "function" ? new ResizeObserver(place) : undefined;
    size?.observe(navigation);
    navigation.querySelectorAll(".site-nav-label").forEach((item) => size?.observe(item));
    window.addEventListener("resize", place);
    place();
    return () => {
      size?.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [active]);

  return <span ref={underline} className="site-nav-underline" aria-hidden="true" />;
}
