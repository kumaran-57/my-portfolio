"use client";

import { appPathname } from "@/lib/site-path";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { PRIMARY_NAV_ITEMS } from "@/data/navigation";
import { signalGlitch } from "@/lib/glitch";

const entryKey = "portfolioRoutePosition";

function entryIndex() {
  const navigation = (window as Window & { navigation?: { currentEntry?: { index: number } } }).navigation;
  const index = navigation?.currentEntry?.index;
  return typeof index === "number" && index >= 0 ? index : undefined;
}

function pageDirection(from: string, to: string) {
  const rank = (pathname: string) => PRIMARY_NAV_ITEMS.findIndex(({ href }) =>
    pathname === href || pathname.startsWith(`${href}/`));
  const destination = rank(to);
  return destination >= 0 && rank(from) > destination ? "back" : "forward";
}

type Direction = ReturnType<typeof pageDirection>;
const fallbackDuration = 320;

function clearFallback(root: HTMLElement) {
  delete root.dataset.pageFallback;
  delete root.dataset.pageDirection;
}

export function PageGlitch() {
  const pathname = appPathname(usePathname());
  const router = useRouter();
  const previous = useRef<string | null>(null);
  const position = useRef<number | undefined>(undefined);
  const fallbackFinish = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function startTransition(direction: Direction) {
      window.clearTimeout(fallbackFinish.current);
      root.dataset.pageFallback = "out";
      root.dataset.pageDirection = direction;
      signalGlitch("page");
      fallbackFinish.current = window.setTimeout(() => clearFallback(root), 800);
    }

    function onPop(event: PopStateEvent) {
      const destination = appPathname(window.location.pathname);
      if (destination === previous.current) return;
      const next = entryIndex() ?? event.state?.[entryKey];
      const direction = typeof next === "number" && next < (position.current ?? 0) ? "back" : "forward";
      // Native fragment links can leave entries that the app router does not restore.
      const href = destination + window.location.search + window.location.hash;
      const restore = event.state === null ? () => router.replace(href) : undefined;
      if (!motion.matches) startTransition(direction);
      restore?.();
    }

    function onLink(event: MouseEvent) {
      if (motion.matches || event.defaultPrevented ||
        event.button !== 0 || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href);
      const current = appPathname(window.location.pathname);
      const destination = appPathname(url.pathname);
      const knownPage = PRIMARY_NAV_ITEMS.some(({ href }) => href === destination) || destination === "/interests" || destination.startsWith("/projects/");
      if (url.origin !== window.location.origin || (process.env.NEXT_PUBLIC_BASE_PATH && !url.pathname.startsWith(process.env.NEXT_PUBLIC_BASE_PATH + "/")) || destination === current || !knownPage) return;
      event.preventDefault();
      const direction = pageDirection(current, destination);
      // Start visual feedback immediately and navigate without a snapshot or delay.
      startTransition(direction);
      router.push(destination + url.search + url.hash);
    }

    const onHashChange = () => signalGlitch();

    document.addEventListener("click", onLink, true);
    window.addEventListener("popstate", onPop, true);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      document.removeEventListener("click", onLink, true);
      window.removeEventListener("popstate", onPop, true);
      window.removeEventListener("hashchange", onHashChange);
      window.clearTimeout(fallbackFinish.current);
      clearFallback(root);
    };
  }, [router]);

  useLayoutEffect(() => {
    if (pathname === previous.current) return;
    const from = previous.current;
    previous.current = pathname;
    const nativeIndex = entryIndex();
    const saved = window.history.state?.[entryKey];
    position.current = nativeIndex ?? (typeof saved === "number" ? saved : (position.current ?? -1) + 1);
    if (nativeIndex === undefined && saved !== position.current) {
      window.history.replaceState({ ...window.history.state, [entryKey]: position.current }, "");
    }

    if (from && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const root = document.documentElement;
      window.clearTimeout(fallbackFinish.current);
      root.dataset.pageDirection ??= pageDirection(from, pathname);

      function revealPage() {
        root.dataset.pageFallback = "in";
        signalGlitch("page");
        fallbackFinish.current = window.setTimeout(() => clearFallback(root), fallbackDuration);
      }

      const main = document.getElementById("main-content");
      if (main?.querySelector(".route-loading")) {
        // The loader owns the pending animation. Reveal the actual route only
        // when its Suspense fallback is replaced, with no artificial wait.
        root.dataset.pageFallback = "loading";
        const observer = new MutationObserver(() => {
          if (main.querySelector(".route-loading")) return;
          observer.disconnect();
          if (root.dataset.pageFallback === "loading" && previous.current === pathname) revealPage();
        });
        observer.observe(main, { childList: true, subtree: true });
        return () => observer.disconnect();
      }
      revealPage();
    }
  }, [pathname]);

  return null;
}
