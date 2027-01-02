import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import type { Body as BodyT } from "@/lib/posts";
import { mdxComponents } from "./Mdx";
import { PortableBody } from "./PortableBody";

/** Renders a post or page body from either source (MDX file or Sanity). */
export function Body({ body, sponsored = false }: { body: BodyT; sponsored?: boolean }) {
  const mdx = sponsored
    ? {
        ...mdxComponents,
        a: (props: React.ComponentProps<"a">) => {
          const external = /^https?:\/\//.test(props.href ?? "") && !props.href?.startsWith("https://fossnoobs.com");
          return <a {...props} {...(external ? { target: "_blank", rel: "sponsored noopener" } : {})} />;
        },
      }
    : mdxComponents;
  return body.kind === "pt" ? (
    <PortableBody blocks={body.blocks} sponsored={sponsored} />
  ) : (
    <MDXRemote source={body.source} components={mdx} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
  );
}
