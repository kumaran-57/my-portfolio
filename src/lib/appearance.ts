export type PortfolioAppearance = "neon" | "matrix";
export const APPEARANCE_CHANGE = "portfolio-appearance-change";
const storageKey = "portfolio-appearance";

export const appearanceStartupScript = `(() => {
  let saved;
  try { saved = localStorage.getItem("portfolio-appearance"); } catch {}
  if (saved !== "matrix" && saved !== "neon") {
    saved = Math.random() < 0.5 ? "matrix" : "neon";
    try { localStorage.setItem("portfolio-appearance", saved); } catch {}
  }
  if (saved === "matrix") document.documentElement.dataset.appearance = "matrix";
  else delete document.documentElement.dataset.appearance;
})();`;

export function getAppearance(): PortfolioAppearance {
  return typeof document !== "undefined" && document.documentElement.dataset.appearance === "matrix" ? "matrix" : "neon";
}
export function subscribeAppearance(listener: () => void) {
  window.addEventListener(APPEARANCE_CHANGE, listener);
  return () => window.removeEventListener(APPEARANCE_CHANGE, listener);
}
export function toggleAppearance() {
  const next = getAppearance() === "matrix" ? "neon" : "matrix";
  if (next === "matrix") document.documentElement.dataset.appearance = "matrix";
  else delete document.documentElement.dataset.appearance;
  try { localStorage.setItem(storageKey, next); } catch {}
  window.dispatchEvent(new Event(APPEARANCE_CHANGE));
  return next;
}
export function defaultAppearance(): PortfolioAppearance { return "neon"; }
