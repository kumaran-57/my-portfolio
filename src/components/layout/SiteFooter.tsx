import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { PRIMARY_NAV_ITEMS } from "@/data/navigation";
import { AppearanceToggle } from "./AppearanceToggle";
import { SocialLogo } from "@/components/common/SocialLogo";
import { SITE_CONFIG } from "@/data/site";

export function SiteFooter() {
  const { github, linkedin, contact } = SITE_CONFIG.social;
  const footerLinks = PRIMARY_NAV_ITEMS.filter(({ href }) => href !== "/" && href !== contact.href);
  const textLink = "inline-flex min-h-9 items-center gap-2 text-sm text-muted transition-colors hover:text-gold";

  return (
    <footer className="border-t border-border bg-graphite">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.7fr)_minmax(0,1fr)] lg:gap-12 lg:py-12">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2 font-heading text-3xl font-semibold text-ivory transition-colors hover:text-gold">
              <Image src={SITE_CONFIG.logo} alt="" width={44} height={44} className="size-11 shrink-0" />
              {SITE_CONFIG.ownerName}
            </Link>
            <p className="text-sm font-medium leading-6 text-gold">AI/ML Engineer · Deep Learning Researcher · Developer</p>
            <p className="font-heading text-lg text-ivory">Building Intelligence. Engineering Possibilities.</p>
            <p className="max-w-md text-sm leading-6 text-muted">
              M.E. Computer Science student exploring medical image analysis, computer vision, and explainable AI.
            </p>
            <p className="flex items-center gap-2 text-sm text-muted">
              <MapPin className="size-4 shrink-0 text-gold" aria-hidden="true" /> {SITE_CONFIG.locationLabel}
            </p>
          </div>

          <nav aria-labelledby="footer-explore">
            <h2 id="footer-explore" className="mb-2 text-base font-semibold text-ivory">Explore</h2>
            <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-1">
              {footerLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className={textLink}>{href === "/expertise" ? "Skills" : label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <section aria-labelledby="footer-contact" className="min-w-0">
            <h2 id="footer-contact" className="text-base font-semibold text-ivory">Get in touch</h2>
            <p className="mt-3 max-w-xs text-sm leading-6 text-muted">
              {SITE_CONFIG.availability}
            </p>
            <Link href={contact.href} data-chromatic-glitch className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-gold bg-gold px-4 text-sm font-semibold text-obsidian transition-colors hover:bg-ivory hover:border-ivory">
              <MessageCircle className="size-4" aria-hidden="true" /> Ping Me <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <ul className="mt-3 flex flex-wrap gap-x-4">
              {[github, linkedin].map(({ label, url }) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className={textLink}>
                    <SocialLogo name={label} /> {label} <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-border py-4 text-xs text-muted">
          <p>&copy; {new Date().getFullYear()} {SITE_CONFIG.ownerName}</p>
          <p>The journey is still in progress.</p>
          <AppearanceToggle />
        </div>
      </div>
    </footer>
  );
}
