import { SocialSidebar } from "@/components/SocialSidebar";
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
    <article className="site-frame section-y">
      <div className="panel w-full">
      <header className="border-b border-line px-5 py-10 md:px-10 md:py-12">
        <p className="label text-ink-muted">{p.eyebrow}</p>
        <h1 className="mt-4 font-serif text-display font-light">{p.title}</h1>
        <p className="mt-5 font-mono text-label-sm uppercase text-ink-muted">Last updated <time dateTime={p.updated}>{formatDate(p.updated)}</time></p>
      </header>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="prose-fn max-w-none px-5 py-10 md:px-10 md:py-12 [&>*]:max-w-[70ch]">
          <Body body={p.body} />
        </div>
        <SocialSidebar />
      </div>
      </div>
    </article>
  );
}
