import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ProjectMeta } from "@/types/portfolio";
import { StatusBadge } from "@/components/common/StatusBadge";
import { SkillBadges } from "@/components/skills/SkillBadges";
import { PROJECT_CATEGORIES, PROJECT_TRACKS } from "@/data/project-categories";

export function ProjectCard({ project }: { project: ProjectMeta }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-graphite transition-colors hover:border-gold/55">
      {project.image && (
        <div className="relative aspect-[16/9] border-b border-border">
          <Image src={project.image} alt={project.imageAlt ?? ""} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col items-start gap-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span>{PROJECT_CATEGORIES[project.category]} · {PROJECT_TRACKS[project.track]}</span>
          {project.implementationStatus && project.implementationStatus !== "implemented" && (
            <StatusBadge status={project.implementationStatus} />
          )}
        </div>
        <h3 className="text-xl font-semibold text-ivory">
          <Link href={`/projects/${project.slug}`} className="inline-flex items-baseline gap-2 hover:text-gold">
            {project.title} <ArrowUpRight className="size-4 shrink-0 self-center text-gold" aria-hidden="true" />
          </Link>
        </h3>
        <p className="text-sm leading-6 text-muted">{project.summary}</p>
        {project.slug === "dfu-xai" && (
          <Link href="/projects/dfu-xai#research" className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-gold hover:underline">
            Research lab &amp; experiments <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        )}
        <SkillBadges skills={project.stack} label="Technology stack" className="mt-auto pt-1" />
      </div>
    </article>
  );
}
