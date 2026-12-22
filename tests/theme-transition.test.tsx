import { act, fireEvent, render, screen } from "@testing-library/react";
import Link from "next/link";
import { afterEach, expect, it, vi } from "vitest";
import { ThemeTransition } from "@/components/animations/ThemeTransition";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { ChromaticTransition } from "@/components/animations/ChromaticTransition";
import { THEME_TRANSITION_MS } from "@/lib/theme";

afterEach(() => {
  vi.useRealTimers();
  window.localStorage.removeItem("portfolio-theme");
  delete document.documentElement.dataset.theme;
});

it("changes the page palette while the nonblocking scene is still playing", () => {
  vi.useFakeTimers();
  const { container } = render(<><ThemeToggle /><ThemeTransition /><ChromaticTransition /><Link href="/projects">Projects</Link></>);
  const toggle = screen.getByRole("button", { name: "Light theme" });
  expect(toggle.querySelector(".theme-reactor")).toBeInTheDocument();

  fireEvent.click(toggle);
  expect(container.querySelector('[data-scene="sunrise"]')).toBeInTheDocument();
  expect(container.querySelectorAll(".theme-drone")).toHaveLength(5);
  expect(screen.getByRole("link", { name: "Projects" })).toBeVisible();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(toggle).toHaveAttribute("aria-pressed", "false");

  act(() => { vi.advanceTimersByTime(Math.ceil(THEME_TRANSITION_MS * .42)); });
  expect(toggle).toHaveAttribute("aria-pressed", "true");
  expect(toggle.querySelector(".theme-bat")).toBeInTheDocument();
  expect(container.querySelector('.theme-veil [data-glitch-kind="theme"] [data-body="sun"]')).toBeInTheDocument();
  expect(container.querySelector('.theme-veil .theme-scene-glitch')).toBeInTheDocument();
  expect(container.querySelector('[data-scene="sunrise"]')).toBeInTheDocument();
  expect(container.querySelectorAll(".theme-drone")).toHaveLength(5);
  expect(container.querySelector('.chromatic-transition')).not.toBeInTheDocument();

  act(() => { vi.advanceTimersByTime(THEME_TRANSITION_MS); });
  expect(container.querySelector(".theme-veil")).not.toBeInTheDocument();

  fireEvent.click(toggle);
  expect(container.querySelector('.theme-veil[data-scene="nightfall"] [data-glitch-kind="theme"] .theme-fallback-flock')).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(Math.ceil(THEME_TRANSITION_MS * .42)); });
  expect(toggle.querySelector(".theme-reactor")).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(THEME_TRANSITION_MS); });
  expect(container.querySelector(".theme-veil")).not.toBeInTheDocument();
});
