import { afterEach, describe, expect, it, vi } from "vitest";

describe("SEO with and without a public site URL", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("omits absolute SEO URLs when the public origin is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    const { canonicalAlternates } = await import("@/data/site");
    const { default: robots } = await import("@/app/robots");
    const { default: sitemap } = await import("@/app/sitemap");

    expect(canonicalAlternates("/projects")).toBeUndefined();
    expect(robots().sitemap).toBeUndefined();
    expect(sitemap()).toEqual([]);
  });

  it("uses the configured origin for pages and project case studies", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://portfolio.example/");
    const { canonicalAlternates } = await import("@/data/site");
    const { default: robots } = await import("@/app/robots");
    const { default: sitemap } = await import("@/app/sitemap");

    expect(canonicalAlternates("/projects")).toEqual({
      canonical: "https://portfolio.example/projects",
    });
    expect(robots().sitemap).toBe("https://portfolio.example/sitemap.xml");
    expect(sitemap()).toEqual(expect.arrayContaining([
      expect.objectContaining({ url: "https://portfolio.example/projects/dfu-xai" }),
    ]));
  });

  it("retains the repository path in GitHub Pages URLs and public assets", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://kumaran-57.github.io/my-portfolio/");
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/my-portfolio");
    const { canonicalAlternates } = await import("@/data/site");
    const { publicPath, appPathname } = await import("@/lib/site-path");
    const { default: sitemap } = await import("@/app/sitemap");
    expect(canonicalAlternates("/projects")?.canonical).toBe("https://kumaran-57.github.io/my-portfolio/projects");
    expect(sitemap()).toEqual(expect.arrayContaining([
      expect.objectContaining({ url: "https://kumaran-57.github.io/my-portfolio/projects/dfu-xai" }),
    ]));
    expect(publicPath("/icons/logo.png")).toBe("/my-portfolio/icons/logo.png");
    expect(appPathname("/my-portfolio/projects/")).toBe("/projects");
    expect(appPathname("/my-portfolio/")).toBe("/");
  });
});
