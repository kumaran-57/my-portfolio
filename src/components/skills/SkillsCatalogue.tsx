import { publicPath } from "@/lib/site-path";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { PORTFOLIO_SKILLS } from "@/data/skills";
import { SkillsMarquee } from "./SkillsMarquee";

export function SkillsCatalogue() {
  return (
      <div className="grid min-w-0 gap-4 sm:gap-5">
        {PORTFOLIO_SKILLS.map(({ id, title, items }) => (
          <SkillsMarquee key={id} title={title} reverse={id === "vision"}>
            <div className="skills-marquee-track">
              {[false, true].map((copy) => (
                <ul
                  key={copy ? "copy" : "skills"}
                  className={copy ? "skills-marquee-list skills-marquee-copy" : "skills-marquee-list"}
                  aria-hidden={copy || undefined}
                  aria-label={copy ? undefined : title}
                >
                  {items.map(({ name, description, href, projects }) => {
                    const icon = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                    const siteStack = projects.length === 0;
                    const details = (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#d2dce9] bg-[#edf2fa]">
                            <Image src={publicPath(`/images/skills/${icon}.png`)} alt="" width={28} height={28} unoptimized />
                          </span>
                          <span className="rounded-full border border-border bg-graphite px-2.5 py-1 font-mono-label text-[0.625rem] font-medium uppercase tracking-wide text-muted">
                            {title}
                          </span>
                        </div>
                        <div className="grow">
                          <h4 className="font-heading text-lg font-semibold leading-tight text-ivory">{name}</h4>
                          <p className="mt-1.5 text-sm leading-snug text-muted">{description}</p>
                        </div>
                      </>
                    );

                    return (
                      <li key={name} className="skills-marquee-item">
                        <Link href={href} tabIndex={copy ? -1 : undefined} className="skill-card">
                          {details}
                          <span className="flex items-center justify-between gap-2 border-t border-border pt-2.5 font-mono-label text-[0.7rem] text-gold">
                            {siteStack ? "View site stack" : "View project"}
                            <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ))}
            </div>
          </SkillsMarquee>
        ))}
      </div>
  );
}
