import { publicPath } from "@/lib/site-path";
import Image from "next/image";
import { Code2 } from "lucide-react";

const iconGroups: Record<string, readonly string[]> = {
  python: ["Python", "Python / AI"],
  java: ["Java", "Java Application Development"],
  c: ["C"],
  database: ["SQL", "Database management"],
  javascript: ["JavaScript"],
  typescript: ["TypeScript"],
  html5: ["HTML", "HTML5"],
  css3: ["CSS", "CSS3"],
  react: ["React"],
  "next-js": ["Next.js"],
  "node-js": ["Node.js"],
  "tailwind-css": ["Tailwind CSS"],
  fastapi: ["FastAPI"],
  flask: ["Flask"],
  streamlit: ["Streamlit"],
  supabase: ["Supabase"],
  postgresql: ["PostgreSQL"],
  pydantic: ["Pydantic"],
  twilio: ["Twilio"],
  tensorflow: ["TensorFlow"],
  keras: ["Keras"],
  pytorch: ["PyTorch"],
  xgboost: ["XGBoost"],
  scikitlearn: ["Scikit-learn"],
  matplotlib: ["Matplotlib"],
  numpy: ["NumPy"],
  pandas: ["Pandas"],
  opencv: ["OpenCV"],
  androidstudio: ["Android Studio"],
  android: ["Android SDK", "Android APIs", "Android Development"],
  linux: ["Linux"],
  ssh: ["SSH"],
  putty: ["PuTTY"],
  amazonwebservices: ["AWS EC2", "AWS S3", "AWS IAM"],
  firebase: ["Firebase Realtime Database"],
  google: ["Google Speech-to-Text", "Google Text-to-Speech"],
  googlesheets: ["Google Sheets"],
  googleappsscript: ["Google Apps Script"],
  spotify: ["Spotify Integration"],
  espressif: ["ESP32", "ESP8266", "ESP32-CAM"],
  arduino: ["Arduino", "Arduino Mega"],
  roboflow: ["Roboflow"],
  blynk: ["Blynk"],
  cnn: ["CNN", "CNNs", "Deep learning", "Neural Networks", "Artificial Neural Networks", "Convolutional Neural Networks", "Deep Learning and Neural Networks", "Applied AI", "Machine learning", "Artificial Intelligence and Machine Learning"],
  resnet: ["ResNet"],
  "dc-gan": ["DC-GAN", "GANs", "Generative Adversarial Networks"],
  "vision-transformers": ["Vision Transformers", "Haar Cascade", "Face Detection", "Facial Detection"],
  segmentation: ["Segmentation", "Computer vision", "Image Processing", "Image Classification", "Image Segmentation", "Medical image analysis", "Medical image segmentation", "Medical Image Processing", "Computer Vision and Image Processing"],
  "explainable-ai": ["Explainable AI", "Model evaluation", "Experimental design", "Research methodology", "Research engineering", "Research and Experimental Development"],
  "rest-apis": ["REST APIs", "REST API Integration", "Web development", "Full-stack development", "Local Dashboard"],
  telemetry: ["Telemetry", "Sensor telemetry", "Data science", "Statistics", "Data science and analytics", "Data Visualization", "Data Preprocessing", "Feature Engineering", "Data structures", "Random Forest", "Image Augmentation"],
  "sensor-integration": ["Sensor Integration", "Sensors", "IoT Sensors", "MQ2 Sensor", "MQ2", "MQ Sensors", "Dust Sensors", "Metal Sensing", "Sunlight Direction Sensing", "RFID"],
  microcontrollers: ["Microcontrollers", "IoT", "Embedded Systems", "Embedded Electronics", "Embedded / Electrical Systems", "Hardware Integration", "Electronic Control", "Robotics", "Servo Motors", "Relays", "L298N Motor Drivers", "IoT Communication"],
  "speech-recognition": ["Speech Recognition", "Speech Processing"],
  "text-to-speech": ["Text-to-Speech"],
  "intent-routing": ["Intent Routing", "Remote Control", "Automated Control", "Automated Irrigation"],
  scheduling: ["Scheduling"],
  "os-integration": ["OS Integration", "Salsa20", "Salsa20 Encryption", "Cryptography", "Blockchain Concepts", "Hashing"],
  "threshold-alerts": ["Threshold Alerts", "Solar Energy", "Solar Panels", "Battery Storage", "Grid Power", "Power Management", "Water Purification", "Carbon Filters"],
};

const icons = new Map<string, string[]>(Object.entries(iconGroups).flatMap(([icon, names]) =>
  names.map((name): [string, string[]] => [name.toLowerCase(), [icon]]),
));

icons.set("tensorflow / keras", ["tensorflow", "keras"]);
icons.set("cnn & transformers", ["cnn", "vision-transformers"]);
icons.set("embedded c / python", ["c", "python"]);
icons.set("python and java", ["python", "java"]);
icons.set("c and java", ["c", "java"]);
icons.set("html and css", ["html5", "css3"]);

export function SkillIcon({ name, size = 24 }: { name: string; size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1" aria-hidden="true">
      {icons.get(name.toLowerCase())?.map((icon) => (
        <Image key={icon} src={publicPath(`/images/skills/${icon}.png`)} alt="" width={size} height={size} unoptimized
          className="rounded-md bg-[#eef3fa] object-contain p-0.5" />
      )) ?? <Code2 width={size} height={size} className="text-gold" />}
    </span>
  );
}

export function SkillBadges({ skills, label = "Skills", className = "" }: {
  skills: readonly string[];
  label?: string;
  className?: string;
}) {
  return (
    <ul aria-label={label} className={`flex flex-wrap gap-1.5 ${className}`}>
      {skills.map((name) => (
        <li key={name} className="skill-badge inline-flex max-w-full items-center gap-1.5 rounded-md border border-border bg-obsidian px-2 py-1 text-[0.8rem] leading-snug text-muted">
          <SkillIcon name={name} />
          {name}
        </li>
      ))}
    </ul>
  );
}
