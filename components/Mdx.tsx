import type { MDXComponents } from "mdx/types";
import { CodeBlock } from "./ui/CodeBlock";
import { slugify, textOf } from "@/lib/toc";

/** Code fences render as terminal blocks with a copy button. */
function Pre(props: React.ComponentProps<"pre">) {
  return <CodeBlock>{props.children}</CodeBlock>;
}

/** A terminal block from plain text (used by Sanity bodies). */
export function Terminal({ code, label }: { code: string; label?: string }) {
  return (
    <CodeBlock label={label}>
      <code>{code}</code>
    </CodeBlock>
  );
}

/** Headings get ids so the table of contents can link to them. */
export function H2({ children }: { children?: React.ReactNode }) {
  return <h2 id={slugify(textOf(children))}>{children}</h2>;
}
export function H3({ children }: { children?: React.ReactNode }) {
  return <h3 id={slugify(textOf(children))}>{children}</h3>;
}

/** Tables scroll sideways on small screens instead of overflowing the page. */
export function Table(props: React.ComponentProps<"table">) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label="Table">
      <table {...props} />
    </div>
  );
}

/** <Fix>…</Fix>: the fix for an error, in a callout. */
export function Fix({ children }: { children: React.ReactNode }) {
  return (
    <aside className="my-8 rounded-card border border-accent/50 bg-accent-soft/50 p-5 md:p-6">
      <p className="tag bg-accent text-accent-fg">The fix</p>
      <div className="mt-4 [&>*+*]:mt-4 [&_figure]:my-4">{children}</div>
    </aside>
  );
}

/** <Shot src alt caption />: a screenshot or chart, with a caption. */
export function Shot({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure className="my-10">
      <div className="overflow-hidden rounded-card border border-border bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" decoding="async" className="block h-auto w-full" />
      </div>
      {caption && <figcaption className="mt-3 text-caption text-fg-muted">{caption}</figcaption>}
    </figure>
  );
}

export const mdxComponents: MDXComponents = { pre: Pre, h2: H2, h3: H3, table: Table, Fix, Shot };
