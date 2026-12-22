# Deployment Guide — BEYOND THE ALGORITHM

**Target Platform:** GitHub + Vercel + Custom Domain (HTTPS)  
**Administration:** None (no admin dashboard or database required)

---

## 1. Pre-Deployment Checklist

Before pushing to production, review [CONTENT_REQUIREMENTS.md](./CONTENT_REQUIREMENTS.md) and populate any owner-specific materials you want live on day one:
1. Place verified resume PDF at `public/resume/Muthukumaran_R_Resume.pdf` (automatically enables the Download button on `/resume`).
2. Update verified GitHub/LinkedIn URLs in `src/data/site.ts` and individual `githubUrl` / `demoUrl` fields in `src/data/projects.ts`.
3. Add verified screenshots under `public/projects/<slug>/` and update MDX case study sections.

---

## 2. GitHub Repository Setup

```bash
git init
git add .
git commit -m "feat: initial Beyond the Algorithm portfolio implementation"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

---

## 3. Vercel Project Configuration

1. Log in to [Vercel](https://vercel.com) and click **Add New → Project**.
2. Import the GitHub repository (`main` as the production branch).
3. Keep the detected **Next.js** framework preset (`npm run build` / `.next`).
4. Configure **Environment Variables** in Vercel Project Settings:
   - `NEXT_PUBLIC_SITE_URL`: `https://<your-confirmed-domain>`. Set this on production builds to enable indexing, canonical URLs, and sitemap entries.
   - `RESEND_API_KEY`: Server-only API key required for contact form delivery.
   - `CONTACT_TO_EMAIL` overrides the default inbox shown on Ping Me.
   - `CONTACT_FROM_EMAIL` sets the sender address on a domain verified in Resend. The default test sender can send only to the email associated with the Resend account.
5. Deploy the initial production build and verify preview/production URLs.

---

## 4. Custom Domain & DNS Configuration

> **Note:** Confirm exact domain ownership before modifying DNS records.

1. In Vercel **Project Settings → Domains**, add your confirmed custom domain (e.g., apex domain + `www` subdomain redirect).
2. Configure the exact `A` and `CNAME` records instructed by Vercel at your domain registrar:
   - Apex (`@`): `A` record pointing to Vercel's recommended IP.
   - `www`: `CNAME` pointing to Vercel's recommended DNS target.
3. Wait for DNS propagation and verify automatic **HTTPS / TLS** certificate provisioning in Vercel.
4. Confirm `https://` redirect, canonical metadata tags, `/sitemap.xml`, and `/robots.txt` resolve on the custom domain.

---

## 5. Post-Deployment Verification

1. Load `/` on desktop and mobile; verify 3D portal rendering and scroll transitions.
2. Verify all 10 routes (`/`, `/about`, `/expertise`, `/projects`, `/projects/dfu-xai`, `/research`, `/journey`, `/interests`, `/resume`, `/contact`).
3. Submit a test inquiry on `/contact` and confirm validation + delivery behavior.
4. Run Lighthouse audit against the deployed HTTPS URL to verify Performance (90+), Accessibility (95+), and SEO (95+).
