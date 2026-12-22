export type ImplementationStatus =
  | "implemented"
  | "in-progress"
  | "research-proposal"
  | "concept";

export type ProjectCategory =
  | "ai-ml-research"
  | "medical-cv"
  | "machine-learning"
  | "computer-vision"
  | "android"
  | "security"
  | "energy"
  | "full-stack"
  | "iot-systems"
  | "automation";

export type ProjectTrack = "diploma" | "btech" | "independent" | "me-research" | "software";

export interface ArchitectureNode {
  id: string;
  label: string;
  detail: string;
  tone?: "gold" | "blue" | "crimson" | "neutral";
}

export interface ProjectVisual {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
}

export interface ProjectMeta {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  category: ProjectCategory;
  track: ProjectTrack;
  featuredPriority?: number;
  implementationStatus?: ImplementationStatus;
  image?: string;
  imageAlt?: string;
  visual?: ProjectVisual;
  stack: string[];
  role?: string;
  timeline?: string;
  githubUrl?: string | null;
  demoUrl?: string | null;
  architectureNodes?: ArchitectureNode[];
}

export interface JourneyItem {
  id: string;
  title: string;
  subtitle: string;
  context: string;
  summary: string;
  story: string[];
  skills: string[];
  projects?: string[];
  current?: boolean;
  visual?: ProjectVisual;
}

export interface NavItem {
  label: string;
  href: string;
  index: string;
  description: string;
}
