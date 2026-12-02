import type { MDXComponents } from "mdx/types";

function Pre(props: React.ComponentProps<"pre">) {
  return (
    <figure className="my-8 border border-line bg-white">
      <figcaption className="label border-b border-line px-5 py-3 text-label-sm text-ink-muted">Terminal</figcaption>
      <pre {...props} className="overflow-x-auto p-5 font-mono text-[14px] leading-[1.6]" tabIndex={0} />
    </figure>
  );
}

/** A terminal block from plain text (used by Sanity bodies). */
export function Terminal({ code }: { code: string }) {
  return (
    <Pre>
      <code>{code}</code>
    </Pre>
  );
}

/** <Fix>…</Fix>: the fix for an error, in a peach box. */
export function Fix({ children }: { children: React.ReactNode }) {
  return (
    <aside className="border border-orange bg-peach/40 p-6">
      <p className="tag bg-orange text-coffee">The fix</p>
      <div className="mt-4 [&>*+*]:mt-4 [&_figure]:my-4">{children}</div>
    </aside>
  );
}

/** <Shot src alt caption />: a real terminal screenshot from the lab, rendered by scripts/render-images.mjs. */
export function Shot({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure className="my-8 border border-line bg-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" className="block h-auto w-full" />
      {caption && <figcaption className="label border-t border-line px-5 py-3 text-label-sm text-ink-muted">{caption}</figcaption>}
    </figure>
  );
}

export const mdxComponents: MDXComponents = { pre: Pre, Fix, Shot };
