"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useEffect, useRef } from "react";
import { getProjectBySlug } from "@/data/projects";
import { SITE_CONFIG } from "@/data/site";
import { SocialLogo } from "@/components/common/SocialLogo";
import { SkillBadges } from "@/components/skills/SkillBadges";
import type { JourneyItem } from "@/types/portfolio";

export function JourneyTimeline({ items, preview = false }: { items: JourneyItem[]; preview?: boolean }) {
  const timeline = useRef<HTMLOListElement>(null);

  useEffect(() => {
    function openLinkedChapter() {
      const chapter = [...(timeline.current?.querySelectorAll<HTMLElement>("[data-journey-chapter]") ?? [])]
        .find((item) => `#${item.id}` === window.location.hash);
      const details = chapter?.querySelector("details");
      if (details) {
        details.open = true;
        chapter?.scrollIntoView?.({ block: "start", behavior: "instant" });
      }
    }
    openLinkedChapter();
    window.addEventListener("hashchange", openLinkedChapter);
    return () => window.removeEventListener("hashchange", openLinkedChapter);
  }, []);

  return (
    <ol ref={timeline} data-preview={preview || undefined} aria-label="Journey timeline" className="journey-timeline space-y-4">
      {items.map((item, index) => {
        const projectSlugs = preview ? item.projects?.slice(0, 2) : item.projects;
        const projects = (projectSlugs ?? []).map(getProjectBySlug).filter((project) => project !== undefined);
        const repositories = projects.filter((project) => project.githubUrl);
        const story = preview ? item.story.slice(0, 1) : item.story;

        return (
          <li key={item.id} id={`${preview ? "home-chapter" : "chapter"}-${item.id}`} data-journey-chapter data-current={item.current || undefined} className="journey-chapter relative scroll-mt-32 pl-10 sm:pl-14 lg:scroll-mt-20">
            <span className="journey-node absolute left-0 top-5 grid size-7 place-content-center rounded-full border border-border bg-obsidian font-mono-label text-xs tabular-nums text-muted sm:size-8" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <details name={preview ? "home-journey-chapters" : "journey-chapters"} className="group rounded-xl border border-border bg-graphite transition-colors hover:border-gold/50 open:border-gold/50" open={index === 0}>
              <summary data-slice-container data-chromatic-glitch className="journey-summary relative cursor-pointer rounded-xl p-4 pr-12 sm:p-5 sm:pr-14">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-mono-label text-xs text-digital-blue">{item.context}</span>
                  {item.current && <span className="rounded-full border border-gold/40 px-2 py-0.5 font-mono-label text-[0.65rem] uppercase tracking-widest text-gold">Current</span>}
                </span>
                <h3 className="mt-1.5 text-xl font-semibold text-ivory sm:text-2xl">{item.title}</h3>
                <span className="mt-1 block text-sm leading-6 text-muted">{item.summary}</span>
                <ChevronDown className="absolute right-4 top-1/2 size-5 -translate-y-1/2 text-gold transition-transform motion-reduce:transition-none group-open:rotate-180 sm:right-5" aria-hidden="true" />
              </summary>

              <div data-slice-container className="journey-reveal mx-4 space-y-5 border-t border-border pb-5 pt-4 sm:mx-5 sm:pb-6 sm:pt-5">
                <div className="max-w-2xl space-y-3">
                  <p className="font-heading text-lg font-semibold text-ivory">{item.subtitle}</p>
                  {story.map((paragraph) => <p key={paragraph} className="text-sm leading-7 text-muted sm:text-base">{paragraph}</p>)}
                </div>
                <SkillBadges skills={item.skills} />

                {item.visual && (
                  <figure className="max-w-xl overflow-hidden rounded-lg border border-border bg-obsidian">
                    <a href={item.visual.src} className="block focus-visible:outline-offset-[-3px]" aria-label={`Open full-size figure: ${item.visual.caption}`}>
                      <Image src={item.visual.src} width={item.visual.width} height={item.visual.height} alt={item.visual.alt} sizes="(max-width: 640px) 85vw, 576px" className="h-auto w-full" />
                    </a>
                    <figcaption className="px-3 py-2 text-xs leading-5 text-muted">{item.visual.caption}</figcaption>
                  </figure>
                )}

                <div className="flex flex-wrap gap-x-5 gap-y-1">
                  {projects.map((project) => (
                    <Link key={project.slug} href={`/projects/${project.slug}`} className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-gold hover:underline">
                      {project.title} <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                    </Link>
                  ))}
                  {repositories.length > 0 ? repositories.map((project) => (
                    <a key={project.slug} href={project.githubUrl ?? undefined} className="inline-flex min-h-9 items-center gap-2 text-sm text-muted hover:text-gold hover:underline">
                      <SocialLogo name="GitHub" /> {project.title} on GitHub
                    </a>
                  )) : (
                    <a href={SITE_CONFIG.social.github.url} className="inline-flex min-h-9 items-center gap-2 text-sm text-muted hover:text-gold hover:underline">
                      <SocialLogo name="GitHub" /> GitHub profile
                    </a>
                  )}
                </div>
                {preview && (
                  <Link href={`/journey#chapter-${item.id}`} className="inline-flex min-h-10 items-center gap-2 rounded-md border border-gold/45 px-3 text-sm font-medium text-gold hover:bg-gold/10">
                    Read the full chapter <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </details>
          </li>
        );
      })}
    </ol>
  );
}
