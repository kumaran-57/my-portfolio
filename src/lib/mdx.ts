import fs from "node:fs/promises";
import path from "node:path";
import type { ComponentType } from "react";
import matter from "gray-matter";
import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import * as runtime from "react/jsx-runtime";

const PROJECTS_CONTENT_DIR = path.join(process.cwd(), "src", "content", "projects");

export interface CompiledProjectCaseStudy {
  slug: string;
  frontmatter: Record<string, unknown>;
  Content: ComponentType<{ components?: Record<string, ComponentType<unknown>> }>;
}

export async function getProjectCaseStudySlugs(): Promise<string[]> {
  try {
    const entries = await fs.readdir(PROJECTS_CONTENT_DIR, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".mdx"))
      .map((entry) => entry.name.replace(/\.mdx$/, ""));
  } catch {
    return [];
  }
}

export async function getRawProjectMdx(
  slug: string
): Promise<{ content: string; data: Record<string, unknown> } | null> {
  const safeSlug = slug.replace(/[^a-z0-9-]/gi, "");
  if (!safeSlug || safeSlug !== slug) {
    return null;
  }

  const filePath = path.join(PROJECTS_CONTENT_DIR, `${safeSlug}.mdx`);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = matter(raw);
    return {
      content: parsed.content,
      data: parsed.data as Record<string, unknown>,
    };
  } catch {
    return null;
  }
}

export async function compileProjectMdx(
  slug: string
): Promise<CompiledProjectCaseStudy | null> {
  const raw = await getRawProjectMdx(slug);
  if (!raw) return null;

  const evaluated = await evaluate(raw.content, {
    Fragment: runtime.Fragment,
    jsx: runtime.jsx,
    jsxs: runtime.jsxs,
    remarkPlugins: [remarkGfm],
    development: false,
  });

  return {
    slug,
    frontmatter: raw.data,
    Content: evaluated.default as CompiledProjectCaseStudy["Content"],
  };
}
