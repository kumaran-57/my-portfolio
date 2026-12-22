"use client";

import { publicPath } from "@/lib/site-path";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import { getPortfolioTheme, subscribeToTheme, togglePortfolioTheme } from "@/lib/theme";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeToTheme, getPortfolioTheme, () => "dark");
  const light = theme === "light";

  return (
    <button
      type="button"
      aria-label="Light theme"
      aria-pressed={light}
      title={light ? "Switch to dark mode" : "Switch to light mode"}
      onClick={togglePortfolioTheme}
      className="theme-toggle grid size-10 shrink-0 place-items-center"
    >
      {!light ? (
        <svg className="theme-sigil theme-reactor" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="4.8 2.18" />
          <circle cx="16" cy="16" r="7" stroke="currentColor" strokeWidth="1.2" />
          <path d="M16 10 21 19.5H11L16 10Z" fill="currentColor" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="16" cy="16" r="2.5" fill="#fff" />
        </svg>
      ) : (
        <span className="theme-bat" aria-hidden="true">
          <Image src={publicPath("/icons/theme-batman.png")} alt="" width={36} height={36} unoptimized />
        </span>
      )}
    </button>
  );
}
