# Content Requirements & Pending Verification Registry

Per `content.md` and `implementation.md`, no achievements, metrics, dataset sizes, GitHub URLs, or completion claims may be fabricated. This document tracks all owner-supplied items needed to replace structured placeholders.

---

## 1. Identity, Resume & Domain

| Item | Target Location | Current State | Required Owner Action |
| :--- | :--- | :--- | :--- |
| **Resume PDF** | `public/resume/Muthukumaran_R_Resume.pdf` & `/resume` | Pending PDF upload | Place verified PDF in `public/resume/` and update filename constant if different |
| **Bio & Portrait Image** | `/about`, `public/images/` | Structured draft placeholder | Supply verified bio text and optional portrait photo |
| **Education & Career Timeline** | `/journey`, `src/data/journey.ts` | Structured placeholder milestones | Confirm institution names, degrees, graduation years, internships, and roles |
| **Personal Interests ("Beyond Code")** | `/interests`, `src/data/interests.ts` | General themes aligned to vision | Confirm specific personal interests, essays, or hobbies to highlight |
| **Custom Domain & Analytics** | `DEPLOYMENT.md`, `next.config.ts`, `src/app/layout.tsx` | Defaults to `NEXT_PUBLIC_SITE_URL` env var | Confirm final domain name and configure DNS records + analytics preference |

---

## 2. Project Verification & Missing Assets

Every project below displays an explicit status badge and marks unverified fields transparently until confirmed:

| Project | Implementation Status | Missing / Unverified Items |
| :--- | :--- | :--- |
| **DFU-XAI** | `research-proposal` / `in-progress` | Exact dataset split counts, backbone/fusion ablation metrics, Grad-CAM / attention overlay screenshots, paper venue/status, GitHub URL |
| **Lung Disease Prediction (DC-GAN)** | `implemented` (pending metric verification) | Dataset source & sample counts, DC-GAN hyperparameters, verified accuracy/FID/ROC metrics, output sample images, GitHub URL |
| **Multiple Sclerosis Prediction (CNN / ResNet)** | `implemented` (pending metric verification) | MRI dataset source, preprocessing pipeline specs, verified sensitivity/specificity/AUC metrics, screenshots, GitHub URL |
| **DocToYou** | `in-progress` / `implemented` (verify scope) | Live demo URL, verified GitHub repo URL, UI screenshots, exact Supabase schema / FastAPI endpoints implemented |
| **IoT Dust Monitoring System** | `implemented` (pending details) | Hardware BOM (sensor/MCU model), telemetry screenshots, GitHub URL |
| **Gas Leakage Monitoring System** | `implemented` (pending details) | Sensor specs, alert mechanism verification, GitHub URL |
| **AI Voice Assistant** | `implemented` (pending details) | Supported command modules, speech pipeline details, GitHub URL |
| **Smart Alarm** | `implemented` (pending details) | Platform/framework details, GitHub URL |
| **Smart Screen Lock** | `implemented` (pending details) | Trigger/biometric/CV logic details, GitHub URL |

---

## 3. External Services & 3D Assets

| Item | Target | Current State | Required Action |
| :--- | :--- | :--- | :--- |
| **Contact Form Email Delivery** | `src/app/api/contact/route.ts` | Resend delivery is implemented. The form retains the draft when delivery is unavailable. | Set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and a verified `CONTACT_FROM_EMAIL` in Vercel. |
| **Custom 3D GLB Portal Model** | `public/models/portal.glb` | Using original procedural Three.js monolith/portal geometry | Optional: provide a compressed `.glb` model (`< 2 MB`) to swap into `MonolithGeometry.tsx` |
| **Social / Profile URLs** | `src/data/site.ts` | Placeholder slots for GitHub, LinkedIn, Email, Google Scholar | Provide exact profile URLs |
