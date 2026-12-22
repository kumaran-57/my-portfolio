import type { JourneyItem } from "@/types/portfolio";
import { DFU_STUDY_WORKFLOW } from "./projects";

export const EDUCATION = [
  {
    title: "Master of Engineering (M.E.) – Computer Science",
    status: "Currently pursuing",
    period: "2025–2027 (expected)",
    summary: "I’m deepening my knowledge of computer science, machine learning, and research methods. Through DFU-XAI, I’m applying deep learning, computer vision, and explainable AI to medical image analysis.",
    focus: ["Deep learning", "Medical image analysis", "Research methodology", "Explainable AI"],
  },
  {
    title: "Bachelor of Technology (B.Tech) – Artificial Intelligence and Data Science",
    status: "Completed",
    period: "2022–2025",
    summary: "I built a foundation in programming, data structures, mathematics, statistics, machine learning, and data analytics. Academic projects gave me practical experience with experimentation and software development.",
    focus: ["Python and Java", "Statistics", "Data science", "Machine learning", "Computer vision"],
  },
  {
    title: "Diploma – Computer Engineering",
    status: "Completed",
    period: "2019–2022",
    summary: "I learned programming, data structures, databases, and web fundamentals. I began building Android applications and worked on academic projects in prediction, emotion detection, and file sharing.",
    focus: ["C and Java", "Data structures", "Database management", "HTML and CSS", "Android Studio"],
  },
] as const;

export const INTERNSHIPS = [
  {
    role: "Cloud Computing Intern",
    organization: "Cloud Bees Tech",
    location: "Pondicherry, India",
    summary: "Worked with AWS infrastructure and Linux server administration.",
    responsibilities: [
      "Configured and maintained Amazon EC2 instances and worked with Amazon S3 object storage.",
      "Managed AWS IAM permissions and access controls.",
      "Connected to Linux servers using SSH and PuTTY and configured server environments.",
    ],
    tools: ["AWS EC2", "AWS S3", "AWS IAM", "Linux", "SSH", "PuTTY"],
  },
  {
    role: "Web Development Intern",
    organization: "Syscorp Private Limited",
    location: "Pondicherry, India",
    summary: "Developed responsive pages and interactive frontend components.",
    responsibilities: [
      "Created responsive web pages with HTML and CSS.",
      "Implemented interactive frontend features with JavaScript.",
      "Developed reusable React interface components.",
    ],
    tools: ["HTML5", "CSS3", "JavaScript", "React"],
  },
] as const;

export const ACADEMIC_FOCUS = [
  "Artificial Intelligence and Machine Learning",
  "Deep Learning and Neural Networks",
  "Computer Vision and Image Processing",
  "Data Science and Analytics",
  "Research and Experimental Development",
];

export const JOURNEY_ITEMS: JourneyItem[] = [
  {
    id: "foundation",
    title: "The Foundation",
    subtitle: "Discovering Programming and Technology",
    context: "Diploma · Computer Engineering",
    summary: "Programming, problem-solving, and first Android apps.",
    story: [
      "I wanted to understand how software worked. During my Diploma in Computer Engineering, I learned programming and started experimenting with Java, Python, and Android development.",
      "Building my first apps taught me how to turn an idea into something I could run, test, and improve.",
    ],
    skills: ["Java", "Python", "Data structures", "Android Studio"],
    projects: ["ai-voice-assistant", "smart-alarm", "sound-genre-predictor"],
  },
  {
    id: "exploration",
    title: "The Exploration",
    subtitle: "Learning Through Building Projects",
    context: "Projects · Experimentation",
    summary: "Machine learning, IoT, computer vision, and software development.",
    story: [
      "I moved from application logic into hardware integration, web development, and machine learning. The projects ranged from Android voice commands and alarms to gas sensors and connected monitoring.",
      "Working with hardware taught me how to move from a sensor reading to a useful display or alert. Web projects taught me how to connect those workflows to an interface.",
    ],
    skills: ["IoT", "Sensor telemetry", "Python", "Computer vision", "Web development"],
    projects: ["gas-leakage-monitoring", "iot-dust-monitoring", "plant-leaf-disease-prediction"],
  },
  {
    id: "evolution",
    title: "The AI Evolution",
    subtitle: "Exploring Intelligent Systems",
    context: "B.Tech · AI & Data Science",
    summary: "XGBoost, CNNs, ResNet, GANs, and emotion recognition.",
    story: [
      "I explored how different models work and where they fail, from XGBoost classifiers to CNNs and ResNet. I applied those ideas to MRI classification and experimented with facial and speech emotion recognition.",
      "I wanted to understand the training procedure and limitations behind each result, which led me to generative models and deeper experiments with image processing.",
    ],
    skills: ["XGBoost", "CNNs", "ResNet", "GANs", "TensorFlow", "Keras", "OpenCV"],
    projects: ["multiple-sclerosis-prediction", "emotion-based-music-recommendation", "speech-emotion-detection"],
  },
  {
    id: "research",
    title: "The Research Chapter",
    subtitle: "From Building Models to Asking Questions",
    context: "M.E. Computer Science · DFU-XAI",
    summary: "Medical imaging, wound detection and segmentation, and explainable AI.",
    story: [
      "During my M.E. in Computer Science, I’ve focused on medical image analysis through DFU-XAI. I’m investigating how models locate and outline diabetic foot ulcers and how explanations can help us inspect the regions that influenced a prediction.",
      "Research has changed what I look for in an experiment. I want to understand where a model fails, how it behaves on images from a different source, and whether I can reproduce the result.",
    ],
    skills: ["Medical image segmentation", "PyTorch", "Vision Transformers", "Explainable AI", "Experimental design"],
    projects: ["dfu-xai", "lung-disease-prediction"],
    current: true,
    visual: DFU_STUDY_WORKFLOW,
  },
  {
    id: "road-ahead",
    title: "The Road Ahead",
    subtitle: "Engineering With Purpose",
    context: "Future · Innovation",
    summary: "AI engineering, applied research, and real-world intelligent systems.",
    story: [
      "I want to grow as an AI/ML engineer and researcher, work on problems that are worth solving, and build systems people can use and understand. That means taking ideas through implementation, testing, and iteration.",
      "The journey is still in progress. Every project gives me a chance to learn something new and put it into practice.",
    ],
    skills: ["Applied AI", "Model evaluation", "Research engineering", "Full-stack development"],
  },
];
