import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HOME_SECTION_IDS, PRIMARY_NAV_ITEMS } from "@/data/navigation";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

it("tracks the sticky header boundary and follows click and history intent", async () => {
  let topPositions = [0, 680, 970, 1740, 2450, 3140];
  const observers = new Set<IntersectionObserverCallback>();
  class TestObserver {
    constructor(callback: IntersectionObserverCallback) { observers.add(callback); }
    observe() {}
    disconnect() {}
  }

  vi.stubGlobal("IntersectionObserver", TestObserver);
  const scrollHeight = vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(4200);
  const bounds = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const index = PRIMARY_NAV_ITEMS.findIndex(({ sectionId }) => sectionId === this.id);
    return new DOMRect(0, topPositions[index] ?? 0, 100, 100);
  });
  window.history.replaceState(null, "", "/");
  const { unmount } = render(
    <>
      <SiteHeader />
      {PRIMARY_NAV_ITEMS.map(({ sectionId }) => <section key={sectionId} id={sectionId} />)}
    </>,
  );

  function notify() {
    act(() => observers.forEach((callback) => callback([], {} as IntersectionObserver)));
  }

  try {
    const nav = within(screen.getByRole("navigation", { name: "Primary navigation" }));
    const expectActive = (label: string) =>
      expect(nav.getByRole("link", { name: label })).toHaveAttribute("aria-current", label === "Home" ? "page" : "location");
    expectActive("Home");
    expect(screen.getByRole("navigation", { name: "Primary navigation" }).querySelector(".site-nav-underline"))
      .toHaveAttribute("data-positioned");
    expect(nav.getAllByRole("link")).toHaveLength(6);
    expect(nav.queryByRole("link", { name: "Research" })).not.toBeInTheDocument();

    // The About section straddles the activation line without taking focus yet.
    topPositions = topPositions.map((top) => top - 649);
    notify();
    await waitFor(() => expectActive("Home"));
    topPositions = topPositions.map((top) => top - 15);
    notify();
    await waitFor(() => expectActive("About"));

    const projects = nav.getByRole("link", { name: "Projects" });
    expect(projects).toHaveAttribute("href", "/projects");

    const scrollIntoView = vi.fn();
    Object.defineProperty(document.getElementById(HOME_SECTION_IDS.skills), "scrollIntoView", { value: scrollIntoView });
    window.history.replaceState(null, "", `/#${HOME_SECTION_IDS.skills}`);
    fireEvent(window, new HashChangeEvent("hashchange"));
    expectActive("Skills");
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: "start", behavior: "auto" });
  } finally {
    unmount();
    window.history.replaceState(null, "", "/");
    bounds.mockRestore();
    scrollHeight.mockRestore();
    vi.unstubAllGlobals();
  }
});
