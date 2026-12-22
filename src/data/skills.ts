interface PortfolioSkill {
  name: string;
  description: string;
  href: string;
  projects: readonly string[];
}

function projectSkill(name: string, description: string, firstProject: string, ...otherProjects: string[]): PortfolioSkill {
  return { name, description, href: `/projects/${firstProject}`, projects: [firstProject, ...otherProjects] };
}

function siteSkill(name: string, description: string): PortfolioSkill {
  return { name, description, href: "/expertise#portfolio-stack", projects: [] };
}

export const PORTFOLIO_SKILLS = [
  {
    id: "web",
    title: "Web Development",
    items: [
      siteSkill("JavaScript", "Terminal commands and browser interactions"),
      siteSkill("TypeScript", "Typed application data and UI components"),
      siteSkill("React", "Reusable user interface components"),
      projectSkill("Next.js", "Portfolio framework and proposed DocToYou interface", "doctoyou"),
      siteSkill("Tailwind CSS", "Responsive layouts for this site"),
      siteSkill("Node.js", "Runtime for this site's Next.js server"),
      projectSkill("FastAPI", "API for the DFU-XAI research prototype", "dfu-xai", "doctoyou"),
      projectSkill("REST APIs", "Requests between the research interface and backend", "dfu-xai"),
      projectSkill("Supabase", "Proposed authentication and storage for DocToYou", "doctoyou"),
      projectSkill("PostgreSQL", "Proposed relational storage for appointments", "doctoyou"),
      projectSkill("Pydantic", "Validation for incoming research API data", "dfu-xai"),
    ],
  },
  {
    id: "vision",
    title: "AI & Computer Vision",
    items: [
      projectSkill("Python", "Image preprocessing and model training", "dfu-xai", "lung-disease-prediction", "multiple-sclerosis-prediction"),
      projectSkill("TensorFlow", "Neural network and medical imaging experiments", "multiple-sclerosis-prediction", "lung-disease-prediction"),
      projectSkill("Segmentation", "Pixel-level wound masks", "dfu-xai"),
      projectSkill("Explainable AI", "Saliency maps for model predictions", "dfu-xai"),
      projectSkill("CNN", "Image features for medical classification", "multiple-sclerosis-prediction", "lung-disease-prediction", "dfu-xai"),
      projectSkill("ResNet", "Residual networks for MRI classification", "multiple-sclerosis-prediction"),
      projectSkill("Vision Transformers", "Attention-based features in DFU-XAI research", "dfu-xai"),
      projectSkill("DC-GAN", "Synthetic chest images for class balancing", "lung-disease-prediction"),
    ],
  },
  {
    id: "systems",
    title: "Automation & IoT",
    items: [
      projectSkill("Sensor Integration", "Dust and gas sensor readings", "iot-dust-monitoring", "gas-leakage-monitoring"),
      projectSkill("Microcontrollers", "On-device monitoring for gas leaks", "gas-leakage-monitoring"),
      projectSkill("Speech Recognition", "Turning Android voice commands into text", "ai-voice-assistant"),
      projectSkill("Text-to-Speech", "Spoken responses for a voice assistant", "ai-voice-assistant"),
      projectSkill("Intent Routing", "Matching voice commands to actions", "ai-voice-assistant"),
      projectSkill("Scheduling", "Android scheduling and puzzle-based alarm dismissal", "smart-alarm"),
      projectSkill("OS Integration", "Android smartphone actions and voice-command integration", "ai-voice-assistant"),
      projectSkill("Telemetry", "Reporting particulate sensor measurements", "iot-dust-monitoring"),
      projectSkill("Threshold Alerts", "Warnings when gas or dust readings rise", "gas-leakage-monitoring", "iot-dust-monitoring"),
    ],
  },
];

export function getProjectSkillNames(slug: string, existingStack: readonly string[]): string[] {
  const names = new Map(existingStack.map((name) => [name.toLowerCase(), name]));
  for (const { items } of PORTFOLIO_SKILLS) {
    for (const { name, projects } of items) {
      if (projects.includes(slug)) names.set(name.toLowerCase(), name);
    }
  }
  return [...names.values()];
}

export const SKILL_GROUPS = [
  {
    id: "ai-ml-dl",
    title: "Artificial Intelligence & Deep Learning",
    description:
      "Designing convolutional, generative, and transformer architectures tailored to high-stakes visual classification and medical diagnostics.",
    items: [
      {
        name: "Computer Vision & Segmentation",
        context: "Wound localization, pixel-level masking, medical ROI extraction",
      },
      {
        name: "CNN, ResNet & Vision Transformers",
        context: "Feature hierarchies and hybrid local-global attention research",
      },
      {
        name: "Generative Modeling (DC-GAN)",
        context: "Synthetic data augmentation under class-imbalance constraints",
      },
      {
        name: "Explainable AI (XAI)",
        context: "Spatial attribution & saliency verification for clinical interpretability",
      },
      {
        name: "TensorFlow & Python ML Stack",
        context: "Model training pipelines, preprocessing & structured evaluation",
      },
    ],
  },
  {
    id: "software-fullstack",
    title: "Software & Full-Stack Engineering",
    description:
      "Building typed, maintainable web interfaces and backend APIs that translate ML models and product workflows into usable systems.",
    items: [
      {
        name: "Next.js (App Router) & React",
        context: "Server/client architectures, dynamic routing & SEO-first delivery",
      },
      {
        name: "TypeScript & Tailwind CSS",
        context: "Strict domain typing, modular UI systems & responsive layouts",
      },
      {
        name: "FastAPI & REST Services",
        context: "Python API endpoints, schema validation & ML inference serving",
      },
      {
        name: "Supabase & Auth Workflows",
        context: "Relational persistence, role-based access & booking pipelines",
      },
      {
        name: "Interactive Web Graphics",
        context: "Three.js, React Three Fiber, Framer Motion & GSAP with fallbacks",
      },
    ],
  },
  {
    id: "systems-research",
    title: "Research Methodology & Systems Integration",
    description:
      "Disciplined experimentation, hardware-software integration, and transparent separation of verified benchmarks from ongoing hypotheses.",
    items: [
      {
        name: "Experimental Design & Ablations",
        context: "Controlled baselines, dataset hygiene & transparent reporting",
      },
      {
        name: "Medical Image Preprocessing",
        context: "Standardization, normalization & leak-free validation splitting",
      },
      {
        name: "IoT & Embedded Prototyping",
        context: "Particulate & gas sensor telemetry, safety triggers & automation",
      },
      {
        name: "Production Hygiene & Security",
        context: "Input validation, rate limiting, accessibility & static fallbacks",
      },
    ],
  },
];

export const TECHNICAL_SKILL_GROUPS = [
  {
    title: "Programming Languages",
    skills: ["Python", "Java", "SQL", "JavaScript", "TypeScript", "HTML", "CSS"],
  },
  {
    title: "Artificial Intelligence and Machine Learning",
    skills: ["Machine Learning", "Deep Learning", "Artificial Neural Networks", "Convolutional Neural Networks", "ResNet", "Generative Adversarial Networks", "DC-GAN", "XGBoost", "Random Forest", "Computer Vision", "Image Classification", "Image Segmentation", "Explainable AI"],
  },
  {
    title: "Machine Learning Libraries",
    skills: ["TensorFlow", "Keras", "PyTorch", "Scikit-learn"],
  },
  {
    title: "Data Science and Analysis",
    skills: ["NumPy", "Pandas", "Matplotlib", "Data Preprocessing", "Feature Engineering", "Image Augmentation", "Data Visualization"],
  },
  {
    title: "Computer Vision",
    skills: ["OpenCV", "Haar Cascade", "Image Processing", "Facial Detection", "Medical Image Analysis", "Image Segmentation", "Vision Transformers"],
  },
  {
    title: "Backend Development",
    skills: ["FastAPI", "Flask", "REST APIs", "Streamlit", "Node.js", "Pydantic", "Supabase", "PostgreSQL"],
  },
  {
    title: "Frontend Development",
    skills: ["React", "Next.js", "Tailwind CSS"],
  },
  {
    title: "Cloud and Infrastructure",
    skills: ["AWS EC2", "AWS S3", "AWS IAM", "Firebase Realtime Database", "Linux", "SSH"],
  },
  {
    title: "Embedded Systems and IoT",
    skills: ["ESP32", "ESP8266", "Arduino", "Arduino Mega", "MQ Sensors", "Dust Sensors", "RFID", "Servo Motors", "Relays", "L298N Motor Drivers", "IoT Communication", "Sensor Integration", "Microcontrollers", "Telemetry", "Threshold Alerts"],
  },
  {
    title: "Automation and Android Development",
    skills: ["Android Development", "Android Studio", "Speech Recognition", "Text-to-Speech", "Intent Routing", "Scheduling", "OS Integration"],
  },
  {
    title: "Other Technical Areas",
    skills: ["Java Application Development", "REST API Integration", "Blockchain Concepts", "Salsa20 Encryption", "Google Apps Script", "Roboflow"],
  },
];

export const TECHNICAL_SKILL_DESCRIPTIONS: Record<string, string> = {
  Java: "Android and object-oriented applications",
  SQL: "Relational data and database queries",
  HTML: "Semantic web page structure",
  CSS: "Responsive styling and layout",
  "Machine Learning": "Pattern recognition and predictive models",
  "Deep Learning": "Training multi-layer neural networks",
  "Artificial Neural Networks": "Learned representations and predictions",
  "Generative Adversarial Networks": "Generative modeling and synthetic data",
  XGBoost: "Gradient-boosted decision trees",
  "Random Forest": "Tree ensembles for classification and prediction",
  "Computer Vision": "Learning visual features from images",
  "Image Classification": "Assigning categories to visual inputs",
  Keras: "Neural network model development",
  PyTorch: "Deep learning and model experimentation",
  "Scikit-learn": "Classical ML models and evaluation",
  NumPy: "Numerical arrays and scientific computing",
  Pandas: "Structured data manipulation",
  Matplotlib: "Data plots and visual analysis",
  "Data Preprocessing": "Cleaning and preparing datasets",
  "Feature Engineering": "Extracting useful model inputs",
  "Image Augmentation": "Creating varied training examples",
  "Data Visualization": "Communicating patterns and results",
  OpenCV: "Image processing and computer vision",
  "Haar Cascade": "Classical object and face detection",
  "Image Processing": "Transforming and enhancing visual data",
  "Facial Detection": "Locating faces in image frames",
  "Medical Image Analysis": "Image-based healthcare research",
  Flask: "Lightweight Python web applications and APIs",
  Streamlit: "Interactive data and ML applications",
  "AWS EC2": "Virtual servers and cloud deployment",
  "AWS S3": "Cloud object storage",
  "AWS IAM": "Identity and access permissions",
  "Firebase Realtime Database": "Synchronized application data",
  Linux: "Linux environments and server administration",
  SSH: "Remote server access",
  ESP32: "Connected embedded devices",
  ESP8266: "Wi-Fi enabled microcontroller projects",
  Arduino: "Hardware prototyping and sensor integration",
  "Arduino Mega": "Multi-device embedded control",
  "MQ Sensors": "Gas detection and monitoring",
  "Dust Sensors": "Particulate concentration monitoring",
  RFID: "Contactless identification",
  "Servo Motors": "Position and motion control",
  Relays: "Electrical switching and automation",
  "L298N Motor Drivers": "DC motor direction and control",
  "IoT Communication": "Data exchange between connected devices",
  "Android Development": "Mobile applications and device workflows",
  "Android Studio": "Android application development tools",
  "Java Application Development": "Application logic and software systems",
  "REST API Integration": "Connecting services and interfaces",
  "Blockchain Concepts": "Distributed ledgers and trust models",
  "Salsa20 Encryption": "Stream cipher based encryption",
  "Google Apps Script": "Automation of Google Workspace tools",
  Roboflow: "Computer vision dataset workflows",
};
