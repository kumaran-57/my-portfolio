"use client";

import { appPathname, publicPath } from "@/lib/site-path";
import { usePathname, useRouter } from "next/navigation";
import { signalGlitch } from "@/lib/glitch";
import { useSyncExternalStore } from "react";
import { defaultAppearance, getAppearance, subscribeAppearance, toggleAppearance } from "@/lib/appearance";

export function AppearanceToggle() {
  const pathname = appPathname(usePathname());
  const router = useRouter();
  const appearance = useSyncExternalStore(subscribeAppearance, getAppearance, defaultAppearance);
  const next = appearance === "matrix" ? "Neon" : "Matrix";
  function switchStyle() {
    toggleAppearance();
    signalGlitch("page");
    if (pathname === "/") {
      if (window.location.hash) window.history.replaceState(window.history.state, "", publicPath("/"));
      window.scrollTo({ top: 0, behavior: "instant" });
    } else router.push("/");
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
    <button type="button" className="site-style-toggle" onClick={switchStyle} aria-label={`Switch to ${next} appearance from footer`}>
      Style: {appearance === "matrix" ? "Matrix" : "Neon"} · Switch to {next}
    </button>
    <button type="button" className="site-style-toggle touch-ninja-launch" onClick={() => window.dispatchEvent(new Event("portfolio-tech-ninja-start"))}>Play Tech Ninja</button>
    </div>
  );
}
