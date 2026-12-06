import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listing, pageCount } from "@/components/ui/Listing";
import { getPostsByCategory } from "@/lib/posts";
import { withImages } from "@/lib/images";
import { categories, categoryBySlug } from "@/lib/site";
import { categoryHref } from "@/lib/routes";

type Params = { params: Promise<{ slug: string; n: string }> };
export const dynamicParams = false;

export async function generateStaticParams() {
  const out: { slug: string; n: string }[] = [];
  for (const c of categories) {
    const pages = pageCount((await getPostsByCategory(c.slug)).length);
    for (let n = 2; n <= pages; n++) out.push({ slug: c.slug, n: String(n) });
  }
  // Static export needs at least one path; "_" is a placeholder that 404s and is never linked.
  return out.length ? out : [{ slug: categories[0].slug, n: "_" }];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug, n } = await params;
  const cat = categoryBySlug(slug);
  return cat ? { title: `${cat.label}, page ${n}`, robots: { index: false, follow: true } } : {};
}

export default async function CategoryPageN({ params }: Params) {
  const { slug, n: raw } = await params;
  const cat = categoryBySlug(slug);
  const n = Number(raw);
  if (!cat) notFound();
  const posts = withImages((await getPostsByCategory(cat.slug)).map(({ body: _b, ...p }) => p));
  if (!Number.isInteger(n) || n < 2 || n > pageCount(posts.length)) notFound();
  return (
    <Listing
      title={cat.label}
      path={`${cat.slug}/page/${n}`}
      crumbs={[{ label: cat.label, href: `/category/${cat.slug}/` }, { label: `Page ${n}` }]}
      posts={posts}
      page={n}
      hrefFor={categoryHref(cat.slug)}
      banner={`/images/sections/${cat.slug}.jpg`}
    />
  );
}
