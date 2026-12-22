import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { SITE_CONFIG, canonicalAlternates } from "@/data/site";

export const metadata: Metadata = {
  title: "About Me",
  description: `About ${SITE_CONFIG.ownerName}, an AI/ML engineer based in ${SITE_CONFIG.locationLabel}.`,
  alternates: canonicalAlternates("/about"),
};

export default function AboutPage() {
  return (
    <PageShell title="About me">
      <section className="grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(13rem,1fr)] lg:gap-16">
        <div className="max-w-2xl space-y-5 text-base leading-8 text-muted">
          <p className="text-xl text-ivory">
            I’m {SITE_CONFIG.ownerName}, an AI/ML engineer, software developer, and computer science postgraduate student based in {SITE_CONFIG.location.city}.
            I enjoy building practical applications that combine intelligent models with reliable software.
          </p>
          <p>
            I began with programming and Android development during my diploma, then studied Artificial Intelligence
            and Data Science for my B.Tech. My projects have covered speech and facial emotion recognition, IoT monitoring,
            machine learning, and web applications.
          </p>
          <p>
            I’m now pursuing an M.E. in Computer Science. My research focuses on diabetic foot ulcer detection,
            segmentation, and explainability through DFU-XAI. I enjoy comparing architectures and designing reproducible
            experiments that show where a model works, where it fails, and what to try next.
          </p>
          <h2 className="text-xl font-semibold text-ivory">Career interests</h2>
          <p>
            I’m interested in AI/ML engineering, research, and data analysis, particularly in computer vision and medical AI.
            I want to build applications that combine reliable software with well-evaluated models.
          </p>
          <p>{SITE_CONFIG.availability} I’m excited to join a team where I can contribute, learn, and grow as an engineer.</p>
        </div>
        <aside className="self-start space-y-4 rounded-xl border border-border bg-graphite p-5">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-gold"><span className="size-2 rounded-full bg-gold" aria-hidden="true" /> Open to work</p>
          <p className="flex items-center gap-2 text-sm text-muted">
            <MapPin className="size-4 shrink-0 text-gold" aria-hidden="true" /> {SITE_CONFIG.locationLabel}
          </p>
          <Link href="/projects" className="inline-flex items-center gap-2 font-medium text-gold hover:underline">
            View my projects <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
          <Link href="/journey#experience" className="flex items-center gap-2 font-medium text-gold hover:underline">
            Education and experience <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
          <Link href="/contact" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-gold bg-gold px-4 font-semibold text-obsidian hover:border-ivory hover:bg-ivory">
            Let’s connect <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </aside>
      </section>
    </PageShell>
  );
}
