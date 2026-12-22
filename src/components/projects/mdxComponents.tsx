import type { ComponentPropsWithoutRef, ComponentType } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const mdxComponents: Record<string, ComponentType<any>> = {
  h2: (props: ComponentPropsWithoutRef<"h2">) => (
    <h2
      {...props}
      className="mt-10 border-b border-border pb-2 font-heading text-xl font-semibold text-ivory sm:text-2xl"
    />
  ),
  h3: (props: ComponentPropsWithoutRef<"h3">) => (
    <h3
      {...props}
      className="mt-6 font-heading text-lg font-semibold text-gold"
    />
  ),
  p: (props: ComponentPropsWithoutRef<"p">) => (
    <p {...props} className="mt-4 text-sm leading-7 text-muted sm:text-base" />
  ),
  ul: (props: ComponentPropsWithoutRef<"ul">) => (
    <ul
      {...props}
      className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted sm:text-base"
    />
  ),
  ol: (props: ComponentPropsWithoutRef<"ol">) => (
    <ol
      {...props}
      className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted sm:text-base"
    />
  ),
  li: (props: ComponentPropsWithoutRef<"li">) => (
    <li {...props} className="marker:text-gold" />
  ),
  strong: (props: ComponentPropsWithoutRef<"strong">) => (
    <strong {...props} className="font-semibold text-ivory" />
  ),
  blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      {...props}
      className="mt-5 border-l-2 border-gold bg-graphite px-4 py-3 text-sm italic text-ivory/90"
    />
  ),
  code: (props: ComponentPropsWithoutRef<"code">) => (
    <code
      {...props}
      className="border border-border bg-graphite px-1.5 py-0.5 font-mono-label text-xs text-digital-blue"
    />
  ),
  table: (props: ComponentPropsWithoutRef<"table">) => (
    <div className="mt-5 overflow-x-auto border border-border bg-graphite">
      <table {...props} className="w-full border-collapse text-left text-sm" />
    </div>
  ),
  thead: (props: ComponentPropsWithoutRef<"thead">) => (
    <thead
      {...props}
      className="border-b border-border bg-obsidian font-mono-label text-xs uppercase tracking-wider text-muted"
    />
  ),
  th: (props: ComponentPropsWithoutRef<"th">) => (
    <th {...props} className="px-4 py-3 font-medium" />
  ),
  td: (props: ComponentPropsWithoutRef<"td">) => (
    <td
      {...props}
      className="border-t border-border px-4 py-3 text-muted"
    />
  ),
};
