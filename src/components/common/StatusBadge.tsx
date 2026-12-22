import type { ImplementationStatus } from "@/types/portfolio";

const STATUS_META: Record<
  ImplementationStatus,
  { label: string; dotClass: string; borderClass: string; textClass: string }
> = {
  implemented: {
    label: "Implemented",
    dotClass: "bg-gold",
    borderClass: "border-gold/35 bg-gold/10",
    textClass: "text-gold",
  },
  "in-progress": {
    label: "In progress",
    dotClass: "bg-digital-blue",
    borderClass: "border-digital-blue/35 bg-digital-blue/10",
    textClass: "text-digital-blue",
  },
  "research-proposal": {
    label: "Proposed",
    dotClass: "bg-crimson",
    borderClass: "border-crimson/35 bg-crimson/10",
    textClass: "text-crimson",
  },
  concept: {
    label: "Concept",
    dotClass: "bg-digital-blue",
    borderClass: "border-digital-blue/35 bg-digital-blue/10",
    textClass: "text-digital-blue",
  },
};

export function StatusBadge({ status }: { status: ImplementationStatus }) {
  const meta = STATUS_META[status];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-sm border px-2.5 py-1 font-mono-label text-[11px] uppercase tracking-wider ${meta.borderClass} ${meta.textClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
