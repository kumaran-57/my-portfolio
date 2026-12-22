import { publicPath } from "@/lib/site-path";
import type { ProjectMeta, ProjectVisual } from "@/types/portfolio";
import { DOCUMENT_PROJECTS } from "./document-projects";

export const DFU_STUDY_WORKFLOW: ProjectVisual = {
  src: publicPath("/images/dfu-xai-study-workflow.png"),
  alt: "The DFU-XAI segmentation study and early clinician review workflow shown side by side",
  width: 2342,
  height: 1432,
  caption: "DFU-XAI study design and early prototype workflow",
};

export const PROJECTS: ProjectMeta[] = [
  {
    slug: "dfu-xai",
    title: "DFU-XAI",
    subtitle: "Diabetic Foot Ulcer Detection, Segmentation & Explainable AI",
    summary:
      "Clinical computer-vision research combining CNN and Transformer representations with post-hoc explainability for diabetic foot ulcer localization, segmentation, and longitudinal wound monitoring.",
    category: "ai-ml-research",
    track: "me-research",
    featuredPriority: 1,
    implementationStatus: "in-progress",
    image: publicPath("/images/project-dfu-xai.jpg"),
    imageAlt:
      "Conceptual DFU-XAI visualization pairing spatial attribution heatmap with binary ulcer segmentation mask",
    visual: DFU_STUDY_WORKFLOW,
    stack: [
      "Deep Learning",
      "Computer Vision",
      "TensorFlow",
      "PyTorch",
      "CNN & Transformers",
      "Explainable AI",
      "Python",
    ],
    githubUrl: "https://github.com/kumaran-57/dfu-cdss",
    architectureNodes: [
      {
        id: "ingest",
        label: "Input & Preprocessing",
        detail: "Standardized DFU RGB acquisition & color/scale normalization",
        tone: "neutral",
      },
      {
        id: "backbone",
        label: "CNN / Transformer Model",
        detail: "Local texture extraction paired with global boundary context",
        tone: "blue",
      },
      {
        id: "heads",
        label: "Segmentation & Detection",
        detail: "Bounding-region localization & pixel-level ulcer boundary mask",
        tone: "gold",
      },
      {
        id: "xai",
        label: "XAI (Explainability)",
        detail: "Spatial attribution overlays & planned multi-visit progression tracking",
        tone: "crimson",
      },
    ],
  },
  {
    slug: "lung-disease-prediction",
    title: "GAN-Based Pneumonia Detection",
    subtitle: "Synthetic training images for chest X-ray classification",
    summary:
      "Investigates whether a DC-GAN can generate additional training images for underrepresented classes in pneumonia classification.",
    category: "medical-cv",
    track: "me-research",
    featuredPriority: 2,
    image: publicPath("/images/project-lung-gan.jpg"),
    imageAlt:
      "Conceptual dark thoracic radiograph neural network visualization",
    stack: [
      "Python",
      "TensorFlow / Keras",
      "DC-GAN",
      "Deep Learning",
      "Medical Image Processing",
      "CNN",
    ],
    architectureNodes: [
      {
        id: "raw",
        label: "Thoracic Radiograph Corpus",
        detail: "Contrast normalization, resizing, and train/val split isolation",
        tone: "neutral",
      },
      {
        id: "dcgan",
        label: "DC-GAN Generator & Discriminator",
        detail: "Synthetic minority-class radiograph augmentation in training fold only",
        tone: "crimson",
      },
      {
        id: "clf",
        label: "CNN Classifier",
        detail: "Classify chest X-rays for the pneumonia research comparison",
        tone: "blue",
      },
      {
        id: "eval",
        label: "Evaluation & Verification Gate",
        detail: "Confusion matrix & ROC analysis on held-out real scans",
        tone: "gold",
      },
    ],
  },
  {
    slug: "multiple-sclerosis-prediction",
    title: "Multiple Sclerosis Detection",
    subtitle: "ResNet-Based Deep Feature Classification for Neuroimaging",
    summary:
      "Medical image processing pipeline applying residual convolutional architectures (ResNet) and structured MRI preprocessing to support Multiple Sclerosis detection.",
    category: "medical-cv",
    track: "btech",
    featuredPriority: 3,
    image: publicPath("/images/project-ms-resnet.jpg"),
    imageAlt:
      "Conceptual brain MRI axial slice highlighting neural pathways",
    stack: ["Python", "TensorFlow / Keras", "CNN", "ResNet", "Flask", "Medical Image Processing"],
    architectureNodes: [
      {
        id: "mri",
        label: "Neuroimaging MRI Slices",
        detail: "Intensity standardization, slice selection & artifact filtering",
        tone: "neutral",
      },
      {
        id: "resnet",
        label: "ResNet Residual Backbone",
        detail: "Skip-connected deep representation blocks preventing gradient degradation",
        tone: "blue",
      },
      {
        id: "head",
        label: "Diagnostic Classification Head",
        detail: "Global average pooling & calibrated probability output",
        tone: "gold",
      },
    ],
  },
  {
    slug: "doctoyou",
    title: "DocToYou",
    subtitle: "Doctor Home-Visit Booking Platform",
    summary:
      "A proposed healthcare platform for finding doctors, requesting home visits, and managing appointments.",
    category: "full-stack",
    track: "software",
    featuredPriority: 10,
    implementationStatus: "concept",
    image: publicPath("/images/project-doctoyou.jpg"),
    imageAlt:
      "Conceptual dark obsidian healthcare telemetry interface with ECG waveform",
    stack: ["Next.js", "FastAPI", "Supabase", "PostgreSQL", "Twilio"],
    architectureNodes: [
      {
        id: "web",
        label: "Next.js Client Portal",
        detail: "Patient discovery, slot selection & authenticated dashboard UI",
        tone: "gold",
      },
      {
        id: "api",
        label: "FastAPI Service Layer",
        detail: "Scheduling validation, business rules & typed REST endpoints",
        tone: "blue",
      },
      {
        id: "supa",
        label: "Supabase Auth & Postgres",
        detail: "Patient and clinician profiles, authentication, and appointment records",
        tone: "crimson",
      },
      {
        id: "sms",
        label: "Twilio",
        detail: "Proposed SMS or phone authentication integration",
        tone: "neutral",
      },
    ],
  },
  {
    slug: "iot-dust-monitoring",
    title: "IoT Dust Monitoring System",
    subtitle: "Embedded Particulate Telemetry & Environmental Alerting",
    summary:
      "Hardware-software IoT system designed to sample airborne particulate density in real time and surface threshold alerts.",
    category: "iot-systems",
    track: "independent",
    implementationStatus: "implemented",
    image: publicPath("/images/project-iot.jpg"),
    imageAlt: "Conceptual obsidian IoT particulate sensor hardware board",
    stack: ["IoT Sensors", "Embedded C / Python", "Telemetry", "Hardware Integration"],
    role: "Embedded & Systems Builder",
    timeline: "Completed Hardware Prototype",
  },
  {
    slug: "gas-leakage-monitoring",
    title: "Gas Leakage Detection System",
    subtitle: "MQ2 sensor readings and Blynk monitoring",
    summary:
      "An IoT project that uses an MQ2 sensor to monitor changes in gas readings and surfaces threshold alerts in Blynk.",
    category: "iot-systems",
    track: "independent",
    featuredPriority: 9,
    image: publicPath("/images/project-iot.jpg"),
    imageAlt: "Conceptual IoT environmental safety monitoring module",
    stack: ["ESP32", "MQ2 Sensor", "Blynk", "IoT"],
  },
  {
    slug: "ai-voice-assistant",
    title: "AI Voice Assistant",
    subtitle: "Android voice commands and spoken responses",
    summary:
      "An Android voice assistant that interprets spoken commands and responds aloud while handling smartphone actions.",
    category: "android",
    track: "diploma",
    featuredPriority: 7,
    image: publicPath("/images/project-ai-voice-assistant.webp"),
    imageAlt: "Concept illustration of an Android voice assistant with a microphone waveform",
    stack: ["Java", "Android Studio", "Google Speech-to-Text", "Google Text-to-Speech", "Android APIs"],
  },
  {
    slug: "smart-alarm",
    title: "Smart Alarm Application",
    subtitle: "Android alarm with puzzle-based dismissal",
    summary:
      "An Android alarm that asks users to solve randomly generated math problems or puzzles before dismissing it.",
    category: "android",
    track: "diploma",
    image: publicPath("/images/project-smart-alarm.webp"),
    imageAlt: "Concept illustration of a smartphone alarm and arithmetic puzzle challenge",
    stack: ["Java", "Android Studio", "Android SDK"],
  },
  ...DOCUMENT_PROJECTS,
];

export const FEATURED_PROJECTS = PROJECTS.filter(({ featuredPriority }) => featuredPriority !== undefined)
  .sort((a, b) => (a.featuredPriority ?? 0) - (b.featuredPriority ?? 0));
export const ADDITIONAL_PROJECTS = PROJECTS.filter(({ featuredPriority }) => featuredPriority === undefined);

export function getProjectBySlug(slug: string): ProjectMeta | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
