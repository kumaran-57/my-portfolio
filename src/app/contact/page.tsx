import type { Metadata } from "next";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { SocialLogo } from "@/components/common/SocialLogo";
import { ContactForm } from "@/components/contact/ContactForm";
import { SITE_CONFIG, canonicalAlternates } from "@/data/site";

export const metadata: Metadata = {
  title: "Ping Me",
  description: `Contact ${SITE_CONFIG.ownerName} about projects, research, or AI/ML roles.`,
  alternates: canonicalAlternates("/contact"),
};

export default function ContactPage() {
  const { github, linkedin } = SITE_CONFIG.social;
  const hasContactForm = process.env.NEXT_PUBLIC_GITHUB_PAGES !== "true" || Boolean(process.env.NEXT_PUBLIC_CONTACT_API_URL);

  return (
    <PageShell title="Ping Me" subtitle="Let’s talk about your next project, an open role, or a research collaboration.">
      <div className={hasContactForm ? "grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)]" : "mx-auto max-w-2xl"}>
        <aside className="self-start space-y-4 rounded-xl border border-border bg-graphite p-6">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-gold">
            <span className="size-2 rounded-full bg-gold" aria-hidden="true" /> Open to work
          </div>
          <h2 className="text-2xl font-semibold text-ivory">Let’s build something together.</h2>
          <p className="text-sm leading-7 text-muted">{hasContactForm ? "Tell me what you have in mind using the form, and I’ll get back to you." : "Send me a message on LinkedIn, and I’ll get back to you."}</p>
          <p className="flex items-center gap-2 text-sm text-muted">
            <MapPin className="size-4 shrink-0" aria-hidden="true" /> {SITE_CONFIG.locationLabel}
          </p>
          <p className="text-sm leading-6 text-muted">{SITE_CONFIG.availability}</p>
          <div className="flex flex-wrap gap-5 border-t border-border pt-4">
            {[github, linkedin].map(({ label, url }) => (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-gold hover:underline">
                <SocialLogo name={label} /> {label} <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        </aside>
        {hasContactForm && <ContactForm />}
      </div>
    </PageShell>
  );
}
