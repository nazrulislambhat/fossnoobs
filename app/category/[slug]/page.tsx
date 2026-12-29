import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listing } from "@/components/ui/Listing";
import { getPostsByCategory } from "@/lib/posts";
import { withImages } from "@/lib/images";
import { categories, categoryBySlug } from "@/lib/site";
import { categoryHref } from "@/lib/routes";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const cat = categoryBySlug((await params).slug);
  if (!cat) return {};
  const empty = (await getPostsByCategory(cat.slug)).length === 0;
  return { title: cat.label, description: cat.blurb, alternates: { canonical: `/category/${cat.slug}/` }, ...(empty ? { robots: { index: false } } : {}) };
}

export default async function CategoryPage({ params }: Params) {
  const cat = categoryBySlug((await params).slug);
  if (!cat) notFound();
  const posts = withImages((await getPostsByCategory(cat.slug)).map(({ body: _b, ...p }) => p));
  return (
    <Listing
      title={cat.label}
      path={cat.slug}
      description={cat.blurb}
      crumbs={[{ label: cat.label }]}
      posts={posts}
      page={1}
      hrefFor={categoryHref(cat.slug)}
      banner={`/images/sections/${cat.slug}.jpg`}
    />
  );
}
