import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SectionHeading({
  title,
  action,
}: {
  title: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-border pb-4">
      <h2 className="text-2xl font-semibold text-ivory sm:text-3xl">{title}</h2>
      {action && (
        <Link href={action.href} className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-gold hover:underline">
          {action.label} <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
