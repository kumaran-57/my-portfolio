import { describe, expect, it } from "vitest";
import {
  ADDITIONAL_PROJECTS,
  FEATURED_PROJECTS,
  PROJECTS,
  getProjectBySlug,
} from "@/data/projects";
import { compileProjectMdx, getProjectCaseStudySlugs } from "@/lib/mdx";

describe("Project registry and MDX case studies", () => {
  it("contains the 9 projects in the profile's featured order and the full archive", () => {
    expect(FEATURED_PROJECTS.map((p) => p.slug)).toEqual([
      "dfu-xai",
      "lung-disease-prediction",
      "multiple-sclerosis-prediction",
      "emotion-based-music-recommendation",
      "secure-file-sharing",
      "fire-detection-and-suppression",
      "ai-voice-assistant",
      "gas-leakage-monitoring",
      "doctoyou",
    ]);
    expect(ADDITIONAL_PROJECTS).toHaveLength(7);
    expect(PROJECTS).toHaveLength(16);
    expect(new Set(PROJECTS.map(({ slug }) => slug)).size).toBe(16);
  });

  it("excludes projects removed from the public portfolio", () => {
    for (const slug of [
      "face-detection-attendance",
      "iot-air-purifier",
      "mine-detector-iot-system",
      "rfid-attendance-management",
      "smart-irrigation-system",
      "smart-screen-lock",
      "smart-waste-management-bin",
      "solar-microgrid",
      "solar-panel-angle-tracking",
      "solar-water-purifier",
    ]) {
      expect(getProjectBySlug(slug)).toBeUndefined();
    }
  });

  it("has matching MDX case study files for every registered project slug", async () => {
    const mdxSlugs = await getProjectCaseStudySlugs();
    for (const project of PROJECTS) {
      expect(mdxSlugs).toContain(project.slug);
      expect(getProjectBySlug(project.slug)?.title).toBe(project.title);
    }
  });

  it("compiles every project MDX file without errors", async () => {
    for (const project of PROJECTS) {
      const compiled = await compileProjectMdx(project.slug);
      expect(compiled).not.toBeNull();
      expect(typeof compiled?.Content).toBe("function");
    }
  });

  it("rejects unsafe path traversal slugs in MDX loader", async () => {
    const result = await compileProjectMdx("../package");
    expect(result).toBeNull();
  });
});
