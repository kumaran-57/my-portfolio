import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProjectsExplorer } from "@/components/projects/ProjectsExplorer";
import { ADDITIONAL_PROJECTS, FEATURED_PROJECTS } from "@/data/projects";

describe("Project explorer", () => {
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
