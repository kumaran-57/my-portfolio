"use client";

import { useEffect, useRef, useState } from "react";

export function useHeaderVisibility(pathname: string) {
  const [hiddenOn, setHiddenOn] = useState<string | null>(null);
  if (hiddenOn && hiddenOn !== pathname) setHiddenOn(null);
  const hidden = useRef(false);

  useEffect(() => {
    let reference = Math.max(0, window.scrollY);
    let frame = 0;
    hidden.current = false;

    function update() {
      frame = 0;
      const position = Math.max(0, window.scrollY);
      const difference = position - reference;

      if (position <= 12 || difference <= -10) {
        if (hidden.current) setHiddenOn(null);
        hidden.current = false;
        reference = position;
      } else if (difference >= 18) {
        if (!hidden.current) setHiddenOn(pathname);
        hidden.current = true;
        reference = position;
      }
    }

    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return hiddenOn === pathname;
}
