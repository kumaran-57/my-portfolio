import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { TextGlitch } from "@/components/animations/TextGlitch";
import { ScrollTyping, isScrollTyping } from "@/components/animations/ScrollTyping";
import { measureTextRuns } from "@/lib/text-runs";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/lib/text-runs", () => ({ measureTextRuns: vi.fn(() => []) }));

it("glitches page text and opted-in labels while respecting reduced motion", () => {
  const originalMatchMedia = window.matchMedia;
  const preference = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() };
  window.matchMedia = vi.fn(() => preference as unknown as MediaQueryList);
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  const { unmount } = render(
    <>
      <TextGlitch />
      <main><p>Ordinary paragraph</p></main>
      <button data-chromatic-glitch>Explore projects</button>
    </>,
  );

  try {
    const paragraph = screen.getByText("Ordinary paragraph");
    const cta = screen.getByRole("button", { name: "Explore projects" });
    Object.defineProperty(paragraph, "animate", { value: vi.fn() });
    Object.defineProperty(cta, "animate", { value: vi.fn() });
    preference.matches = true;
    fireEvent.click(paragraph);
    fireEvent.click(cta);
    expect(measureTextRuns).not.toHaveBeenCalled();

    preference.matches = false;
    fireEvent.click(paragraph);
    fireEvent.click(cta);
    expect(measureTextRuns).toHaveBeenNthCalledWith(1, paragraph);
    expect(measureTextRuns).toHaveBeenNthCalledWith(2, cta);
  } finally {
    unmount();
    window.matchMedia = originalMatchMedia;
    hidden.mockRestore();
  }
});

it("restarts colored text separation on input and respects reduced motion", () => {
  const originalMatchMedia = window.matchMedia;
  const preference = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() };
  window.matchMedia = vi.fn(() => preference as unknown as MediaQueryList);
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  const { unmount } = render(<><TextGlitch /><input aria-label="Command" /><textarea aria-label="Message" /></>);

  try {
    const command = screen.getByRole("textbox", { name: "Command" });
    const message = screen.getByRole("textbox", { name: "Message" });
    const previous = { cancel: vi.fn(), onfinish: null };
    const current = { cancel: vi.fn(), onfinish: null };
    const animate = vi.fn().mockReturnValueOnce(previous).mockReturnValue(current);
    Object.defineProperty(command, "animate", { value: animate });
    Object.defineProperty(message, "animate", { value: animate });

    fireEvent.input(command, { target: { value: "w" } });
    fireEvent.input(command, { target: { value: "wh" } });
    expect(previous.cancel).toHaveBeenCalledOnce();
    expect(animate.mock.calls[1]?.[0]).toContainEqual(expect.objectContaining({ textShadow: "var(--ink-crossed)" }));
    fireEvent.input(message, { target: { value: "Hi" } });
    expect(animate).toHaveBeenCalledTimes(3);
    preference.matches = true;
    fireEvent.input(message, { target: { value: "Hello" } });
    expect(animate).toHaveBeenCalledTimes(3);
  } finally {
    unmount();
    window.matchMedia = originalMatchMedia;
    hidden.mockRestore();
  }
});

it("keeps scroll typing and its chromatic animation synchronized for the entire reveal", () => {
  let intersect!: IntersectionObserverCallback;
  const observer = { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: IntersectionObserverCallback) {
      intersect = callback;
      return observer;
    }
  });
  const animation = { cancel: vi.fn(), onfinish: null as (() => void) | null };
  const glitch = { cancel: vi.fn(), onfinish: null };
  const animate = vi.fn().mockReturnValueOnce(animation).mockReturnValueOnce(glitch);
  const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "animate");
  Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
  const text = "A full paragraph should retain the glitch while every line is being typed.";
  vi.mocked(measureTextRuns).mockReturnValueOnce([{ text, rect: new DOMRect(0, 0, 500, 20), style: {} as CSSStyleDeclaration }]);
  const { unmount } = render(<><ScrollTyping /><main><p>{text}</p></main></>);

  try {
    const paragraph = screen.getByText(text);
    expect(paragraph).not.toHaveAttribute("data-scroll-type");
    expect(observer.observe).toHaveBeenCalledWith(paragraph);
    const rect = new DOMRect(0, 0, 500, 20);
    intersect([{ target: paragraph, isIntersecting: true, intersectionRatio: 1, boundingClientRect: rect,
      intersectionRect: rect, rootBounds: rect, time: 0 }], observer as unknown as IntersectionObserver);
    const duration = Math.min(1100, Math.max(260, text.length * 10));
    expect(isScrollTyping(paragraph)).toBe(true);
    expect(paragraph).not.toHaveAttribute("data-scroll-type");
    expect(paragraph).not.toHaveAttribute("style");
    expect(animate).toHaveBeenNthCalledWith(1, expect.any(Array), expect.objectContaining({ duration }));
    expect(animate).toHaveBeenNthCalledWith(2, expect.arrayContaining([expect.objectContaining({ textShadow: "var(--ink-crossed)" })]), expect.objectContaining({ duration }));
    animation.onfinish?.();
    expect(isScrollTyping(paragraph)).toBe(false);
    expect(glitch.cancel).toHaveBeenCalled();
    expect(paragraph).not.toHaveAttribute("data-scroll-type");
    expect(paragraph.style.getPropertyValue("--scroll-type-duration")).toBe("");
  } finally {
    unmount();
    if (original) Object.defineProperty(HTMLElement.prototype, "animate", original);
    else Reflect.deleteProperty(HTMLElement.prototype, "animate");
    vi.unstubAllGlobals();
  }
});
