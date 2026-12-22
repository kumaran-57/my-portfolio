"use client";

import { type CSSProperties, type PointerEvent, type ReactNode } from "react";

interface InteractiveCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
}

export function InteractiveCard({
  children,
  className = "",
  spotlightColor = "rgba(115, 230, 244, 0.19)",
}: InteractiveCardProps) {
  function moveSpotlight(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
    card.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
    card.dataset.spotlight = "";
  }

  function clearSpotlight(event: PointerEvent<HTMLDivElement>) {
    delete event.currentTarget.dataset.spotlight;
  }

  return (
    <div
      onPointerMove={moveSpotlight}
      onPointerLeave={clearSpotlight}
      onPointerCancel={clearSpotlight}
      style={{ "--spot-color": spotlightColor } as CSSProperties}
      className={`interactive-card relative overflow-hidden ${className}`}
    >
      <div className="relative z-10 flex h-full flex-col justify-between">
        {children}
      </div>
    </div>
  );
}
