# Muthukumaran. R

Personal portfolio of an AI/ML engineer, featuring projects, skills, research, and an interactive terminal. Built with Next.js, React, TypeScript, Tailwind CSS, Three.js, and GSAP.

## Local development

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Copy `.env.example` to `.env.local` and configure Resend to test contact delivery.

## Deployment

Import the GitHub repository in Vercel using the default Next.js preset. Keep the output directory and build command at their defaults.

Set these production environment variables in Vercel:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://muthukumaran.me` |
| `RESEND_API_KEY` | Private sending key |
| `CONTACT_TO_EMAIL` | Inbox for inquiries |
| `CONTACT_FROM_EMAIL` | Address on a domain verified by Resend, for visitor confirmations |

Connect `muthukumaran.me` in the Vercel project Domains settings and update the DNS records as instructed by Vercel.

Ping Me submits to the same-origin `/api/contact` route. Resend credentials are kept server-side. The default testing sender supports the account owner's inbox; a verified sending domain enables confirmation emails to other recipients.

## Verification

```bash
npm test
npm run build
```
