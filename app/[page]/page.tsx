import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Body } from "@/components/Body";
import { getPage, getPages } from "@/lib/pages";
import { formatDate } from "@/lib/format";

type Params = { params: Promise<{ page: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPages()).map((p) => ({ page: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getPage((await params).page);
  return p ? { title: p.title, description: p.description, alternates: { canonical: `/${p.slug}/` } } : {};
}

export default async function SitePageRoute({ params }: Params) {
  const p = await getPage((await params).page);
  if (!p) notFound();
  return (
    <article className="px-3 py-4 sm:px-5 sm:py-10 md:px-10 md:py-14">
      <div className="panel mx-auto max-w-article">
      <header className="border-b border-line px-5 py-8 sm:px-6 sm:py-10 md:px-12 md:py-14">
        <p className="label text-ink-muted">{p.eyebrow}</p>
        <h1 className="mt-4 font-serif text-display font-light">{p.title}</h1>
        <p className="mt-5 font-mono text-label-sm uppercase text-ink-muted">Last updated <time dateTime={p.updated}>{formatDate(p.updated)}</time></p>
      </header>
      <div className="prose-fn max-w-none px-5 py-10 sm:px-6 sm:py-12 md:px-12 md:py-14 [&>*]:max-w-[70ch]">
        <Body body={p.body} />
      </div>
      </div>
    </article>
  );
}
