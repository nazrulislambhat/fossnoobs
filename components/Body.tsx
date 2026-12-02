import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import type { Body as BodyT } from "@/lib/posts";
import { mdxComponents } from "./Mdx";
import { PortableBody } from "./PortableBody";

/** Renders a post or page body from either source (MDX file or Sanity). */
export function Body({ body }: { body: BodyT }) {
  return body.kind === "pt" ? (
    <PortableBody blocks={body.blocks} />
  ) : (
    <MDXRemote source={body.source} components={mdxComponents} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
  );
}
