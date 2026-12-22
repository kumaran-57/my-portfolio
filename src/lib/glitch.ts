export const CHROMATIC_TRANSITION = "portfolio-chromatic-transition";
export type GlitchKind = "section" | "page";

export function signalGlitch(kind: GlitchKind = "section") {
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.dispatchEvent(new CustomEvent<GlitchKind>(CHROMATIC_TRANSITION, { detail: kind }));
  }
}
