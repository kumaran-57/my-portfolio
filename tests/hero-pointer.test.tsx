import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PointerEffects } from "@/components/animations/PointerEffects";
import { HeroSection } from "@/components/hero/HeroSection";
import { aiBanners, pickAiBanner } from "@/components/hero/ai-banners";
import { resetWebGLSupportCache } from "@/hooks/useWebGLSupport";

function openTerminal() {
  fireEvent.click(screen.getByRole("button", { name: "Open terminal for Muthukumaran. R" }));
  return screen.getByRole("textbox", { name: "Terminal command" });
}

describe("Terminal hero", () => {
  it.each([false, true])("keeps the same shell with the static scene (reduced motion: %s)", (reducedMotion) => {
    resetWebGLSupportCache();
    const matchMedia = window.matchMedia;
    window.matchMedia = vi.fn((query: string) => ({
      matches: query.includes("no-preference") && !reducedMotion,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList));
    const context = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    try {
      render(<HeroSection />);
      expect(document.querySelector(".hero-lab-wall")).toBeInTheDocument();
      expect(document.querySelector(".hero-lab-orbit")).not.toBeInTheDocument();
      expect(document.querySelector(".hero-lab-live")).not.toBeInTheDocument();
      expect(context.mock.calls.length > 0).toBe(!reducedMotion);
      openTerminal();
      expect(screen.getByRole("log")).toHaveTextContent("AI Engineer");
    } finally {
      window.matchMedia = matchMedia;
      context.mockRestore();
      resetWebGLSupportCache();
    }
  });

  it.each(["neon", "matrix"])("keeps %s pointer-driven terminal perspective when WebGL is unavailable and after opening the shell", (appearance) => {
    if (appearance === "matrix") document.documentElement.dataset.appearance = "matrix";
    vi.useFakeTimers();
    resetWebGLSupportCache();
    const original = window.matchMedia;
    window.matchMedia = vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() } as unknown as MediaQueryList));
    const context = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { unmount } = render(<HeroSection />);
    const hero = screen.getByRole("region", { name: "Muthukumaran. R" });
    expect(hero).toHaveAttribute("data-hero-style", appearance);
    expect(Boolean(hero.querySelector(".hero-lab-city"))).toBe(appearance === "neon");
    const shell = document.getElementById("hero-terminal")!;
    vi.spyOn(hero, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 1000, 700));

    try {
      fireEvent.pointerMove(window, { pointerType: "mouse", clientX: 125, clientY: 150 });
      act(() => vi.advanceTimersByTime(300));
      expect(Number(shell.style.getPropertyValue("--hero-pointer-x"))).toBeLessThan(-0.5);
      expect(Number(shell.style.getPropertyValue("--hero-pointer-y"))).toBeLessThan(-0.35);
      expect(document.querySelector(".hero-lab-live")).not.toBeInTheDocument();

      openTerminal();
      fireEvent.pointerMove(screen.getByRole("textbox", { name: "Terminal command" }), { pointerType: "mouse", clientX: 875, clientY: 550 });
      act(() => vi.advanceTimersByTime(500));
      expect(Number(shell.style.getPropertyValue("--hero-pointer-x"))).toBeGreaterThan(0.5);
      expect(Number(shell.style.getPropertyValue("--hero-pointer-y"))).toBeGreaterThan(0.35);
      fireEvent.pointerMove(window, { pointerType: "mouse", clientX: 500, clientY: 900 });
      act(() => vi.advanceTimersByTime(900));
      expect(Number(shell.style.getPropertyValue("--hero-pointer-x"))).toBe(0);
      expect(Number(shell.style.getPropertyValue("--hero-pointer-y"))).toBe(0);
    } finally {
      unmount();
      window.matchMedia = original;
      context.mockRestore();
      resetWebGLSupportCache();
      vi.useRealTimers();
      delete document.documentElement.dataset.appearance;
    }
  });

  it("has seven distinct on-demand banners and skips the previous one", () => {
    expect(new Set(aiBanners.map(({ id }) => id)).size).toBe(7);
    expect(aiBanners.map((_, index) => pickAiBanner(3, index / 7))).not.toContain(3);
    expect(pickAiBanner(-1, 0.99)).toBe(6);
  });
  it("opens the hidden shell from the hero name and preserves the portfolio actions", () => {
    render(<HeroSection />);
    const name = screen.getByRole("heading", { name: "Hello, I'm Muthukumaran. R", level: 1 });
    expect(name).toHaveTextContent("Hello 👋, I'm Muthukumaran. R");
    const hero = screen.getByRole("region", { name: "Muthukumaran. R" });
    expect(hero).not.toHaveTextContent("neofetch");
    expect(hero).not.toHaveTextContent("AI/ML Engineer");
    expect(hero).not.toHaveTextContent("M.E. Computer Science");
    expect(hero).not.toHaveTextContent("I turn complex ideas into simple experiences.");
    expect(hero).not.toHaveTextContent("Researcher");
    expect(screen.getByRole("link", { name: "Explore Projects" })).toHaveAttribute("href", "/projects");
    expect(screen.queryByRole("figure")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Let's Connect" })).toHaveAttribute("href", "/contact");

    const terminal = document.getElementById("hero-terminal")!;
    expect(within(terminal).getByRole("heading", { name: "Hello, I'm Muthukumaran. R", level: 1 })).toBeVisible();
    expect(terminal).not.toHaveTextContent("I turn complex ideas into simple experiences.");
    expect(within(terminal).queryByRole("figure")).not.toBeInTheDocument();
    expect(within(terminal).getByRole("link", { name: "Explore Projects" })).toHaveAttribute("href", "/projects");
    expect(within(terminal).getByRole("link", { name: "Let's Connect" })).toHaveAttribute("href", "/contact");
    expect(screen.queryByRole("textbox", { name: "Terminal command" })).not.toBeInTheDocument();
    const input = openTerminal();
    expect(input).toBeVisible();
    expect(input).toHaveFocus();
    expect(within(terminal).queryByRole("button", { name: "Run command" })).not.toBeInTheDocument();
    expect(terminal).toHaveTextContent("mk@portfolio:~$");
    input.blur();
    fireEvent.click(screen.getByRole("region", { name: "Terminal session" }));
    expect(input).toHaveFocus();
    fireEvent.change(input, { target: { value: "ls" } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByRole("log")).toHaveTextContent("Case studies");
    expect(screen.getByRole("link", { name: "DFU-XAI" })).toHaveAttribute("href", "/projects/dfu-xai");
  });

  it.each([
    { command: "whoami", href: "#home-about" },
    { command: "ls skills", href: "#skills" },
    { command: "open projects", href: "#home-projects" },
    { command: "history", href: "#home-journey" },
    { command: "ping connect", href: "#home-contact" },
  ])("links the $command shortcut to its home section", ({ command, href }) => {
    render(<HeroSection />);
    expect(screen.getByRole("link", { name: command })).toHaveAttribute("href", href);
    expect(screen.queryByRole("log")).not.toBeInTheDocument();
  });

  it("holds completed roles for two seconds and loops", () => {
    vi.useFakeTimers();
    const { container, unmount } = render(<HeroSection />);
    const role = () => container.querySelector(".hero-role-word")?.textContent;
    try {
      expect(role()).toBe("AI Engineer");
      act(() => vi.advanceTimersByTime(1200 + 11 * 62 + 1999));
      expect(role()).toBe("AI Engineer");
      act(() => vi.advanceTimersByTime(1));
      expect(role()).toBe("ML Engineer");
      act(() => vi.advanceTimersByTime(11 * 62 + 2000));
      expect(role()).toBe("Full Stack Developer");
      act(() => vi.advanceTimersByTime(20 * 62 + 2000));
      expect(role()).toBe("AI Engineer");
    } finally {
      unmount();
      vi.useRealTimers();
    }
  });

  it("renders diagrams only for banner and keeps system replies simulated", () => {
    render(<HeroSection />);
    const input = openTerminal();
    const log = screen.getByRole("log");
    const run = (value: string) => {
      fireEvent.change(input, { target: { value } });
      fireEvent.submit(input.closest("form")!);
    };

    expect(within(log).queryByRole("figure")).not.toBeInTheDocument();
    run("banner");
    run("banner");
    const figs = within(log).getAllByRole("figure");
    expect(figs).toHaveLength(2);
    expect(new Set(figs.map((figure) => figure.dataset.banner)).size).toBe(2);
    run("uname -a");
    run("python --version");
    run("nvidia-smi");
    run("git status");
    expect(log).toHaveTextContent("Simulated system");
    expect(log).toHaveTextContent("Simulated runtime");
    expect(log).toHaveTextContent("Simulated GPU status");
    expect(log).toHaveTextContent("Simulated repository");
    run("ls ~/projects");
    expect(within(log).getByRole("link", { name: "DFU-XAI" })).toHaveAttribute("href", "/projects/dfu-xai");
  });

  it("searches projects and retains terminal output after returning to the hero", () => {
    render(<HeroSection />);
    const input = openTerminal();
    fireEvent.change(input, { target: { value: "find pytorch" } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByRole("log")).toHaveTextContent("matching project");
    fireEvent.click(screen.getByRole("button", { name: "Close terminal" }));
    expect(screen.queryByRole("textbox", { name: "Terminal command" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Hello, I'm Muthukumaran. R" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open terminal for Muthukumaran. R" })).toHaveFocus();
    openTerminal();
    expect(screen.getByRole("log")).toHaveTextContent("find pytorch");
  });

  it("returns profile, about, and project details through the new Linux-style commands", () => {
    render(<HeroSection />);
    const input = openTerminal();
    const log = within(screen.getByRole("log"));
    for (const value of ["neofetch", "cat about.txt", "ls projects"]) {
      fireEvent.change(input, { target: { value } });
      fireEvent.submit(input.closest("form")!);
    }
    expect(log.getByText(/OS: Linux \(simulated\)/)).toBeVisible();
    expect(log.getByText(/applying deep learning/)).toBeVisible();
    expect(log.getByRole("link", { name: "DFU-XAI" })).toHaveAttribute("href", "/projects/dfu-xai");
    fireEvent.keyDown(input, { key: "l", ctrlKey: true });
    expect(screen.getByRole("log")).toBeEmptyDOMElement();
  });

  it("handles history, command cancellation, and clearing the screen", () => {
    render(<HeroSection />);
    const input = openTerminal();
    const form = input.closest("form")!;
    expect(screen.getByRole("log")).toHaveTextContent("Muthukumaran. R");

    fireEvent.change(input, { target: { value: "cont" } });
    fireEvent.keyDown(input, { key: "Tab" });
    expect(input).toHaveValue("contact");
    fireEvent.change(input, { target: { value: "  CONTACT  " } });
    fireEvent.submit(form);
    expect(within(screen.getByRole("log")).getByRole("link", { name: "Ping Me" })).toHaveAttribute("href", "/contact");

    fireEvent.change(input, { target: { value: "draft" } });
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(input).toHaveValue("CONTACT");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input).toHaveValue("draft");
    fireEvent.keyDown(input, { key: "c", ctrlKey: true });
    expect(input).toHaveValue("");
    expect(screen.getByRole("log")).toHaveTextContent("draft^C");
    fireEvent.change(input, { target: { value: "missing" } });
    fireEvent.submit(form);
    expect(screen.getByRole("log")).toHaveTextContent("bash: missing: command not found");

    fireEvent.change(input, { target: { value: "clear" } });
    fireEvent.submit(form);
    expect(screen.getByRole("log")).toBeEmptyDOMElement();
    expect(input).toHaveFocus();
  });
});

describe("Cursor trail", () => {
  it.each([false, true])("respects reduced motion (%s) for trails and bursts", (reducedMotion) => {
    const media = vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: !reducedMotion,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList);
    const context = {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      arc: vi.fn(),
    };
    const canvasContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(context as unknown as CanvasRenderingContext2D);
    const frames = vi.spyOn(window, "requestAnimationFrame").mockReturnValue(1);
    const { unmount } = render(<PointerEffects />);

    try {
      fireEvent.pointerMove(document.body, { pointerType: "mouse", clientX: 18, clientY: 20 });
      fireEvent.pointerMove(document.body, { pointerType: "mouse", clientX: 30, clientY: 32 });
      fireEvent.pointerDown(document.body, {
        isPrimary: true,
        pointerType: "mouse",
        button: 0,
        clientX: 50,
        clientY: 75,
      });

      const draw = frames.mock.calls[0]?.[0];
      expect(Boolean(draw)).toBe(!reducedMotion);
      draw?.(performance.now());
      expect(context.lineTo).toHaveBeenCalledTimes(reducedMotion ? 0 : 13);
      expect(context.arc).toHaveBeenCalledTimes(reducedMotion ? 0 : 1);
    } finally {
      unmount();
      frames.mockRestore();
      canvasContext.mockRestore();
      media.mockRestore();
    }
  });
});
