import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HeroCanvasWrapper } from "@/components/3d/HeroCanvasWrapper";
import { ProjectsExplorer } from "@/components/projects/ProjectsExplorer";
import { ADDITIONAL_PROJECTS, FEATURED_PROJECTS } from "@/data/projects";
import { resetWebGLSupportCache } from "@/hooks/useWebGLSupport";

function mockMatchMedia(reducedMotion: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion") ? reducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("Hero 3D fallback & interactive components", () => {
  beforeEach(() => {
    resetWebGLSupportCache();
    vi.restoreAllMocks();
  });

  it("mounts 3D scene in reduced-motion still mode when prefers-reduced-motion is enabled and allows toggling spin", () => {
    mockMatchMedia(true);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      {} as unknown as RenderingContext
    );

    render(<HeroCanvasWrapper />);
    const container = screen.getByTestId("webgl-hero-container");
    expect(container).toBeInTheDocument();
    expect(container).toHaveAttribute("data-motion-mode", "reduced");

    const spinToggle = screen.getByRole("button", { name: /Spin: Off/i });
    fireEvent.click(spinToggle);
    expect(container).toHaveAttribute("data-motion-mode", "active");
  });

  it("renders static hero fallback when WebGL is unavailable", () => {
    mockMatchMedia(false);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    render(<HeroCanvasWrapper />);
    const fallback = screen.getByTestId("static-hero-fallback");
    expect(fallback).toBeInTheDocument();
    expect(fallback).toHaveAttribute("data-fallback-reason", "no-webgl");
  });

  it("mounts WebGL hero container with active motion and interactive mode HUD", () => {
    mockMatchMedia(false);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      {} as unknown as RenderingContext
    );

    render(<HeroCanvasWrapper />);
    const container = screen.getByTestId("webgl-hero-container");
    expect(container).toBeInTheDocument();
    expect(container).toHaveAttribute("data-motion-mode", "active");

    const neuralBtn = screen.getByRole("button", { name: "Neural Grid" });
    expect(neuralBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(neuralBtn);
    expect(neuralBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("shows both selected and other projects by default", () => {
    render(<ProjectsExplorer featured={FEATURED_PROJECTS} additional={ADDITIONAL_PROJECTS} />);
    expect(screen.getByRole("link", { name: "DFU-XAI" })).toHaveAttribute("href", "/projects/dfu-xai");
    expect(screen.getByRole("link", { name: "IoT Dust Monitoring System" })).toHaveAttribute("href", "/projects/iot-dust-monitoring");
  });

  it("filters projects interactively by category and search keyword", () => {
    render(
      <ProjectsExplorer
        featured={FEATURED_PROJECTS}
        additional={ADDITIONAL_PROJECTS}
      />
    );

    const iotBtn = screen.getByRole("button", { name: "IoT & Hardware" });
    fireEvent.click(iotBtn);
    expect(screen.getByText("IoT Dust Monitoring System")).toBeInTheDocument();
    expect(screen.queryByText("DocToYou")).not.toBeInTheDocument();

    const searchInput = screen.getByRole("searchbox", { name: "Search projects" });
    fireEvent.change(searchInput, { target: { value: "Blynk" } });
    expect(screen.getByText("Gas Leakage Detection System")).toBeInTheDocument();
    expect(screen.queryByText("IoT Dust Monitoring System")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reset Filters" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Filter projects by collection" }), { target: { value: "diploma" } });
    expect(screen.getByRole("link", { name: "Sound Genre Predictor" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "DFU-XAI" })).not.toBeInTheDocument();
  });
});
