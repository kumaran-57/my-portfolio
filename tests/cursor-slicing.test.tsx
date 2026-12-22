import { act, fireEvent, render, screen } from "@testing-library/react";
import Image from "next/image";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JourneyTimeline } from "@/components/journey/JourneyTimeline";
import { JOURNEY_ITEMS } from "@/data/journey";
import { CursorSlicing } from "@/components/animations/CursorSlicing";
import { slicePolygons, sliceRectangle, splitSlice } from "@/lib/slice-polygons";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("Mouse trail game", () => {
  it("splits across a diagonal into two complementary shapes", () => {
    const [above, below] = slicePolygons(50, 50, 1, 1);
    expect(above).toContain("100.00% 0.00%");
    expect(below).toContain("0.00% 100.00%");
    expect(above).toContain("100.00% 100.00%");
    expect(below).toContain("100.00% 100.00%");
  });

  it("divides existing pieces again when a second cut crosses them", () => {
    const halves = splitSlice(sliceRectangle, 50, 50, 1, 0);
    expect(halves.flatMap((piece) => splitSlice(piece, 50, 50, 0, 1))).toHaveLength(4);
  });

  it("asks after a shake, slices only on acceptance, and restores the original", () => {
    vi.useFakeTimers();
    const { container, unmount } = render(
      <>
        <CursorSlicing />
        <main>
          <h1>Test heading</h1><Image src="/test.png" alt="Test image" width={300} height={120} />
          <div data-testid="scroller"><div data-testid="card" className="skill-card"><div data-testid="card-space">Skill card</div></div></div>
        </main>
      </>
    );
    const heading = screen.getByRole("heading");
    const image = screen.getByRole("img");
    const scroller = screen.getByTestId("scroller");
    const card = screen.getByTestId("card");
    const cardSpace = screen.getByTestId("card-space");
    const bounds = new DOMRect(0, 0, 300, 120);
    vi.spyOn(heading, "getBoundingClientRect").mockReturnValue(bounds);
    vi.spyOn(image, "getBoundingClientRect").mockReturnValue(bounds);
    vi.spyOn(card, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 140, 300, 120));
    const originalHitTest = Object.getOwnPropertyDescriptor(document, "elementFromPoint");
    const hit = vi.fn<(x: number, y: number) => Element | null>(() => heading);
    Object.defineProperty(document, "elementFromPoint", { configurable: true, value: hit });
    let time = 0;
    vi.spyOn(performance, "now").mockImplementation(() => time);

    function move(x: number, y = 55) {
      time += 28;
      fireEvent.pointerMove(window, { pointerType: "mouse", clientX: x, clientY: y, buttons: 0 });
    }

    try {
      [10, 110, 210, 310, 410, 510, 610, 710].forEach((x) => move(x));
      expect(screen.queryByText("Wanna play with mouse trails?")).not.toBeInTheDocument();

      time += 320;
      for (let step = 0; step < 24; step++) {
        const angle = step * Math.PI / 6;
        move(150 + 80 * Math.cos(angle), 150 + 80 * Math.sin(angle));
      }
      expect(screen.queryByText("Wanna play with mouse trails?")).not.toBeInTheDocument();

      time += 320;
      [10, 100, 10, 100, 10].forEach((x) => {
        move(x);
        fireEvent.scroll(scroller);
      });
      expect(screen.getByText("Wanna play with mouse trails?")).toBeInTheDocument();
      expect(heading).not.toHaveAttribute("data-pointer-sliced");

      fireEvent.click(screen.getByRole("button", { name: "No thanks" }));
      expect(screen.queryByText("Wanna play with mouse trails?")).not.toBeInTheDocument();
      [10, 100, 10, 100, 10].forEach((x) => move(x));
      expect(screen.getByText("Wanna play with mouse trails?")).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /yes/i }));
      move(10);
      move(100);
      expect(heading).toHaveAttribute("data-pointer-sliced");
      expect(container.querySelectorAll(".slice-fragment-half")).toHaveLength(2);
      expect(container.querySelector(".slice-slash")).toBeInTheDocument();
      const halves = [...container.querySelectorAll<HTMLElement>(".slice-fragment-half")];
      expect(Number.parseFloat(halves[0]!.style.getPropertyValue("--slice-y"))).toBeLessThan(0);
      expect(Number.parseFloat(halves[1]!.style.getPropertyValue("--slice-y"))).toBeGreaterThan(0);
      fireEvent.scroll(scroller);
      expect(heading).toHaveAttribute("data-pointer-sliced");
      time += 120;
      move(100, 115);
      expect(container.querySelectorAll(".slice-fragment-half").length).toBeGreaterThan(2);

      act(() => { vi.advanceTimersByTime(2200); });
      expect(heading).not.toHaveAttribute("data-pointer-sliced");

      const restoreCaret = Object.getOwnPropertyDescriptor(document, "caretPositionFromPoint");
      const restoreRects = Object.getOwnPropertyDescriptor(Range.prototype, "getClientRects");
      Object.defineProperty(document, "caretPositionFromPoint", {
        configurable: true,
        value: (x: number) => ({ offsetNode: heading.firstChild, offset: x < 130 ? 2 : 7 }),
      });
      Object.defineProperty(Range.prototype, "getClientRects", {
        configurable: true,
        value(this: Range) { return [this.startOffset === 0 ? new DOMRect(10, 40, 110, 30) : new DOMRect(130, 40, 155, 30)]; },
      });
      try {
        time += 300;
        move(10);
        move(280);
        expect(heading).toHaveAttribute("data-slice-words");
        expect(heading).not.toHaveAttribute("data-pointer-sliced");
        expect(container.querySelectorAll(".slice-fragment")).toHaveLength(2);
        act(() => { vi.advanceTimersByTime(2200); });
        expect(heading).not.toHaveAttribute("data-slice-words");
      } finally {
        if (restoreCaret) Object.defineProperty(document, "caretPositionFromPoint", restoreCaret);
        else Reflect.deleteProperty(document, "caretPositionFromPoint");
        if (restoreRects) Object.defineProperty(Range.prototype, "getClientRects", restoreRects);
        else Reflect.deleteProperty(Range.prototype, "getClientRects");
      }

      hit.mockReturnValue(image);
      time += 300;
      move(10);
      move(100);
      expect(image).toHaveAttribute("data-pointer-sliced");
      hit.mockReturnValue(cardSpace);
      time += 300;
      move(10, 195);
      move(100, 195);
      expect(card).toHaveAttribute("data-pointer-sliced");
      fireEvent.scroll(scroller);
      expect(card).not.toHaveAttribute("data-pointer-sliced");
      expect(image).toHaveAttribute("data-pointer-sliced");
      fireEvent.click(screen.getByRole("button", { name: "Stop slicing" }));
      expect(image).not.toHaveAttribute("data-pointer-sliced");
    } finally {
      unmount();
      if (originalHitTest) Object.defineProperty(document, "elementFromPoint", originalHitTest);
      else Reflect.deleteProperty(document, "elementFromPoint");
    }
  });
});

it.each([
  { preview: true, matrix: false },
  { preview: true, matrix: true },
  { preview: false, matrix: false },
  { preview: false, matrix: true },
])("restores Journey chapter text after repeated cuts (preview=$preview, matrix=$matrix)", ({ preview, matrix }) => {
  vi.useFakeTimers();
  const root = document.documentElement;
  if (matrix) root.dataset.appearance = "matrix";
  const { container, unmount } = render(<><CursorSlicing /><main><JourneyTimeline items={JOURNEY_ITEMS} preview={preview} /></main></>);
  const summary = container.querySelector<HTMLElement>(".journey-summary")!;
  const title = summary.querySelector<HTMLElement>("h3")!;
  const originalText = summary.textContent;
  const originalHit = Object.getOwnPropertyDescriptor(document, "elementFromPoint");
  Object.defineProperty(document, "elementFromPoint", { configurable: true, value: () => title });
  vi.spyOn(summary, "getBoundingClientRect").mockReturnValue(new DOMRect(20, 20, 300, 110));
  let time = 0;
  vi.spyOn(performance, "now").mockImplementation(() => time);
  function move(x: number, y = 65) {
    time += 28;
    fireEvent.pointerMove(window, { pointerType: "mouse", clientX: x, clientY: y, buttons: 0 });
  }
  try {
    [30, 130, 30, 130, 30].forEach((x) => move(x));
    fireEvent.click(screen.getByRole("button", { name: /yes/i }));
    move(30);
    move(160);
    expect(summary).toHaveAttribute("data-pointer-sliced");
    expect(container.querySelector(".slice-layer")).toHaveTextContent(title.textContent!);
    time += 125;
    move(160, 125);
    expect(container.querySelectorAll(".slice-fragment-half").length).toBeGreaterThan(2);
    act(() => vi.advanceTimersByTime(1800));
    expect(summary).not.toHaveAttribute("data-pointer-sliced");
    expect(summary).not.toHaveAttribute("data-slice-words");
    expect(summary.textContent).toBe(originalText);
    expect(container.querySelectorAll(".slice-fragment")).toHaveLength(0);
    expect(summary.closest("details")).toHaveAttribute("open");
  } finally {
    unmount();
    delete root.dataset.appearance;
    if (originalHit) Object.defineProperty(document, "elementFromPoint", originalHit);
    else Reflect.deleteProperty(document, "elementFromPoint");
  }
});
