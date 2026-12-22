"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { ArchitectureNode } from "@/types/portfolio";

const TONE_CLASSES: Record<NonNullable<ArchitectureNode["tone"]>, string> = {
  gold: "border-gold/50 bg-gold/5",
  blue: "border-digital-blue/50 bg-digital-blue/5",
  crimson: "border-crimson/50 bg-crimson/5",
  neutral: "border-border bg-obsidian",
};

const TONE_LABEL: Record<NonNullable<ArchitectureNode["tone"]>, string> = {
  gold: "text-gold",
  blue: "text-digital-blue",
  crimson: "text-crimson",
  neutral: "text-ivory",
};

export function ArchitectureDiagram({
  nodes,
  title = "How it works",
}: {
  nodes: ArchitectureNode[];
  title?: string;
}) {
  const [activeId, setActiveId] = useState<string>(nodes[0]?.id ?? "");

  if (!nodes.length) return null;

  const activeNode = nodes.find((n) => n.id === activeId) ?? nodes[0];

  return (
    <section
      aria-label={title}
      className="rounded-sm border border-border bg-graphite p-6"
    >
      <h2 className="mb-4 text-lg font-semibold text-ivory">{title}</h2>

      <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
        {nodes.map((node, idx) => {
          const tone = node.tone ?? "neutral";
          const isSelected = activeNode?.id === node.id;
          return (
            <div
              key={node.id}
              className="flex flex-1 flex-col items-center gap-3 lg:flex-row"
            >
              <button
                type="button"
                onClick={() => setActiveId(node.id)}
                aria-pressed={isSelected}
                className={`w-full flex-1 rounded-sm border p-4 text-left transition-all ${
                  TONE_CLASSES[tone]
                } ${
                  isSelected
                    ? "ring-1 ring-gold translate-y-[-1px]"
                    : "opacity-80 hover:opacity-100"
                }`}
              >
                <span className={`font-heading text-sm font-semibold ${TONE_LABEL[tone]}`}>
                  {node.label}
                </span>
              </button>
              {idx < nodes.length - 1 ? (
                <ArrowRight
                  className="h-4 w-4 shrink-0 rotate-90 text-muted lg:rotate-0"
                  aria-hidden="true"
                />
              ) : null}
            </div>
          );
        })}
      </div>

      {activeNode ? (
        <div className="mt-5 border-t border-border pt-4 text-xs">
          <p className="text-sm text-muted">{activeNode.detail}</p>
        </div>
      ) : null}
    </section>
  );
}
