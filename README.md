# Muthukumaran. R

Personal portfolio of an AI/ML engineer, featuring projects, skills, research, and an interactive terminal. Built with Next.js, React, TypeScript, Tailwind CSS, Three.js, and GSAP.

## Local development

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

Run `npm test` and `npm run build` to verify the project.

## GitHub Pages

The deployment workflow builds and publishes the static site on every push to `main`. Enable **Settings → Pages → Build and deployment → Source → GitHub Actions** in the repository. The workflow derives the URL and repository base path automatically.

Your project site will be available at https://kumaran-57.github.io/my-portfolio/.

## Ping Me

The contact API needs a server. GitHub Pages hosts the static portfolio, while the existing Next.js contact API can be deployed separately on a server-capable service such as Vercel without a custom domain.

1. Deploy the same repository with its default Next.js configuration.
2. Set the server's `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_ALLOWED_ORIGIN` environment variables. For GitHub Pages, the allowed origin is `https://kumaran-57.github.io`.
3. In GitHub repository **Settings → Secrets and variables → Actions → Variables**, create `CONTACT_API_URL` with the full HTTPS URL of the server's `/api/contact` endpoint.
4. Re-run the Pages workflow. The contact form will be enabled and submit to that endpoint.

Until the endpoint is configured, Ping Me provides direct LinkedIn and GitHub links. Keep all private mail credentials in the server environment. Resend requires a verified sending domain for thank-you emails to addresses beyond the account owner.

See `.env.example` for local configuration.
