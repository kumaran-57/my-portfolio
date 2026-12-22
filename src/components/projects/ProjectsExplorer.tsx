"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { ProjectCategory, ProjectMeta, ProjectTrack } from "@/types/portfolio";
import { PROJECT_CATEGORIES, PROJECT_TRACKS } from "@/data/project-categories";
import { ProjectCard } from "./ProjectCard";

const FILTER_OPTIONS: { id: "all" | ProjectCategory; label: string }[] = [
  { id: "all", label: "All" },
  ...(Object.keys(PROJECT_CATEGORIES) as ProjectCategory[]).map((id) => ({ id, label: PROJECT_CATEGORIES[id] })),
];
const tracks = Object.keys(PROJECT_TRACKS) as ProjectTrack[];

export function ProjectsExplorer({
  featured,
  additional,
}: {
  featured: ProjectMeta[];
  additional: ProjectMeta[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<"all" | ProjectCategory>("all");
  const [selectedTrack, setSelectedTrack] = useState<"all" | ProjectTrack>("all");
  const [query, setQuery] = useState("");

  const allProjects = useMemo(() => [...featured, ...additional], [featured, additional]);
  const isFiltered = selectedCategory !== "all" || selectedTrack !== "all" || query.trim().length > 0;

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProjects.filter((project) => {
      const matchesCategory =
        selectedCategory === "all" || project.category === selectedCategory;
      const matchesTrack = selectedTrack === "all" || project.track === selectedTrack;
      if (!matchesCategory || !matchesTrack) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.subtitle.toLowerCase().includes(q) ||
        project.summary.toLowerCase().includes(q) ||
        PROJECT_TRACKS[project.track].toLowerCase().includes(q) ||
        PROJECT_CATEGORIES[project.category].toLowerCase().includes(q) ||
        project.stack.some((item) => item.toLowerCase().includes(q))
      );
    });
  }, [allProjects, selectedCategory, selectedTrack, query]);

  return (
    <div className="space-y-10">
      <div className="space-y-4 rounded-xl border border-border bg-graphite/90 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects"
              aria-label="Search projects"
              className="min-h-10 w-full rounded-md border border-border bg-obsidian py-2 pl-9 pr-8 text-sm text-ivory placeholder:text-muted focus:border-gold"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search filter"
                className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-content-center text-muted hover:text-ivory">
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <select
            aria-label="Filter projects by collection"
            value={selectedTrack}
            onChange={(e) => setSelectedTrack(e.target.value as "all" | ProjectTrack)}
            className="min-h-10 rounded-md border border-border bg-obsidian px-3 text-sm text-ivory"
          >
            <option value="all">All collections</option>
            {tracks.map((track) => <option key={track} value={track}>{PROJECT_TRACKS[track]}</option>)}
          </select>
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter projects by domain"
        >
          {FILTER_OPTIONS.filter((opt) => opt.id === "all" || allProjects.some((project) => project.category === opt.id)).map((opt) => {
            const active = selectedCategory === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedCategory(opt.id)}
                aria-pressed={active}
                className={`px-3.5 py-1.5 font-mono-label rounded-md text-xs transition-colors ${
                  active
                    ? "border border-gold bg-gold font-semibold text-obsidian"
                    : "border border-border bg-obsidian text-muted hover:border-gold/50 hover:text-ivory"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

      </div>

      {isFiltered ? (
        <section aria-label="Filtered projects" className="space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-heading text-xl font-semibold text-ivory" aria-live="polite">
              Matching projects ({filteredProjects.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedTrack("all");
                setQuery("");
              }}
              className="font-mono-label text-xs uppercase tracking-wider text-gold hover:text-ivory"
            >
              Reset Filters
            </button>
          </div>

          {filteredProjects.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          ) : (
            <div className="border border-border bg-graphite p-8 text-center">
              <p className="text-sm text-muted">
                No matching projects.
              </p>
            </div>
          )}
        </section>
      ) : (
        <>
          <section aria-label="Featured projects" className="space-y-6">
            <h2 className="text-xl font-semibold">Selected projects</h2>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {featured.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          </section>

          <section aria-labelledby="project-archive" className="space-y-7">
            <h2 id="project-archive" className="text-xl font-semibold">Project archive</h2>
            {tracks.map((track) => {
              const projects = additional.filter((project) => project.track === track);
              return projects.length > 0 && (
                <section key={track} aria-label={PROJECT_TRACKS[track]} className="space-y-3">
                  <h3 className="text-lg font-semibold text-ivory">{PROJECT_TRACKS[track]}</h3>
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {projects.map((project) => <ProjectCard key={project.slug} project={project} />)}
                  </div>
                </section>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}
