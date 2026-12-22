import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { HeroSection } from "@/components/hero/HeroSection";
import { SocialLogo } from "@/components/common/SocialLogo";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { SkillsCatalogue } from "@/components/skills/SkillsCatalogue";
import { JourneyTimeline } from "@/components/journey/JourneyTimeline";
import { JOURNEY_ITEMS } from "@/data/journey";
import { HOME_SECTION_IDS } from "@/data/navigation";
import { FEATURED_PROJECTS } from "@/data/projects";
import { SITE_CONFIG, canonicalAlternates } from "@/data/site";

export const metadata: Metadata = {
  title: { absolute: SITE_CONFIG.ownerName },
  description: SITE_CONFIG.description,
  alternates: canonicalAlternates("/"),
};

const sectionContent = "mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <section id={HOME_SECTION_IDS.about} data-home-section tabIndex={-1} className="border-b border-border">
        <div className={sectionContent}>
          <SectionHeading title="About me" action={{ label: "Full profile", href: "/about" }} />
          <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:items-start">
            <div className="max-w-2xl space-y-4 text-base leading-8 text-muted sm:text-lg">
              <p className="text-ivory">I’m {SITE_CONFIG.ownerName}, an AI/ML engineer and software developer from {SITE_CONFIG.locationLabel}, currently pursuing my M.E. in Computer Science.</p>
              <p>I enjoy turning ideas into practical applications. My projects span machine learning, computer vision, Android, web development, and IoT. My current work explores medical image analysis and explainable AI through DFU-XAI.</p>
              <p>I’m passionate about learning, experimenting, and developing intelligent systems that solve meaningful problems. I’m eager to contribute to a team while continuing to grow as an engineer.</p>
            </div>
            <aside className="space-y-3 rounded-xl border border-gold/35 bg-graphite p-5 sm:p-6">
              <p className="inline-flex items-center gap-2 font-mono-label text-sm font-medium text-gold"><span aria-hidden="true" className="size-2 rounded-full bg-gold shadow-[0_0_10px_var(--accent-gold)]" /> Open to work</p>
              <h3 className="text-xl font-semibold text-ivory">Ready for my next opportunity</h3>
              <p className="text-sm leading-7 text-muted">{SITE_CONFIG.availability}</p>
              <Link href="/contact" className="inline-flex min-h-10 items-center gap-2 font-medium text-gold hover:underline">Start a conversation <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
            </aside>
          </div>
        </div>
      </section>

      <section id={HOME_SECTION_IDS.skills} data-home-section tabIndex={-1} className="border-b border-border">
        <div className={sectionContent}>
          <SectionHeading title="Skills" action={{ label: "View skills", href: "/expertise" }} />
          <SkillsCatalogue />
        </div>
      </section>

      <section id={HOME_SECTION_IDS.projects} data-home-section tabIndex={-1} className="border-b border-border">
        <div className={sectionContent}>
          <SectionHeading title="Selected projects" action={{ label: "All projects", href: "/projects" }} />
          <div className="grid gap-4 md:grid-cols-2">
            {FEATURED_PROJECTS.slice(0, 4).map((project) => <ProjectCard key={project.slug} project={project} />)}
          </div>
        </div>
      </section>

      <section id={HOME_SECTION_IDS.journey} data-home-section tabIndex={-1} className="border-b border-border">
        <div className={sectionContent}>
          <SectionHeading title="The Journey So Far" action={{ label: "Explore my journey", href: "/journey" }} />
          <p className="mb-6 max-w-2xl text-base leading-7 text-muted">From my first programming projects to postgraduate AI research, every chapter has taught me something new about building technology.</p>
          <div className="max-w-4xl">
            <JourneyTimeline items={JOURNEY_ITEMS} preview />
          </div>
        </div>
      </section>

      <section id={HOME_SECTION_IDS.contact} data-home-section tabIndex={-1} className={sectionContent}>
        <div className="grid gap-6 rounded-2xl border border-gold/40 bg-graphite p-6 shadow-[0_0_32px_-22px_var(--accent-gold)] sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="space-y-3">
            <p className="inline-flex items-center gap-2 font-mono-label text-sm font-medium text-gold"><span className="size-2 rounded-full bg-gold" aria-hidden="true" /> Available for opportunities</p>
            <h2 className="text-3xl font-semibold tracking-tight text-ivory sm:text-4xl">Let’s build something meaningful.</h2>
            <p className="max-w-xl text-base leading-7 text-muted">Have a project idea, an AI/ML role, or a research collaboration in mind? I’d love to hear from you.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <Link href="/contact" data-chromatic-glitch className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-gold bg-gold px-5 text-base font-semibold text-obsidian transition-colors hover:border-ivory hover:bg-ivory">
              <MessageCircle className="size-5" aria-hidden="true" /> Ping Me <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <a href={SITE_CONFIG.social.linkedin.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-ivory transition-colors hover:border-gold hover:text-gold"><SocialLogo name="LinkedIn" /> LinkedIn <ArrowUpRight className="size-4" aria-hidden="true" /></a>
          </div>
        </div>
      </section>
    </>
  );
}
