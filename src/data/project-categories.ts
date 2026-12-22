import type { ProjectCategory, ProjectTrack } from "@/types/portfolio";

export const PROJECT_CATEGORIES: Record<ProjectCategory, string> = {
  "ai-ml-research": "Research",
  "medical-cv": "Healthcare AI",
  "machine-learning": "Machine Learning",
  "computer-vision": "Computer Vision",
  android: "Android",
  "full-stack": "Web App",
  security: "Security",
  "iot-systems": "IoT & Hardware",
  automation: "Automation",
  energy: "Renewable Energy",
};

export const PROJECT_TRACKS: Record<ProjectTrack, string> = {
  diploma: "Diploma projects",
  btech: "B.Tech projects",
  independent: "Independent projects",
  "me-research": "M.E. research projects",
  software: "Software development",
};
