import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { mdxComponents } from "@/components/Mdx";
import { getPage, getPages } from "@/lib/pages";
import { formatDate } from "@/lib/format";

type Params = { params: Promise<{ page: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPages().map((p) => ({ page: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getPage((await params).page);
  return p ? { title: p.title, description: p.description, alternates: { canonical: `/${p.slug}/` } } : {};
}

export default async function SitePageRoute({ params }: Params) {
  const p = getPage((await params).page);
  if (!p) notFound();
  return (
    <article className="site-frame pt-12 md:pt-16">
      <header className="mx-auto max-w-article">
        <p className="label text-ink-muted">{p.eyebrow}</p>
        <h1 className="mt-4 font-serif text-display font-light">{p.title}</h1>
        <p className="mt-5 font-mono text-label-sm uppercase text-ink-muted">Last updated <time dateTime={p.updated}>{formatDate(p.updated)}</time></p>
      </header>
      <div className="prose-fn mx-auto mt-12 max-w-article [&>*]:max-w-[70ch]">
        <MDXRemote source={p.body} components={mdxComponents} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
      </div>
    </article>
  );
}
