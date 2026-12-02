import type { MDXComponents } from "mdx/types";

function Pre(props: React.ComponentProps<"pre">) {
  return (
    <figure className="my-8 border border-line bg-white">
      <figcaption className="label border-b border-line px-5 py-3 text-label-sm text-ink-muted">Terminal</figcaption>
      <pre {...props} className="overflow-x-auto p-5 font-mono text-[14px] leading-[1.6]" tabIndex={0} />
    </figure>
  );
}

/** <Fix>…</Fix>: the fix for an error, in a peach box. */
function Fix({ children }: { children: React.ReactNode }) {
  return (
    <aside className="border border-orange bg-peach/40 p-6">
      <p className="tag bg-orange text-coffee">The fix</p>
      <div className="mt-4 [&>*+*]:mt-4 [&_figure]:my-4">{children}</div>
    </aside>
  );
}

export const mdxComponents: MDXComponents = { pre: Pre, Fix };
