import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { JourneyTimeline } from "@/components/journey/JourneyTimeline";
import { SkillBadges } from "@/components/skills/SkillBadges";
import { ACADEMIC_FOCUS, EDUCATION, INTERNSHIPS, JOURNEY_ITEMS } from "@/data/journey";
import { SITE_CONFIG, canonicalAlternates } from "@/data/site";

export const metadata: Metadata = {
  title: "The Journey So Far",
  description: `Education, internships, and project experience of ${SITE_CONFIG.ownerName}.`,
  alternates: canonicalAlternates("/journey"),
};

export default function JourneyPage() {
  return (
    <PageShell title="The Journey So Far" subtitle="From Curiosity to Creating Intelligence.">
      <p className="max-w-2xl text-base leading-8 text-muted">
        I started out wanting to understand how things worked behind the screen. Programming led me to
        artificial intelligence and machine learning, then to building projects around problems I wanted to solve.
      </p>

      <section className="mt-10 max-w-4xl" aria-labelledby="evolution">
        <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 id="evolution" className="text-2xl font-semibold text-ivory sm:text-3xl">The Evolution</h2>
          <span className="inline-flex items-center gap-2 font-mono-label text-xs uppercase tracking-wider text-gold">
            <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" /> In progress
          </span>
        </div>
        <JourneyTimeline items={JOURNEY_ITEMS} />
      </section>

      <section id="academic-background" className="mt-14 max-w-4xl scroll-mt-32 border-t border-border pt-8 lg:scroll-mt-20" aria-labelledby="academic-title">
        <h2 id="academic-title" className="text-2xl font-semibold text-ivory sm:text-3xl">Academic Background</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EDUCATION.map(({ title, status, period, summary, focus }) => (
            <article key={title} className="rounded-xl border border-border bg-graphite p-5">
              <p className="font-mono-label text-xs leading-5 text-gold">{period} · {status}</p>
              <h3 className="mt-2 text-lg font-semibold text-ivory">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{summary}</p>
              <SkillBadges skills={focus} label="Areas of study" className="mt-4" />
            </article>
          ))}
        </div>
        <h3 className="mt-7 text-lg font-semibold text-ivory">Academic Focus</h3>
        <SkillBadges skills={ACADEMIC_FOCUS} label="Academic focus" className="mt-3" />
      </section>

      <section id="experience" className="mt-14 max-w-4xl scroll-mt-32 border-t border-border pt-8 lg:scroll-mt-20" aria-labelledby="experience-title">
        <h2 id="experience-title" className="text-2xl font-semibold text-ivory sm:text-3xl">Internship Experience</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {INTERNSHIPS.map(({ role, organization, location, summary, responsibilities, tools }) => (
            <article key={organization} className="rounded-xl border border-border bg-graphite p-5">
              <p className="font-mono-label text-xs leading-5 text-gold">{organization} · {location}</p>
              <h3 className="mt-2 text-lg font-semibold text-ivory">{role}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{summary}</p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted marker:text-gold">
                {responsibilities.map((responsibility) => <li key={responsibility}>{responsibility}</li>)}
              </ul>
              <SkillBadges skills={tools} label="Tools" className="mt-4" />
            </article>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
