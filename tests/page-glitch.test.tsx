import { act, fireEvent, render, screen } from "@testing-library/react";
import Link from "next/link";
import { expect, it, vi } from "vitest";
import Loading from "@/app/loading";
import { PageGlitch } from "@/components/animations/PageGlitch";
import { ChromaticTransition } from "@/components/animations/ChromaticTransition";

const navigation = vi.hoisted(() => ({ pathname: "/", router: { push: vi.fn(), replace: vi.fn() } }));
vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname, useRouter: () => navigation.router }));

it("navigates immediately and settles the incoming glitch in the correct direction", () => {
  vi.useFakeTimers();
  const original = Object.getOwnPropertyDescriptor(document, "startViewTransition");
  Object.defineProperty(document, "startViewTransition", { configurable: true, value: undefined });
  const root = document.documentElement;
  window.history.replaceState(null, "", "/");
  const app = () => <><ChromaticTransition /><PageGlitch /><main id="main-content"><h1>Portfolio</h1><Link href="/projects">Projects</Link><Link href="/">Home</Link></main></>;
  const { rerender, unmount, container } = render(app());

  try {
    fireEvent.click(screen.getByRole("link", { name: "Projects" }));
    expect(root.dataset.pageFallback).toBe("out");
    expect(root.dataset.pageDirection).toBe("forward");
    expect(container.querySelector('[data-glitch-kind="page"]')).toBeInTheDocument();
    expect(navigation.router.push).toHaveBeenCalledWith("/projects");

    navigation.pathname = "/projects";
    window.history.pushState(null, "", "/projects");
    rerender(app());
    expect(root.dataset.pageFallback).toBe("in");
    act(() => vi.advanceTimersByTime(200));
    expect(root.dataset.pageFallback).toBe("in");
    act(() => vi.advanceTimersByTime(120));
    expect(root).not.toHaveAttribute("data-page-fallback");

    fireEvent.click(screen.getByRole("link", { name: "Home" }));
    expect(root.dataset.pageDirection).toBe("back");
    expect(navigation.router.push).toHaveBeenLastCalledWith("/");
  } finally {
    unmount();
    vi.useRealTimers();
    navigation.pathname = "/";
    navigation.router.push.mockReset();
    window.history.replaceState(null, "", "/");
    if (original) Object.defineProperty(document, "startViewTransition", original);
    else Reflect.deleteProperty(document, "startViewTransition");
  }
});

it.each(["neon", "matrix"])("waits for the actual route content while the %s loading glitch is visible", async (appearance) => {
  vi.useFakeTimers();
  const root = document.documentElement;
  if (appearance === "matrix") root.dataset.appearance = "matrix";
  else delete root.dataset.appearance;
  window.history.replaceState(null, "", "/");
  const app = (loading = false) => <><ChromaticTransition /><PageGlitch /><main id="main-content">{loading ? <Loading /> : <h1>Portfolio</h1>}<Link href="/projects">Projects</Link></main></>;
  const { rerender, unmount, container } = render(app());
  try {
    fireEvent.click(screen.getByRole("link", { name: "Projects" }));
    expect(navigation.router.push).toHaveBeenCalledWith("/projects");
    navigation.pathname = "/projects";
    window.history.pushState(null, "", "/projects");
    rerender(app(true));
    expect(root.dataset.pageFallback).toBe("loading");
    expect(container.querySelectorAll(".route-loading-signal > span")).toHaveLength(5);
    expect(screen.getByText("Loading page")).toHaveClass("sr-only");
    act(() => vi.advanceTimersByTime(1000));
    expect(root.dataset.pageFallback).toBe("loading");
    await act(async () => { rerender(app(false)); });
    expect(root.dataset.pageFallback).toBe("in");
    expect(container.querySelector(appearance === "matrix" ? ".matrix-transition" : ".chromatic-transition")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(320));
    expect(root).not.toHaveAttribute("data-page-fallback");
  } finally {
    unmount();
    vi.useRealTimers();
    navigation.pathname = "/";
    navigation.router.push.mockReset();
    window.history.replaceState(null, "", "/");
    delete root.dataset.appearance;
  }
});
