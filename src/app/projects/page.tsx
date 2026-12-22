import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { ProjectsExplorer } from "@/components/projects/ProjectsExplorer";
import { ADDITIONAL_PROJECTS, FEATURED_PROJECTS } from "@/data/projects";
import { SITE_CONFIG, canonicalAlternates } from "@/data/site";

export const metadata: Metadata = {
  title: "Projects",
  description: `Medical imaging, web development, and embedded systems projects by ${SITE_CONFIG.ownerName}.`,
  alternates: canonicalAlternates("/projects"),
};

export default function ProjectsPage() {
  return (
    <PageShell title="Projects" subtitle="Projects from my diploma, B.Tech, and M.E. research, alongside independent engineering and software work.">
      <ProjectsExplorer featured={FEATURED_PROJECTS} additional={ADDITIONAL_PROJECTS} />
    </PageShell>
  );
}
