import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { SkillIcon } from "@/components/skills/SkillBadges";
import { PORTFOLIO_SKILLS, SKILL_GROUPS, TECHNICAL_SKILL_DESCRIPTIONS, TECHNICAL_SKILL_GROUPS } from "@/data/skills";
import { canonicalAlternates } from "@/data/site";

export const metadata: Metadata = {
  title: "Skills",
  description: "Tools used in my AI, web development, and embedded systems projects.",
  alternates: canonicalAlternates("/expertise"),
};

const skillEvidence = new Map(PORTFOLIO_SKILLS.flatMap(({ items }) => items.map((item) => [item.name.toLowerCase(), item] as const)));
skillEvidence.set("convolutional neural networks", skillEvidence.get("cnn")!);
skillEvidence.set("image segmentation", skillEvidence.get("segmentation")!);

export default function ExpertisePage() {
  return (
    <PageShell title="Skills" subtitle="Languages, tools, frameworks and engineering technologies I use across my projects.">
      <section aria-label="Skills catalogue" className="space-y-8 sm:space-y-10">
        {TECHNICAL_SKILL_GROUPS.map(({ title, skills }) => (
          <section key={title} id={title === "Frontend Development" ? "portfolio-stack" : undefined} className="scroll-mt-32 lg:scroll-mt-20">
            <h2 className="mb-4 text-xl font-semibold text-ivory sm:text-2xl">{title}</h2>
            {title === "Frontend Development" && (
              <p className="mb-4 max-w-2xl text-sm leading-6 text-muted">React, Next.js, TypeScript and Tailwind CSS power this portfolio, with Node.js on the server.</p>
            )}
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label={title}>
              {skills.map((skill) => {
                const evidence = skillEvidence.get(skill.toLowerCase());
                const linked = evidence && evidence.projects.length > 0;
                const description = evidence?.description ?? TECHNICAL_SKILL_DESCRIPTIONS[skill];
                const content = (
                  <>
                    <SkillIcon name={skill} size={44} />
                    <div className="min-w-0 space-y-1">
                      <h3 className="flex items-start gap-1 font-heading text-sm font-semibold leading-snug text-ivory sm:text-base">
                        <span>{skill}</span>
                        {linked && <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-gold" aria-hidden="true" />}
                      </h3>
                      {description && <p className="text-xs leading-5 text-muted">{description}</p>}
                    </div>
                  </>
                );
                const cardClass = "flex h-full min-w-0 flex-col gap-3 rounded-xl border border-border bg-graphite p-3.5 lg:flex-row lg:items-start sm:p-4";
                return (
                  <li key={skill}>
                    {linked ? (
                      <Link href={evidence.href} className={`${cardClass} transition-colors hover:border-gold/65`} aria-label={`View project using ${skill}`}>{content}</Link>
                    ) : (
                      <div className={cardClass}>{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </section>
      <section className="mt-12 space-y-5 border-t border-border pt-8" aria-labelledby="engineering-expertise">
        <h2 id="engineering-expertise" className="text-2xl font-semibold text-ivory">Engineering Expertise</h2>
        {SKILL_GROUPS.map(({ id, title, description, items }) => (
          <section key={id} className="rounded-xl border border-border bg-graphite p-4 sm:p-5">
            <h3 className="font-heading text-lg font-semibold text-ivory">{title}</h3>
            <p className="mt-3 text-sm leading-7 text-muted">{description}</p>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {items.map(({ name, context }) => (
                <div key={name} className="rounded-md border border-border p-3">
                  <dt className="text-sm font-medium text-ivory">{name}</dt>
                  <dd className="mt-1 text-sm text-muted">{context}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </section>
    </PageShell>
  );
}
