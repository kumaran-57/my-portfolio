import type { NavItem } from "@/types/portfolio";

export const HOME_SECTION_IDS = {
  home: "home",
  about: "home-about",
  skills: "skills",
  projects: "home-projects",
  journey: "home-journey",
  contact: "home-contact",
} as const;

export type HomeSectionId = (typeof HOME_SECTION_IDS)[keyof typeof HOME_SECTION_IDS];

export const PRIMARY_NAV_ITEMS = [
  {
    label: "Home",
    href: "/",
    sectionId: HOME_SECTION_IDS.home,
    index: "01",
    description: "Portal overview and featured capabilities",
  },
  {
    label: "About",
    href: "/about",
    sectionId: HOME_SECTION_IDS.about,
    index: "02",
    description: "Identity, philosophy, and engineering approach",
  },
  {
    label: "Expertise",
    href: "/expertise",
    sectionId: HOME_SECTION_IDS.skills,
    index: "03",
    description: "AI/ML, computer vision, and full-stack capabilities",
  },
  {
    label: "Projects",
    href: "/projects",
    sectionId: HOME_SECTION_IDS.projects,
    index: "04",
    description: "Technical case studies and systems built",
  },
  {
    label: "Journey",
    href: "/journey",
    sectionId: HOME_SECTION_IDS.journey,
    index: "06",
    description: "Academic foundation and career progression",
  },
  {
    label: "Ping Me",
    href: "/contact",
    sectionId: HOME_SECTION_IDS.contact,
    index: "09",
    description: "Inquiries, collaborations, and direct dispatch",
  },
] satisfies (NavItem & { sectionId: HomeSectionId })[];
