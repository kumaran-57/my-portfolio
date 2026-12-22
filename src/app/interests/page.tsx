import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { SITE_CONFIG, canonicalAlternates } from "@/data/site";
import { INTEREST_THEMES, OTHER_INTERESTS } from "@/data/interests";

export const metadata: Metadata = {
  title: "Interests",
  robots: { index: false, follow: false },
  description: `Creative interests of ${SITE_CONFIG.ownerName}.`,
  alternates: canonicalAlternates("/interests"),
};

export default function InterestsPage() {
  return (
    <PageShell title="Interests">
      <div className="grid gap-4 sm:grid-cols-3">
        {INTEREST_THEMES.map(({ title, examples, influence }) => (
          <section key={title} className="rounded-xl border border-border bg-graphite p-5">
            <h2 className="text-lg font-semibold text-ivory">{title}</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {examples.map((name) => <li key={name}>{name}</li>)}
            </ul>
            <p className="mt-4 border-t border-border pt-3 text-sm leading-6 text-muted">{influence}</p>
          </section>
        ))}
      </div>
      <ul aria-label="Other interests" className="mt-5 flex flex-wrap gap-2">
        {OTHER_INTERESTS.map((interest) => <li key={interest} className="rounded-md border border-border px-3 py-1 text-sm text-muted">{interest}</li>)}
      </ul>
    </PageShell>
  );
}
