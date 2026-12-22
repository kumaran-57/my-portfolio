import type { ReactNode } from "react";

export function PageShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="relative isolate min-h-[calc(100vh-12rem)] overflow-hidden bg-obsidian">
      <div className="hud-grid opacity-35" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <header className="page-mini-hero mb-9 space-y-3">
          <h1 className="text-4xl font-semibold tracking-tight text-ivory sm:text-5xl">{title}</h1>
          {subtitle && <p className="text-base leading-relaxed text-muted sm:text-lg">{subtitle}</p>}
        </header>
        {children}
      </div>
    </div>
  );
}
