import Link from "next/link";

export default function NotFound() {
  return (
    <section className="project-hero relative isolate overflow-hidden border-b border-border">
      <div className="hud-grid" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-[65vh] max-w-4xl flex-col items-start justify-center px-5 py-16 sm:px-10">
        <p className="font-mono-label text-sm text-gold">guest@mk:~$ find this-page</p>
        <h1 className="hero-gradient mt-4 text-5xl font-semibold tracking-tight sm:text-7xl">
          404. It escaped.
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
          The page slipped out of the terminal. It was last seen hiding from a bug report.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/" className="hero-primary inline-flex min-h-11 items-center px-4 font-mono-label text-sm font-semibold text-[#051323]">
            cd ~ <span className="sr-only">Go home</span>
          </Link>
          <Link href="/contact" className="inline-flex min-h-11 items-center border border-border bg-graphite px-4 text-sm text-ivory hover:border-gold">
            Ping Me
          </Link>
        </div>
      </div>
    </section>
  );
}
