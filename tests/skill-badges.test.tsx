import { existsSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import ExpertisePage from "@/app/expertise/page";
import { JourneyTimeline } from "@/components/journey/JourneyTimeline";
import { SkillBadges } from "@/components/skills/SkillBadges";
import { PROJECTS } from "@/data/projects";
import { ACADEMIC_FOCUS, EDUCATION, INTERNSHIPS, JOURNEY_ITEMS } from "@/data/journey";
import { TECHNICAL_SKILL_GROUPS, getProjectSkillNames } from "@/data/skills";

it("renders larger local PNG icons alongside every project, journey and catalogue skill", () => {
  const skills = [...new Set([
    ...PROJECTS.flatMap((project) => getProjectSkillNames(project.slug, project.stack)),
    ...JOURNEY_ITEMS.flatMap((item) => item.skills),
    ...EDUCATION.flatMap((item) => item.focus),
    ...INTERNSHIPS.flatMap((item) => item.tools),
    ...ACADEMIC_FOCUS,
    ...TECHNICAL_SKILL_GROUPS.flatMap(({ skills }) => skills),
  ])];
  render(<SkillBadges skills={skills} />);
  for (const name of skills) {
    const badge = screen.getByText(name, { exact: true }).closest("li")!;
    const images = within(badge).getAllByRole("presentation", { hidden: true });
    expect(images.length, name).toBeGreaterThan(0);
    for (const image of images) {
      const src = image.getAttribute("src")!;
      expect(src).toMatch(/^\/images\/skills\/.+\.png$/);
      expect(existsSync(join(process.cwd(), "public", src)), src).toBe(true);
      expect(image).toHaveAttribute("width", "24");
    }
  }
});

it("renders the dedicated Skills catalogue statically with all expertise expanded", () => {
  const { container } = render(<ExpertisePage />);
  expect(container.querySelector(".skills-marquee")).not.toBeInTheDocument();
  expect(container.querySelector("details")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Engineering Expertise" })).toBeInTheDocument();
  expect(screen.getByText("Scikit-learn")).toBeInTheDocument();
  expect(container.querySelector('img[src="/images/skills/scikitlearn.png"]')).toHaveAttribute("width", "44");
  for (const card of container.querySelectorAll('[aria-label="Skills catalogue"] li')) {
    expect(card.querySelector("p"), card.textContent ?? "Skill card").toBeInTheDocument();
  }
});

it("expands a chapter directly within the homepage journey timeline", () => {
  render(<JourneyTimeline items={JOURNEY_ITEMS} preview />);
  const chapter = document.getElementById("home-chapter-exploration")!;
  const entry = chapter.querySelector("details")!;
  expect(entry).not.toHaveAttribute("open");
  fireEvent.click(entry.querySelector("summary")!);
  expect(entry).toHaveAttribute("open");
  expect(within(entry).getByRole("link", { name: "Read the full chapter" })).toHaveAttribute("href", "/journey#chapter-exploration");
});
