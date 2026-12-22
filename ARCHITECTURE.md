# Architecture — BEYOND THE ALGORITHM

**Framework:** Next.js App Router (React + TypeScript)  
**Styling:** Tailwind CSS + Custom CSS Design Tokens  
**3D Engine:** Three.js + React Three Fiber + Drei  
**Content Layer:** Typed TypeScript data modules + Server-compiled MDX (`@mdx-js/mdx` + `gray-matter`)

---

## 1. High-Level System Overview

```text
Visitor Browser
  ├── App Router Pages (SSG / SSR)
  │     ├── /                    (Homepage: 3D Hero + 8 Core Sections)
  │     ├── /about               (Profile & Engineering Philosophy)
  │     ├── /expertise           (AI/ML, Software & Systems Matrix)
  │     ├── /projects            (Featured + Expandable Additional Projects)
  │     ├── /projects/[slug]     (14-Section MDX Project Case Study)
  │     ├── /research            (DFU-XAI Research Lab & Experimental Plan)
  │     ├── /journey             (Education & Career Timeline)
  │     ├── /interests           (Beyond Code — Creative Influences)
  │     ├── /resume              (Structured Resume + PDF Download)
  │     └── /contact             (Validated Contact Form + Direct Channels)
  │
  ├── Hybrid 3D Hero Boundary (src/components/3d/)
  │     ├── WebGL + Reduced-Motion + Mobile Feature Detection
  │     ├── Dynamic Lazy-Loaded R3F PortalScene (ssr: false)
  │     └── Instant StaticHeroFallback (SSR + ErrorBoundary + No-WebGL)
  │
  └── API Route
        └── POST /api/contact    (Zod validation, sanitization, honeypot, rate limit)
```

---

## 2. Directory Structure

```text
src/
  app/
    layout.tsx
    page.tsx
    sitemap.ts
    robots.ts
    about/page.tsx
    expertise/page.tsx
    projects/page.tsx
    projects/[slug]/page.tsx
    research/page.tsx
    journey/page.tsx
    interests/page.tsx
    resume/page.tsx
    contact/page.tsx
    api/contact/route.ts
  components/
    layout/          # SiteHeader, SiteFooter, PageShell, SectionHeading
    navigation/      # MobileDrawer, NavLink
    hero/            # HeroSection
    3d/              # HeroCanvasWrapper, PortalScene, MonolithGeometry, AmbientParticles, StaticHeroFallback
    projects/        # ProjectCard, AdditionalProjectsAccordion, CaseStudyHeader, ArchitectureDiagram
    skills/          # ExpertiseMatrix
    research/        # ResearchLabView, AblationPlanTable
    animations/      # Reveal, ScrollProgress
    common/          # StatusBadge, VerificationNotice, PlaceholderBlock, Breadcrumb
  content/
    projects/        # MDX case study files keyed by project slug
    research/        # DFU-XAI extended research documentation
  data/
    site.ts          # Owner identity, tagline, social links, resume config
    navigation.ts    # Route metadata and navigation structure
    projects.ts      # Structured project registry & implementation status
    skills.ts        # Technical expertise domains & competencies
    journey.ts       # Education and career timeline entries
    interests.ts     # Beyond Code themes
  hooks/
    useReducedMotion.ts
    useWebGLSupport.ts
  lib/
    mdx.ts           # Server-side MDX parser & evaluator
    rate-limit.ts    # In-memory sliding-window IP rate limiter
    contact.ts       # Contact schema & sanitization helpers
  styles/
    globals.css      # Design tokens, base rules, reduced-motion overrides
  types/
    portfolio.ts     # Strict TypeScript domain models
public/
  images/
  models/
  projects/
  resume/
  icons/
tests/
```

---

## 3. Architectural Principles

1. **Content-Presentation Separation:** All structured facts, statuses, and URLs live in `src/data/*` and `src/content/*`. React components consume typed interfaces and automatically surface verification badges for placeholder fields.
2. **Non-Blocking 3D Experience:** Navigation and content remain 100% accessible even if WebGL fails, JavaScript 3D chunks are still loading, or the user prefers reduced motion. `StaticHeroFallback` renders on the server immediately and upgrades progressively on capable devices.
3. **Security Without a Database:** No admin dashboard or database is used. Contact submissions are strictly validated with Zod, protected against automated spam via a honeypot field and per-IP rate limiting, and optional forwarding uses server-only environment variables.
4. **Strict TypeScript & Modular Testing:** Every utility, route data loader, and API handler is covered by unit/integration tests and checked with `tsc --noEmit`.
