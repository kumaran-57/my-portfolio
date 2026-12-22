import type { MetadataRoute } from "next";
import { PRIMARY_NAV_ITEMS } from "@/data/navigation";
import { PROJECTS } from "@/data/projects";
import { SITE_CONFIG } from "@/data/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.siteUrl;
  if (!baseUrl) return [];

  const staticRoutes: MetadataRoute.Sitemap = PRIMARY_NAV_ITEMS.map((item) => ({
    url: `${baseUrl}${item.href === "/" ? "" : item.href}`,
    changeFrequency: item.href === "/" ? "weekly" : "monthly",
    priority: item.href === "/" ? 1 : 0.8,
  }));

  const projectRoutes: MetadataRoute.Sitemap = PROJECTS.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    changeFrequency: "monthly",
    priority: project.featuredPriority ? 0.9 : 0.6,
  }));

  return [...staticRoutes, ...projectRoutes];
}
