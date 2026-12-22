"use client";

import Link from "next/link";
import { ArrowUpRight, Terminal, X } from "lucide-react";
import { Fragment, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import { EDUCATION } from "@/data/journey";
import { HOME_SECTION_IDS } from "@/data/navigation";
import { FEATURED_PROJECTS, PROJECTS } from "@/data/projects";
import { PORTFOLIO_SKILLS } from "@/data/skills";
import { SocialLogo } from "@/components/common/SocialLogo";
import { SITE_CONFIG } from "@/data/site";
import { defaultAppearance, getAppearance, subscribeAppearance, toggleAppearance } from "@/lib/appearance";
import { togglePortfolioTheme } from "@/lib/theme";
import { aiBanners, pickAiBanner } from "./ai-banners";
import { HeroLab } from "./HeroLab";

interface Reply {
  text: string;
  links?: readonly { label: string; href: string }[];
  banner?: (typeof aiBanners)[number];
}

interface Entry {
  id: number;
  command: string;
  reply: Reply;
}

const greeting = "Hello 👋, I'm";
const shellHost = "mk@portfolio";
const roles = ["AI Engineer", "ML Engineer", "Full Stack Developer"];
const heroLinks = [
  { href: "/projects", label: "Explore Projects" },
  { href: SITE_CONFIG.social.contact.href, label: "Let's Connect" },
];
const heroSocials = [SITE_CONFIG.social.github, SITE_CONFIG.social.linkedin];
const shortcuts = [
  { command: "whoami", href: `#${HOME_SECTION_IDS.about}` },
  { command: "ls skills", href: `#${HOME_SECTION_IDS.skills}` },
  { command: "open projects", href: `#${HOME_SECTION_IDS.projects}` },
  { command: "history", href: `#${HOME_SECTION_IDS.journey}` },
  { command: "ping connect", href: `#${HOME_SECTION_IDS.contact}` },
] as const;
const ownerProfile: Reply = {
  text: `${SITE_CONFIG.ownerName} · ${SITE_CONFIG.role} in ${SITE_CONFIG.locationLabel}.`,
  links: [{ label: "Read my profile", href: "/about" }],
};

const commands = new Map<string, Reply>([
  ["help", { text: "Portfolio: whoami, neofetch, cat about.txt, ls projects, ls skills, open projects, research, contact, find <keyword>\nDemo system: uname -a, python --version, nvidia-smi, git status\nShell: pwd, echo <text>, date, ls, cat <file>, open <page>, banner, matrix, history, theme, clear, exit\nFiles: about.txt, skills.txt, projects.txt, journey.txt, contact.txt" }],
  ["pwd", { text: "/home/mk" }],
  ["whoami", ownerProfile],
  ["about", ownerProfile],
  ["neofetch", { text: `${shellHost}\nOS: Linux (simulated)\nShell: Portfolio shell`, links: ownerProfile.links }],
  ["cat about.txt", { text: EDUCATION[0].summary, links: ownerProfile.links }],
  ["uname -a", { text: "Simulated system\nLinux portfolio-shell 6.6.0-demo #1 SMP x86_64 GNU/Linux" }],
  ["python --version", { text: "Simulated runtime\nPython 3.12.0" }],
  ["nvidia-smi", { text: "Simulated GPU status\nNo GPU attached to this portfolio shell." }],
  ["git status", { text: "Simulated repository\nOn branch main\nnothing to commit, working tree clean" }],
  ["projects", {
    text: "Case studies",
    links: [
      ...FEATURED_PROJECTS.map(({ title, slug }) => ({ label: title, href: `/projects/${slug}` })),
      { label: "All projects", href: "/projects" },
    ],
  }],
  ["skills", {
    text: PORTFOLIO_SKILLS.map(({ title }) => title).join(" · "),
    links: [{ label: "Browse the skills catalogue", href: "#skills" }, { label: "View technical expertise", href: "/expertise" }],
  }],
  ["ls ~/projects", {
    text: `${PROJECTS.length} projects in ~/projects`,
    links: PROJECTS.map(({ title, slug }) => ({ label: title, href: `/projects/${slug}` })),
  }],
  ["open projects", {
    text: "Projects archive",
    links: [{ label: "Open Projects archive", href: "/projects" }],
  }],
  ["research", {
    text: "DFU-XAI investigates wound-image segmentation and model explanations for diabetic foot ulcer research.",
    links: [{ label: "Explore the DFU-XAI research lab", href: "/projects/dfu-xai#research" }, { label: "Read the DFU-XAI case study", href: "/projects/dfu-xai" }],
  }],
  ["contact", {
    text: SITE_CONFIG.availability,
    links: [
      { label: "Ping Me", href: "/contact" },
      { label: "Connect on LinkedIn", href: SITE_CONFIG.social.linkedin.url },
    ],
  }],
]);
commands.set("ls", commands.get("projects")!);
commands.set("ls ~", { text: "about.txt  skills.txt  projects.txt  journey.txt  contact.txt" });
commands.set("ls -la", { text: "drwxr-xr-x  mk  projects/\n-r--r--r--  mk  about.txt\n-r--r--r--  mk  skills.txt\n-r--r--r--  mk  projects.txt\n-r--r--r--  mk  journey.txt\n-r--r--r--  mk  contact.txt" });
commands.set("cat skills.txt", commands.get("skills")!);
commands.set("cat projects.txt", commands.get("projects")!);
commands.set("cat contact.txt", commands.get("contact")!);
commands.set("cat journey.txt", { text: "B.Tech AI & Data Science → M.E. Computer Science → AI engineering and research", links: [{ label: "Journey", href: "/journey" }] });
commands.set("github", { text: "GitHub", links: [{ label: "Open GitHub", href: SITE_CONFIG.social.github.url }] });
commands.set("linkedin", { text: "LinkedIn", links: [{ label: "Open LinkedIn", href: SITE_CONFIG.social.linkedin.url }] });
commands.set("ls skills", commands.get("skills")!);
commands.set("ls projects", commands.get("ls ~/projects")!);
commands.set("ping", commands.get("contact")!);
commands.set("ping connect", commands.get("contact")!);

function ShellPrompt() {
  return (
    <span className="terminal-prompt" aria-hidden="true">
      <span>{shellHost}</span>:<span>~</span>$
    </span>
  );
}

function CommandLine({ command }: { command: string }) {
  const separator = command.indexOf(" ");
  const verb = separator < 0 ? command : command.slice(0, separator);
  const args = separator < 0 ? "" : command.slice(separator);

  return <p className="terminal-command"><ShellPrompt /> <span className="terminal-verb">{verb}</span><span className="terminal-arg">{args}</span></p>;
}

function TypedLine({ text, start, pace }: { text: string; start: number; pace: number }) {
  return Array.from(text.matchAll(/\S+/g), ({ 0: word, index }) => (
    <Fragment key={index}>
      {index > 0 && " "}
      <span
        className="hero-typed-word"
        data-ink={word}
        style={{
          "--type-delay": `${start + index * pace}ms`,
          "--type-duration": `${word.length * pace}ms`,
          "--type-steps": word.length,
        } as CSSProperties}
      >
        {word}
      </span>
    </Fragment>
  ));
}

function RotatingRole() {
  const [turn, setTurn] = useState(0);
  const role = roles[turn % roles.length]!;
  const duration = role.length * 62;
  const delay = turn === 0 ? 1200 : 0;

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;

    function schedule() {
      window.clearTimeout(timer);
      const welcome = document.documentElement.dataset.welcome;
      if (!reducedMotion.matches && welcome !== "show" && welcome !== "hold") {
        timer = window.setTimeout(() => setTurn((value) => value + 1), delay + duration + 2000);
      }
    }

    schedule();
    const welcomeObserver = new MutationObserver((records) => {
      const state = document.documentElement.dataset.welcome;
      if (state === "exit" || (state === undefined && records.some((record) => record.oldValue === "show" || record.oldValue === "hold"))) schedule();
    });
    welcomeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-welcome"], attributeOldValue: true });
    reducedMotion.addEventListener("change", schedule);
    return () => {
      window.clearTimeout(timer);
      welcomeObserver.disconnect();
      reducedMotion.removeEventListener("change", schedule);
    };
  }, [delay, duration, turn]);

  return (
    <p className="hero-role">
      <span className="sr-only">{roles.join(", ")}</span>
      <span className="hero-role-visual" aria-hidden="true">
        <span
          key={turn}
          className="hero-role-word"
          data-ink={role}
          style={{
            "--role-width": `${role.length}ch`,
            "--role-steps": role.length,
            "--role-duration": `${duration}ms`,
            "--role-delay": `${delay}ms`,
          } as CSSProperties}
        >{role}</span>
      </span>
    </p>
  );
}

function HeroActions() {
  return (
    <div className="hero-actions">
      <div className="hero-action-buttons">
        {heroLinks.map(({ href, label }, index) => (
          <Link key={href} href={href} data-chromatic-glitch className={index === 0 ? "hero-action-primary" : "hero-action-secondary"}>
            {label} <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        ))}
      </div>
      <div className="hero-socials">
        {heroSocials.map(({ label, url }) => (
          <a key={label} href={url} target="_blank" rel="noopener noreferrer">
            <SocialLogo name={label} /> {label} <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  );
}

function TerminalBanner({ banner }: { banner: (typeof aiBanners)[number] }) {
  return (
    <figure className="terminal-banner" data-banner={banner.id}>
      <pre aria-hidden="true">{banner.art.join("\n")}</pre>
      <figcaption>{banner.name}</figcaption>
    </figure>
  );
}

function TerminalWelcome() {
  return (
    <div className="terminal-welcome">
      <CommandLine command="whoami" />
      <p className="terminal-welcome-name">{greeting} {SITE_CONFIG.ownerName}</p>
      <p>{roles.join(" · ")}</p>
      <div className="terminal-welcome-links">
        {heroLinks.map(({ href, label }) => (
          <Link key={href} href={href} className="terminal-result">{label}</Link>
        ))}
        {heroSocials.map(({ url, label }) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="terminal-result inline-flex items-center gap-1.5"><SocialLogo name={label} /> {label}</a>
        ))}
      </div>
      <p className="terminal-intro">Type <code>help</code> to explore.</p>
    </div>
  );
}

export function HeroSection() {
  const [view, setView] = useState<"intro" | "shell" | "returned">("intro");
  const terminalOpen = view === "shell";
  const matrix = useSyncExternalStore(subscribeAppearance, getAppearance, defaultAppearance) === "matrix";
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [showWelcome, setShowWelcome] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const nameTrigger = useRef<HTMLButtonElement>(null);
  const history = useRef<string[]>([]);
  const historyIndex = useRef(0);
  const draft = useRef("");
  const nextId = useRef(0);
  const previousBanner = useRef(-1);

  useEffect(() => {
    const screen = screenRef.current;
    if (screen && terminalOpen) screen.scrollTop = screen.scrollHeight;
  }, [entries, terminalOpen]);

  useEffect(() => {
    if (view === "shell") inputRef.current?.focus({ preventScroll: true });
    if (view === "returned") nameTrigger.current?.focus({ preventScroll: true });
  }, [view]);

  function clearScreen() {
    setShowWelcome(false);
    setEntries([]);
    inputRef.current?.focus({ preventScroll: true });
  }

  function focusShell(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element) || event.target.closest("a, input, button") ||
      window.getSelection()?.type === "Range") return;
    inputRef.current?.focus({ preventScroll: true });
    const screen = screenRef.current;
    if (screen) screen.scrollTop = screen.scrollHeight;
  }

  function closeShell() {
    setView("returned");
  }

  function run(raw: string) {
    const command = raw.trim();
    if (!command) return;

    history.current = [...history.current.slice(-49), command];
    historyIndex.current = history.current.length;
    draft.current = "";
    setInput("");

    const [name, ...args] = command.toLowerCase().split(/\s+/);
    if (name === "clear") {
      clearScreen();
      return;
    }
    if (name === "exit") {
      closeShell();
      return;
    }

    let reply: Reply;
    if (name === "echo") {
      const value = command.replace(/^echo\s*/i, "");
      reply = { text: value.replace(/^(["'])([\s\S]*)\1$/, "$2") };
    } else if (name === "date") {
      reply = { text: new Date().toLocaleString() };
    } else if (name === "matrix") {
      toggleAppearance();
      reply = { text: "Hero appearance switched." };
    } else if (name === "open" && args.length === 1) {
      const routes: Record<string, string> = { home: "/", about: "/about", skills: "/expertise", projects: "/projects", journey: "/journey", contact: "/contact" };
      const page = args[0]!;
      const href = Object.hasOwn(routes, page) ? routes[page] : undefined;
      reply = href ? { text: page, links: [{ label: `Open ${args[0]}`, href }] } : { text: "Available pages: home, about, skills, projects, journey, contact" };
    } else if (name === "find") {
      const keyword = args.join(" ");
      const matches = keyword ? PROJECTS.filter((project) =>
        [project.title, project.summary, ...project.stack].join(" ").toLowerCase().includes(keyword)) : [];
      reply = !keyword ? { text: "Try find python or find tensorflow." } : {
        text: matches.length ? `${matches.length} matching ${matches.length === 1 ? "project" : "projects"}.` : "No projects matched that keyword.",
        links: matches.map(({ slug, title }) => ({ href: `/projects/${slug}`, label: title })),
      };
    } else if (name === "history") {
      reply = { text: history.current.slice(-10).join("\n") };
    } else if (name === "theme") {
      reply = { text: togglePortfolioTheme() === "light" ? "Light theme enabled." : "Dark theme enabled." };
    } else if (name === "banner" && args.length === 0) {
      previousBanner.current = pickAiBanner(previousBanner.current);
      reply = { text: "", banner: aiBanners[previousBanner.current] };
    } else {
      reply = commands.get([name, ...args].join(" ")) ?? { text: `bash: ${name}: command not found. Type help for available commands.` };
    }

    const id = nextId.current++;
    setEntries((previous) => [...previous.slice(-19), { id, command, reply }]);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(input);
    if (input.trim().toLowerCase() !== "exit") inputRef.current?.focus({ preventScroll: true });
  }

  function recall(event: KeyboardEvent<HTMLInputElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
      event.preventDefault();
      clearScreen();
      return;
    }

    if (event.ctrlKey && (event.code === "KeyC" || event.key.toLowerCase() === "c") &&
      event.currentTarget.selectionStart === event.currentTarget.selectionEnd) {
      event.preventDefault();
      const id = nextId.current++;
      setEntries((previous) => [...previous.slice(-19), { id, command: `${input}^C`, reply: { text: "" } }]);
      historyIndex.current = history.current.length;
      draft.current = "";
      setInput("");
      return;
    }

    if (event.key === "Tab" && !event.shiftKey) {
      const prefix = input.trim().toLowerCase();
      const matches = [...commands.keys(), "banner", "matrix", "echo", "date", "open", "theme", "clear", "find", "history", "exit"].filter((name) => name.startsWith(prefix));
      const match = matches[0];
      if (prefix && matches.length === 1 && match && match !== prefix) {
        event.preventDefault();
        setInput(match);
      }
      return;
    }

    if ((event.key !== "ArrowUp" && event.key !== "ArrowDown") || history.current.length === 0) return;

    event.preventDefault();
    const end = history.current.length;
    if (event.key === "ArrowUp" && historyIndex.current === end) draft.current = input;

    const step = event.key === "ArrowUp" ? -1 : 1;
    historyIndex.current = Math.max(0, Math.min(end, historyIndex.current + step));
    setInput(history.current[historyIndex.current] ?? draft.current);
  }

  return (
    <section id={HOME_SECTION_IDS.home} data-home-section tabIndex={-1} aria-label={SITE_CONFIG.ownerName}
      data-hero-style={matrix ? "matrix" : "neon"} className="portfolio-hero relative isolate overflow-clip border-b border-border">
      <HeroLab matrix={matrix} />
      {matrix && <div className="matrix-rain" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <span key={i} style={{ "--rain-index": i, "--rain-delay": `${-(i % 7) * 1.45}s`, "--rain-duration": `${6 + i % 6}s` } as CSSProperties}>{"01アイウエオカキクケコサシスセソ".repeat(4)}</span>)}</div>}
      <div className="hero-stage relative mx-auto max-w-6xl px-4 sm:px-8">
        <div
          id="hero-terminal"
          className="terminal-hud hero-window"
          onClick={terminalOpen ? focusShell : undefined}
        >
          <div className="terminal-heading hero-chrome">
            <p className="hero-shell-host"><Terminal aria-hidden="true" /> {shellHost}:~</p>
            <div className="hero-window-controls" role="group" aria-label="Terminal window controls">
                {terminalOpen && (
                <button type="button" aria-label="Close terminal" title="Close terminal" onClick={closeShell}>
                  <X aria-hidden="true" />
                </button>
                )}
              </div>
          </div>
          <div id="hero-display" data-hero-view={view}>
            {terminalOpen ? (
              <div ref={screenRef} className="terminal-screen" role="region" aria-label="Terminal session" tabIndex={0}>
                <h1 className="sr-only">{SITE_CONFIG.ownerName}</h1>
                <div className="terminal-log" role="log" aria-label="Command output" aria-relevant="additions">
                  {showWelcome && <TerminalWelcome />}
                  {entries.map(({ id, command, reply }) => (
                    <div key={id} className="terminal-entry">
                      <CommandLine command={command} />
                      {reply.text && <p className="whitespace-pre-wrap">{reply.text}</p>}
                      {reply.banner && <TerminalBanner banner={reply.banner} />}
                      {reply.links && (
                        <ul className="flex flex-wrap gap-x-4">
                          {reply.links.map(({ label, href }) => {
                            const socialName = heroSocials.find((social) => social.url === href)?.label;
                            return (
                              <li key={href}><Link href={href} className="terminal-result inline-flex items-center gap-1.5">
                                {socialName && <SocialLogo name={socialName} />} {label}
                              </Link></li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
                <form onSubmit={submit} className="terminal-form">
                  <label htmlFor="portfolio-command" className="sr-only">Terminal command</label>
                  <ShellPrompt />
                  <div className="terminal-edit">
                    <input
                      ref={inputRef}
                      id="portfolio-command"
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") closeShell();
                        else recall(event);
                      }}
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="go"
                      maxLength={120}
                      placeholder=" "
                      aria-describedby="terminal-hint"
                    />
                    <span className="terminal-caret" aria-hidden="true" />
                  </div>
                </form>
                <p id="terminal-hint" className="sr-only">Enter runs the command. Use Up and Down for history, Tab to complete, and Escape to return to the hero.</p>
              </div>
            ) : (
              <div className="hero-intro">
                <div className="hero-identity" data-slice-container>
                  <h1 id="hero-title" className="hero-typed-title hero-title" aria-label={`Hello, I'm ${SITE_CONFIG.ownerName}`}>
                    <span className="hero-greeting"><TypedLine text={greeting} start={view === "intro" ? 220 : 0} pace={24} /></span>{" "}
                    <button ref={nameTrigger} type="button" className="hero-name" title="Open terminal" data-chromatic-glitch="hero"
                      aria-label={`Open terminal for ${SITE_CONFIG.ownerName}`} aria-controls="hero-display" aria-expanded={false}
                      onClick={() => setView("shell")}>
                      <TypedLine text={SITE_CONFIG.ownerName} start={view === "intro" ? 565 : 0} pace={41} />
                    </button>
                  </h1>
                  <RotatingRole />
                  <HeroActions />
                </div>
                <div className="hero-command-shortcuts" role="group" aria-label="Home section shortcuts">
                  {shortcuts.map(({ command, href }) => (
                    <a key={href} href={href} data-chromatic-glitch>
                      <span aria-hidden="true">$</span> {command}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}


