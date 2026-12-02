import type { MDXComponents } from "mdx/types";

function Pre(props: React.ComponentProps<"pre">) {
  return (
    <div className="not-prose my-6 overflow-hidden rounded-md bg-cream">
      <div className="flex items-center gap-1.5 border-b border-black/10 px-4 py-2" aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-black/20" />
        <span className="h-2.5 w-2.5 rounded-full bg-black/20" />
        <span className="h-2.5 w-2.5 rounded-full bg-black/20" />
      </div>
      <pre {...props} className="overflow-x-auto p-4 font-mono text-[14px] leading-[1.6]" tabIndex={0} />
    </div>
  );
}

/** <Fix>…</Fix>: the fix for an error, shown in a yellow box. */
function Fix({ children }: { children: React.ReactNode }) {
  return (
    <aside className="rounded-md bg-yellow p-5">
      <p className="pill mb-2 bg-black text-yellow">The fix</p>
      <div className="[&>*+*]:mt-3">{children}</div>
    </aside>
  );
}

export const mdxComponents: MDXComponents = { pre: Pre, Fix };
