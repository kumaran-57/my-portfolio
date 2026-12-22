# Design System — BEYOND THE ALGORITHM

**Project:** Beyond the Algorithm (Muthukumaran R. — AI/ML Engineer & Researcher)  
**Design Direction:** Cinematic Dark / Futuristic / Dark Fantasy

---

## 1. Visual Philosophy & Influences

The visual identity blends restrained architectural monumentality with precision technical interfaces, using strictly original assets:
- **Monumental Architecture & Portals:** Layered obsidian slabs, thin metallic rules, and centered focal geometry.
- **Restrained Atmospheric Accents:** Muted ancient gold and sparse crimson highlights against deep obsidian surfaces.
- **Technical Precision:** Monospaced metadata tags, clear hierarchy, and Digital Blue reserved specifically for AI/ML architecture, telemetry, and research indicators.
- **Guardrails:** Avoid excessive glassmorphism, neon glow effects, heavy drop shadows, or decorative clutter. Prioritize readability, generous whitespace, and clear visual contrast.

---

## 2. Color Tokens

| Token | Hex | CSS Variable | Usage |
| :--- | :--- | :--- | :--- |
| **Obsidian** | `#090B10` | `--color-obsidian` | Primary page background |
| **Graphite** | `#151922` | `--color-graphite` | Elevated card, surface, and panel backgrounds |
| **Ancient Gold** | `#D4A45F` | `--color-gold` | Primary accents, active states, monument borders, key CTAs |
| **Crimson** | `#B74342` | `--color-crimson` | Restrained secondary highlights, status/alert accents, portal core |
| **Digital Blue** | `#6C9FD8` | `--color-digital-blue` | AI/ML tags, research status badges, technical diagrams |
| **Ivory** | `#E8E7E3` | `--color-ivory` | Primary body and heading text |
| **Muted Slate** | `#9BA1AE` | `--color-muted` | Secondary copy, captions, metadata labels |
| **Hairline Border** | `#232936` | `--color-border` | Thin `1px` structural dividers and card outlines |

---

## 3. Typography

Loaded via `next/font/google` with `display: swap`:

| Role | Font Family | Variable | Usage |
| :--- | :--- | :--- | :--- |
| **Headings** | `Space Grotesk` | `--font-space-grotesk` | Hero titles, section headings, card titles |
| **Body** | `Inter` | `--font-inter` | Long-form descriptions, case studies, UI copy |
| **Technical Labels** | `JetBrains Mono` | `--font-jetbrains-mono` | Route indices, stack tags, dates, verification badges |
| **Editorial Statements** | `Cormorant Garamond` | `--font-cormorant` | Selected taglines, epigraphs, manifesto statements |

---

## 4. Layout, Spacing & Borders

- **Container Width:** Max width `1280px` (`max-w-7xl`), centered with responsive horizontal padding (`px-5 sm:px-8 lg:px-12`).
- **Vertical Rhythm:** Generous section spacing (`py-20 lg:py-28`) with clean hairline dividers (`border-t border-[#232936]`).
- **Surfaces:** Flat or subtly stepped Graphite (`#151922`) panels with crisp `1px` borders and minimal border radius (`rounded-sm` / `rounded-md`).
- **Accessibility & Motion:**
  - Visible focus ring (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A45F]`).
  - Minimum WCAG AA contrast on text over `#090B10` and `#151922`.
  - All Framer Motion, GSAP, and Three.js animations respect `prefers-reduced-motion: reduce`.
