"use client";

import { useEffect, useState } from "react";
import { getAppearance } from "@/lib/appearance";
import { CHROMATIC_TRANSITION, type GlitchKind } from "@/lib/glitch";

export function ChromaticTransition() {
  const [pulse, setPulse] = useState<{ key: number; kind: GlitchKind; matrix: boolean } | null>(null);

  useEffect(() => {
    const play = (event: Event) => {
      const kind = (event as CustomEvent<GlitchKind>).detail ?? "section";
      setPulse((previous) => ({ key: (previous?.key ?? 0) + 1, kind, matrix: getAppearance() === "matrix" }));
    };
    window.addEventListener(CHROMATIC_TRANSITION, play);
    return () => window.removeEventListener(CHROMATIC_TRANSITION, play);
  }, []);

  return (
    <>
      <div className="native-page-glitch" aria-hidden="true"><MatrixCode /></div>
      {pulse && <div key={pulse.key} className={pulse.matrix ? "matrix-transition" : "chromatic-transition"} data-glitch-kind={pulse.kind} aria-hidden="true" onAnimationEnd={(event) => { if (event.target === event.currentTarget) setPulse((current) => current === pulse ? null : current); }}>{pulse.matrix && <MatrixCode />}</div>}
    </>
  );
}

function MatrixCode() {
  return <div className="matrix-page-code" aria-hidden="true">
    {Array.from({ length: 16 }, (_, index) => (
      <span key={index}>{"0101カキクケコ".slice(index % 5).repeat(4)}</span>
    ))}
  </div>;
}
