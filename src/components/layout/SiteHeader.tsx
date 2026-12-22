"use client";

import { appPathname, publicPath } from "@/lib/site-path";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRef, useState, type MouseEvent } from "react";
import { HOME_SECTION_IDS, PRIMARY_NAV_ITEMS, type HomeSectionId } from "@/data/navigation";
import { SITE_CONFIG } from "@/data/site";
import { signalGlitch } from "@/lib/glitch";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { ActiveNavUnderline } from "./ActiveNavUnderline";
import { useHomeNavigation } from "./useHomeNavigation";
import { useHeaderVisibility } from "./useHeaderVisibility";

export function SiteHeader() {
  const pathname = appPathname(usePathname());
  const isHome = pathname === "/";
  const header = useRef<HTMLElement>(null);
  const [intent, setIntent] = useState<{ from: string; sectionId: HomeSectionId } | null>(null);
  if (intent && intent.from !== pathname) setIntent(null);
  const { active, follow } = useHomeNavigation(isHome, header);
  const hidden = useHeaderVisibility(pathname);
  const routeSection = PRIMARY_NAV_ITEMS.find(({ href }) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)))?.sectionId;
  const current = intent?.from === pathname ? intent.sectionId : isHome ? active : routeSection;

  function selectSection(event: MouseEvent<HTMLAnchorElement>, href: string, sectionId: HomeSectionId) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (isHome && href === "/") {
      event.preventDefault();
      if (window.location.hash) window.history.pushState(null, "", publicPath("/"));
      follow(sectionId);
      if (window.scrollY > 2) signalGlitch();
      window.scrollTo({ top: 0, behavior: "auto" });
    } else if (href !== pathname) {
      setIntent({ from: pathname, sectionId });
    }
  }

  return (
    <header ref={header} data-hidden={hidden || undefined}
      className="site-header sticky top-0 z-50 border-b border-border bg-obsidian/95 backdrop-blur-sm">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-4 px-4 pt-2 sm:px-8 lg:min-h-14 lg:grid-cols-[auto_1fr_auto] lg:gap-x-6 lg:py-1">
        <Link href="/" className="flex w-fit items-center gap-2 font-heading text-base font-semibold text-ivory sm:text-lg">
          <Image src={SITE_CONFIG.logo} alt="" width={40} height={40} className="size-9 shrink-0 sm:size-10" />
          {SITE_CONFIG.ownerName}
        </Link>
        <nav aria-label="Primary navigation" data-home-navigation
          className="site-nav relative col-span-2 row-start-2 flex flex-wrap items-center gap-x-2 sm:gap-x-5 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:justify-center">
          {PRIMARY_NAV_ITEMS.map(({ href, sectionId, label }) => (
            <Link key={sectionId} href={href}
              aria-current={current === sectionId ? (pathname === href ? "page" : "location") : undefined}
              className="site-nav-link inline-flex min-h-9 items-center whitespace-nowrap font-mono-label text-[0.82rem] sm:text-sm lg:text-base"
              onClick={(event) => selectSection(event, href, sectionId)}>
              <span className="site-nav-label">{sectionId === HOME_SECTION_IDS.skills ? "Skills" : label}</span>
            </Link>
          ))}
          <ActiveNavUnderline active={current} />
        </nav>
        <div className="col-start-2 row-start-1 flex items-center gap-2 justify-self-end lg:col-start-3">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
