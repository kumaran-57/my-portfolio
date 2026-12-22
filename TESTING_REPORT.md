# Testing Report — BEYOND THE ALGORITHM

**Test Date:** 2026-11-30  
**Environment:** Linux (`node v24.21.0`, `npm 12.2.0`, `Next.js 16.4.6`, `Mozilla Firefox 153.4.0esr`)

---

## 1. Static Analysis & Production Build

| Check | Command | Result | Notes |
| :--- | :--- | :--- | :--- |
| **TypeScript Strict Check** | `npm run typecheck` (`tsc --noEmit`) | Passed | 0 errors under `strict: true` and `noUncheckedIndexedAccess: true` |
| **ESLint Check** | `npm run lint` (`eslint .`) | Passed | 0 errors, 0 warnings |
| **Production Build** | `npm run build` (`next build`) | Passed | Turbopack compiled cleanly; generated 24 routes/SSG targets |

---

## 2. Automated Unit & Integration Tests (`npm test` / Vitest)

**Total:** 3 test files | 14 passed | 0 failed

- `tests/projects.test.ts` (4 passed): Project registry, MDX file mapping for all 9 slugs, MDX evaluation, path-traversal protection.
- `tests/contact-api.test.ts` (5 passed): Valid contact submission (`200`), Zod field validation (`400`), malformed JSON (`400`), sanitization (`<`/`>` + control chars), sliding-window IP rate limit (`429`).
- `tests/hero-fallback.test.tsx` (5 passed): Reduced-motion still-3D mount & spin toggle, WebGL fallback (`no-webgl`), active WebGL HUD modes, expandable additional-projects accordion, and `ProjectsExplorer` category + keyword filtering.

---

## 3. Production Server & Browser Verification

- **Live `next start` Smoke Suite:** All 21 positive endpoints (`/`, `/about`, `/expertise`, `/projects`, all 9 `/projects/[slug]` routes, `/research`, `/journey`, `/interests`, `/resume`, `/contact`, `/sitemap.xml`, `/robots.txt`, `/icon.svg`) returned HTTP `200`; unknown slug returned `404`; `POST /api/contact` verified `400` and `200`; security headers & JSON-LD confirmed.
- **Headless Firefox Visual & Mobile Verification:** Captured desktop (`1440x900`) screenshots across `/`, `/about`, `/expertise`, `/projects`, `/projects/dfu-xai`, and `/interests`, confirming atmospheric imagery, CSS-3D portal overlay, typography, and card layouts. Confirmed `overflow: false` on mobile viewports.

---

## 4. Pending Post-Deployment Checks

- Hardware-accelerated WebGL `OrbitControls` check in a GPU-enabled desktop browser.
- Lighthouse Performance / Accessibility / SEO run against the live HTTPS custom domain.
- Real resume PDF download verification once uploaded.
