import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PROJECTS, getProjectBySlug } from "@/data/projects";
import { PROJECT_CATEGORIES, PROJECT_TRACKS } from "@/data/project-categories";
import { getProjectSkillNames } from "@/data/skills";
import { canonicalAlternates } from "@/data/site";
import { compileProjectMdx } from "@/lib/mdx";
import { SocialLogo } from "@/components/common/SocialLogo";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ArchitectureDiagram } from "@/components/projects/ArchitectureDiagram";
import { mdxComponents } from "@/components/projects/mdxComponents";
import { SkillBadges } from "@/components/skills/SkillBadges";
import { ResearchLabView } from "@/components/research/ResearchLabView";

export function generateStaticParams() {
  return PROJECTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };

  return {
    title: project.title,
    description: project.summary,
    alternates: canonicalAlternates(`/projects/${slug}`),
  };
}

export default async function ProjectCaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const compiled = await compileProjectMdx(slug);
  const links = [
    { label: "Source code", href: project.githubUrl },
    { label: "Live demo", href: project.demoUrl },
  ].filter((link) => link.href);

  return (
    <article className="mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:py-16">
      <Link href="/projects" className="inline-flex min-h-9 items-center gap-2 text-sm text-muted hover:text-gold">
        <ArrowLeft className="size-4" aria-hidden="true" /> All projects
      </Link>

      <header className="page-mini-hero mt-5 space-y-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
          <p>{PROJECT_CATEGORIES[project.category]} · {PROJECT_TRACKS[project.track]}</p>
          {project.implementationStatus && <StatusBadge status={project.implementationStatus} />}
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-ivory sm:text-5xl">{project.title}</h1>
        <p className="text-lg font-medium text-ivory">{project.subtitle}</p>
        <p className="max-w-2xl text-lg leading-relaxed text-muted">{project.summary}</p>
        {(project.role || project.timeline) && (
          <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {project.role && <div><dt className="text-muted">My role</dt><dd className="mt-1 text-ivory">{project.role}</dd></div>}
            {project.timeline && <div><dt className="text-muted">Timeline</dt><dd className="mt-1 text-ivory">{project.timeline}</dd></div>}
          </dl>
        )}
        <SkillBadges skills={getProjectSkillNames(project.slug, project.stack)} label="Technology stack" />
        {links.length > 0 && (
          <div className="flex flex-wrap gap-4">
            {links.map(({ label, href }) => (
              <a key={label} href={href ?? undefined} target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-2 text-sm text-gold hover:underline">
                {label === "Source code" && <SocialLogo name="GitHub" />} {label} <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
        {project.slug === "dfu-xai" && (
          <Link href="#research" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-gold/50 px-3 text-sm font-medium text-gold hover:bg-gold/10">
            Research lab &amp; experiments <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </header>

      <div className="mt-8 space-y-8">
        {project.visual ? (
          <figure className="max-w-3xl overflow-hidden rounded-xl border border-border bg-graphite">
            <a href={project.visual.src} className="block focus-visible:outline-offset-[-3px]" aria-label={`Open full-size figure: ${project.visual.caption}`}>
              <Image src={project.visual.src} alt={project.visual.alt} width={project.visual.width} height={project.visual.height}
                sizes="(max-width: 768px) 95vw, 768px" className="h-auto w-full" />
            </a>
            <figcaption className="px-3 py-2 text-xs text-muted">{project.visual.caption}</figcaption>
          </figure>
        ) : project.image && (
          <figure className="overflow-hidden rounded-xl border border-border bg-graphite">
            <div className="relative aspect-[16/9]">
              <Image src={project.image} alt={project.imageAlt ?? ""} fill sizes="(max-width: 1024px) 100vw, 960px" className="object-cover" />
            </div>
            <figcaption className="px-3 py-2 text-xs text-muted">Conceptual illustration</figcaption>
          </figure>
        )}
        {project.architectureNodes?.length ? (
          <ArchitectureDiagram nodes={project.architectureNodes} title={project.implementationStatus === "concept" ? "Proposed architecture" : undefined} />
        ) : null}
        {compiled && (
          <div className="case-study-mdx max-w-3xl">
            <compiled.Content components={mdxComponents} />
          </div>
        )}
        {project.slug === "dfu-xai" && (
          <section id="research" className="scroll-mt-32 space-y-6 border-t border-border pt-8 lg:scroll-mt-20" aria-labelledby="project-research-title">
            <h2 id="project-research-title" className="text-2xl font-semibold text-ivory sm:text-3xl">DFU-XAI Research Lab</h2>
            <ResearchLabView />
          </section>
        )}
      </div>
    </article>
  );
}
