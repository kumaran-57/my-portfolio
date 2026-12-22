# BEYOND THE ALGORITHM
## Production-Grade Portfolio Implementation Specification

**Owner:** Muthukumaran R.  
**Professional Identity:** AI/ML Engineer & Researcher  
**Project Type:** Personal Developer Portfolio  
**Design Direction:** Cinematic Dark / Futuristic / Dark Fantasy  
**Deployment:** Vercel + Custom Domain  
**Architecture:** Next.js + TypeScript  
**Administration:** No admin dashboard

---

## 1. Project Vision

Build a premium, cinematic, interactive personal portfolio that communicates the owner's expertise in artificial intelligence, machine learning, deep learning, computer vision and software engineering.

The website must establish a recognizable visual identity inspired by cinematic game environments, Japanese aesthetics, futuristic science fiction, exploration and dark fantasy.

Creative influences:
- Prince of Persia: ancient architecture, portals and exploration.
- Ghost of Tsushima: Japanese atmospheric landscapes, restrained red accents and minimalism.
- Detroit: Become Human: futuristic technology, precise interfaces and digital environments.
- Attack on Titan: monumental scale and dramatic storytelling.
- One Piece: discovery and adventure.
- Berserk: dark fantasy atmosphere and powerful visual composition.

Use original visual assets. Do not reproduce copyrighted characters, logos, game environments, anime artwork, music or proprietary UI.

### Core message

"Engineering Intelligence. Exploring Possibilities."

The portfolio must present a serious AI/ML professional while revealing the owner's personality through carefully designed visual storytelling.

## 2. Objectives

1. Establish a professional online identity.
2. Showcase completed AI/ML projects.
3. Demonstrate practical software engineering capabilities.
4. Present academic and research work.
5. Provide detailed technical project case studies.
6. Make the owner's GitHub, LinkedIn and resume accessible.
7. Deliver an exceptional but performant 3D experience.
8. Provide an excellent mobile experience.
9. Maintain SEO, accessibility and security standards.

## 3. Final Technology Stack

### Frontend
- Next.js with App Router
- React
- TypeScript
- Tailwind CSS
- Framer Motion

### 3D and animation
- Three.js
- React Three Fiber
- Drei
- GSAP

### Content
- MDX for project case studies
- TypeScript data files for structured content
- Local assets for project images and diagrams

### Backend
No dedicated backend or database is required for the initial release.

Use Next.js server-side functionality for the contact endpoint if needed.

### Deployment
- GitHub
- Vercel
- Custom domain
- HTTPS
- Vercel Analytics or privacy-conscious analytics

## 4. Website Architecture

Required routes:

- `/` — Home
- `/about` — About Me
- `/expertise` — Technical Expertise
- `/projects` — Project Portfolio
- `/projects/[slug]` — Individual Project Case Studies
- `/research` — Research Lab
- `/journey` — Education and Career Journey
- `/interests` — Beyond Code
- `/resume` — Resume
- `/contact` — Contact

Create a shared layout with consistent navigation, footer, typography and animation conventions.

## 5. Homepage Experience

### Opening sequence

Implement a cinematic introduction:

1. Display a dark atmospheric background.
2. Reveal an original 3D architectural portal or metallic monolith.
3. Introduce subtle particles, lighting and environmental depth.
4. Reveal the owner's name and professional identity.
5. Provide Explore Projects and View Resume actions.
6. Allow users to enter the website without a long loading sequence.

### Hybrid 3D hero

The portal should visually combine:
- Ancient monumental architecture.
- Futuristic metallic engineering.
- Subtle golden lighting.
- Restrained crimson highlights.
- Atmospheric depth and particles.
- An abstract digital environment behind the portal.

The 3D object should respond subtly to pointer movement.

Scrolling should transition from the hero into the main professional content.

Do not make navigation dependent on completing a 3D animation.

### Homepage sections

1. Hero introduction.
2. About preview.
3. Featured projects.
4. Technical expertise.
5. Research spotlight.
6. Education and journey.
7. Personal interests.
8. Contact call to action.

## 6. Featured Projects

Prioritize the following projects, subject to verification of their implementation status.

### DFU-XAI
Diabetic Foot Ulcer Detection and Segmentation.

Technology:
- TensorFlow
- Python
- Deep learning
- CNN and Transformer research
- Computer vision
- Explainable AI

Show:
- Research objectives.
- Dataset information.
- Detection and segmentation architecture.
- Model methodology.
- Experimental results.
- Explainability visualizations.
- Longitudinal monitoring direction.

Clearly distinguish implemented functionality from planned research contributions.

### Lung Disease Prediction
Technology:
- Python
- DC-GAN
- Deep learning
- Image processing

Show the actual dataset, architecture, training methodology and evaluation results.

### Multiple Sclerosis Prediction
Technology:
- CNN
- ResNet
- Python
- Medical image processing

Show preprocessing, architecture, methodology and verified performance.

### DocToYou
Technology:
- Next.js
- FastAPI
- Supabase

Show the application architecture, booking workflow, authentication and implementation status.

### Additional Projects
- IoT Dust Monitoring System.
- Gas Leakage Monitoring System.
- AI Voice Assistant.
- Smart Alarm.
- Smart Screen Lock.

Use an expandable additional-projects section.

## 7. Project Case Study Template

Every featured project must have:

1. Project overview.
2. Problem statement.
3. Objectives.
4. My contribution.
5. Architecture diagram.
6. Technology stack.
7. Dataset and preprocessing, where applicable.
8. Implementation details.
9. Challenges and solutions.
10. Results and evaluation.
11. Screenshots.
12. GitHub link.
13. Live demo, if available.
14. Future improvements.

Do not invent results, performance metrics, dataset sizes or project completion claims.

## 8. Research Section

Create a research-oriented interface featuring DFU-XAI.

Include:
- Research motivation.
- Research questions.
- Literature and methodology.
- Model architecture.
- Experimental plan.
- Ablation studies.
- Explainability approach.
- Current research progress.
- Publications and paper status.

Clearly label research proposals, experiments in progress and completed results.

## 9. Design System

### Color tokens

- Obsidian: `#090B10`
- Graphite: `#151922`
- Ancient Gold: `#D4A45F`
- Crimson: `#B74342`
- Digital Blue: `#6C9FD8`
- Ivory: `#E8E7E3`

### Typography

- Space Grotesk: headings.
- Inter: body.
- JetBrains Mono: technical labels.
- Cormorant Garamond: selected editorial statements.

### UI conventions

- Cinematic dark backgrounds.
- Generous whitespace.
- Thin borders.
- Restrained gradients.
- Large typography.
- High-quality imagery.
- Consistent spacing.
- Subtle interactions.
- Responsive navigation.

Avoid excessive glassmorphism, neon effects, glowing borders and unnecessary decorative elements.

## 10. 3D Implementation Requirements

The 3D experience must be implemented as a reusable component.

Requirements:
- Lazy loading.
- Compressed GLB assets.
- Optimized geometry and materials.
- Controlled rendering loop.
- Pointer-responsive animation.
- Scroll-triggered transitions.
- Mobile fallback.
- Reduced-motion support.
- Graceful WebGL failure handling.

Provide a static hero fallback when 3D rendering is unavailable.

The website must remain fully usable without WebGL.

## 11. Responsive Design

Support:
- Mobile phones.
- Tablets.
- Laptops.
- Desktop monitors.
- Large desktop screens.

On mobile:
- Simplify the 3D scene.
- Reduce particle count.
- Disable expensive pointer interactions.
- Use touch-friendly controls.
- Preserve the visual identity.
- Maintain readable typography.
- Avoid horizontal overflow.

## 12. Source Code Architecture

Use a modular structure:

```text
src/
  app/
    page.tsx
    about/
    expertise/
    projects/
      [slug]/
    research/
    journey/
    interests/
    resume/
    contact/
    api/

  components/
    layout/
    navigation/
    hero/
    3d/
    projects/
    skills/
    research/
    animations/
    common/

  content/
    projects/
    research/

  data/
    projects.ts
    skills.ts
    navigation.ts

  hooks/
  lib/
  styles/
  types/

public/
  images/
  models/
  projects/
  resume/
  icons/

tests/
```

Keep project information separate from presentation components.

Use strict TypeScript. Avoid unnecessary dependencies and oversized client-side bundles.

## 13. SEO and Accessibility

Implement:
- Unique page titles.
- Meta descriptions.
- Open Graph metadata.
- Twitter/X social metadata.
- Sitemap.
- Robots configuration.
- Canonical URLs.
- Structured data for Person and relevant professional information.
- Semantic HTML.
- Keyboard navigation.
- Visible focus states.
- Appropriate image alt text.
- Color contrast.
- Reduced-motion support.

## 14. Security

Requirements:
- No secrets in client-side source code.
- Validate and sanitize contact submissions.
- Rate-limit contact requests.
- Prevent spam submissions.
- Validate uploaded or linked assets.
- Use secure environment variables.
- Keep dependencies updated.
- Configure security headers where appropriate.
- Avoid unnecessary collection of visitor information.

An admin dashboard and public database access are explicitly out of scope.

## 15. Performance

Targets:
- Lighthouse Performance: 90+
- Accessibility: 95+
- SEO: 95+
- Core Web Vitals: within recommended thresholds.

Optimize:
- Image formats and dimensions.
- Font loading.
- 3D asset sizes.
- JavaScript bundles.
- Route-level code splitting.
- Client-side rendering.
- Animation workloads.

Prioritize content visibility and navigation over decorative effects.

## 16. Testing Requirements

Test:
- All navigation routes.
- Internal and external links.
- Resume download.
- Contact submission.
- Mobile navigation.
- Responsive layouts.
- Keyboard accessibility.
- Reduced-motion mode.
- WebGL fallback.
- 3D loading and failure states.
- SEO metadata.
- Broken image detection.
- Browser console errors.
- Build and deployment output.

Test on Chromium, Firefox and Safari-compatible environments where available.

## 17. Deployment

1. Create a GitHub repository.
2. Configure the production branch.
3. Connect the repository to Vercel.
4. Configure environment variables.
5. Deploy the first production build.
6. Connect the custom domain.
7. Configure DNS records through the domain registrar.
8. Verify HTTPS.
9. Verify redirects and canonical URLs.
10. Test the production website.

The domain name itself must be confirmed before DNS configuration. Do not invent one.

## 18. Implementation Phases

### Phase 1: Foundation
Project initialization, dependencies, design tokens, layout and navigation.

### Phase 2: Content and core pages
Homepage, About, Expertise, Projects, Research, Journey, Interests, Resume and Contact.

### Phase 3: Hybrid 3D experience
Portal scene, environmental lighting, animations, pointer interactions and fallback.

### Phase 4: Project documentation
Detailed project case studies, screenshots, diagrams and GitHub integration.

### Phase 5: Optimization and testing
Performance, accessibility, security, SEO and responsive verification.

### Phase 6: Production deployment
GitHub, Vercel, custom domain, HTTPS and final verification.

## 19. Definition of Done

The portfolio is complete only when:

- Every required route works.
- All project information is accurate.
- The website is responsive.
- The 3D hero has a working fallback.
- Navigation is accessible.
- Resume download works.
- Contact submission is validated.
- No critical browser errors remain.
- Performance has been tested.
- SEO metadata is present.
- Production deployment works.
- The source code and README are complete.

## 20. Development Principle

Build a professional AI/ML portfolio first and a cinematic digital experience second.

Every visual feature must serve the user's experience. Every technical claim must be supported by real implementation evidence.

**Final identity:**

MUTHUKUMARAN R.  
AI/ML ENGINEER & RESEARCHER

"Engineering Intelligence. Exploring Possibilities."
