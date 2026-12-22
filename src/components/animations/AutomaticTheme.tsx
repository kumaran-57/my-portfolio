"use client";

import { useEffect } from "react";
import { THEME_CHANGE } from "@/lib/theme";

export function AutomaticTheme() {
  useEffect(() => {
    const root = document.documentElement;
    function updateTheme() {
      try { if (localStorage.getItem("portfolio-theme")) return; } catch {}
      const hour = new Date().getHours();
      const light = hour >= 6 && hour < 18;
      if (light === (root.dataset.theme === "light")) return;
      if (light) root.dataset.theme = "light";
      else delete root.dataset.theme;
      window.dispatchEvent(new Event(THEME_CHANGE));
    }
    updateTheme();
    const clock = window.setInterval(updateTheme, 30000);
    document.addEventListener("visibilitychange", updateTheme);
    return () => {
      window.clearInterval(clock);
      document.removeEventListener("visibilitychange", updateTheme);
    };
  }, []);
  return null;
}
