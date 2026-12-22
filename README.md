# BEYOND THE ALGORITHM

Production-ready personal portfolio for **Muthukumaran R.** (AI/ML Engineer & Researcher).  
Core Message: *"Engineering Intelligence. Exploring Possibilities."*

---

## Tech Stack

- **Framework:** Next.js App Router, React, TypeScript (`strict: true`)
- **Styling & Motion:** Tailwind CSS, Framer Motion, GSAP
- **3D Experience:** Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`) with automatic WebGL & `prefers-reduced-motion` static fallback
- **Case Studies:** Server-compiled MDX (`@mdx-js/mdx` + `gray-matter` + `remark-gfm`)
- **Validation & Security:** Zod schema validation, input sanitization, honeypot spam protection, per-IP rate limiting, and security headers
- **Testing:** Vitest + React Testing Library

---

## Routes

| Route | Purpose |
| :--- | :--- |
| `/` | Homepage (Hybrid 3D Portal Hero + 8 portfolio sections) |
| `/about` | Profile, engineering ethos, and core principles |
| `/expertise` | AI/ML, Full-Stack, and Systems/Research matrix |
| `/projects` | Featured projects + expandable IoT/utility projects |
| `/projects/[slug]` | 14-section MDX project case studies & architecture diagrams |
| `/research` | DFU-XAI Research Lab (research questions, ablation plan, XAI) |
| `/journey` | Education and career timeline |
| `/interests` | Beyond Code — creative & atmospheric influences |
| `/resume` | Structured CV overview + PDF download (when uploaded) |
| `/contact` | Validated contact form + external profile directory |

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional for local dev):**
   ```bash
   cp .env.example .env.local
   ```
   - `NEXT_PUBLIC_SITE_URL`: Canonical site URL (used for metadata, `sitemap.xml`, and `robots.txt`).
   - `RESEND_API_KEY` and `CONTACT_TO_EMAIL`: Server-side settings required for contact form delivery. Set `CONTACT_FROM_EMAIL` to a verified Resend sender for production.

3. **Run development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

---

## Quality & Verification Commands

```bash
npm run typecheck   # Strict TypeScript compiler check (tsc --noEmit)
npm run lint        # ESLint Next.js Core Web Vitals & TypeScript rules
npm test            # Vitest unit & integration test suite
npm run build       # Production build (verifies SSG routes & MDX compilation)
```

---

## Documentation Index

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design and directory layout
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) — Obsidian color tokens, typography, and motion rules
- [CONTENT_REQUIREMENTS.md](./CONTENT_REQUIREMENTS.md) — Remaining owner-provided assets and verification registry
- [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md) — Milestone progress and status log
- [TESTING_REPORT.md](./TESTING_REPORT.md) — Verification runs and results
- [DEPLOYMENT.md](./DEPLOYMENT.md) — GitHub, Vercel, custom domain, and DNS guide
