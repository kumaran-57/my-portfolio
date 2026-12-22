export const THEME_CHANGE = "portfolio-theme-change";
export const THEME_TRANSITION = "portfolio-theme-transition";
export const THEME_TRANSITION_MS = 3360;
export type PortfolioTheme = "light" | "dark";
const storageKey = "portfolio-theme";

export const themeStartupScript = `(() => { let saved; try { saved = localStorage.getItem(${JSON.stringify(storageKey)}); } catch {} const hour = new Date().getHours(); if (saved === "light" || (saved !== "dark" && hour >= 6 && hour < 18)) document.documentElement.dataset.theme = "light"; })();`;

export function getPortfolioTheme(): PortfolioTheme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function setPortfolioTheme(theme: PortfolioTheme) {
  if (theme === "light") document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;

  try {
    window.localStorage.setItem(storageKey, theme);
  } catch {
    // The current page can still switch themes.
  }

  window.dispatchEvent(new Event(THEME_CHANGE));
}

export function togglePortfolioTheme(): PortfolioTheme {
  const theme = getPortfolioTheme() === "dark" ? "light" : "dark";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setPortfolioTheme(theme);
  } else {
    window.dispatchEvent(new CustomEvent<PortfolioTheme>(THEME_TRANSITION, { detail: theme }));
  }
  return theme;
}

export function subscribeToTheme(onChange: () => void) {
  window.addEventListener(THEME_CHANGE, onChange);
  return () => window.removeEventListener(THEME_CHANGE, onChange);
}
