import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Body } from "@/components/Body";
import { SocialSidebar } from "@/components/SocialSidebar";
import { Breadcrumbs } from "@/components/ui/Navigation";
import { TableOfContents } from "@/components/ui/TableOfContents";
import { getPage, getPages } from "@/lib/pages";
import { formatDate } from "@/lib/format";
import { tocFor } from "@/lib/toc";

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
  const toc = tocFor(p.body);
  return (
    <article className="site-frame grid grid-cols-1 gap-x-10 pt-6 md:pt-10 lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,44rem)_20rem] xl:justify-between">
      <header className="grid min-w-0 grid-cols-1 gap-4 border-b border-border pb-8 lg:col-start-2">
        <Breadcrumbs items={[{ label: p.title }]} />
        <p className="label mt-4 text-fg-muted"><span className="text-accent">~/</span>{p.eyebrow?.toLowerCase().replace(/\s+/g, "-") || p.slug}</p>
        <h1 className="heading text-display">{p.title}</h1>
        {p.description && <p className="text-lead text-fg-muted">{p.description}</p>}
        <p className="meta">Last updated <time dateTime={p.updated}>{formatDate(p.updated)}</time></p>
      </header>
      <div className="mt-8 lg:col-start-1 lg:row-start-2 lg:mt-10">
        <div className="lg:sticky lg:top-24"><TableOfContents items={toc} /></div>
      </div>
      <div className="prose-fn mt-8 min-w-0 lg:col-start-2 lg:row-start-2 lg:mt-10">
        <Body body={p.body} />
      </div>
      <div className="mt-12 lg:col-start-2 xl:col-start-3 xl:row-start-2 xl:mt-10">
        <SocialSidebar />
      </div>
    </article>
  );
}
