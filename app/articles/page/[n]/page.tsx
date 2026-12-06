import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listing, pageCount } from "@/components/ui/Listing";
import { getAllPosts } from "@/lib/posts";
import { withImages } from "@/lib/images";
import { articlesHref } from "@/lib/routes";

type Params = { params: Promise<{ n: string }> };
export const dynamicParams = false;

export async function generateStaticParams() {
  const pages = pageCount((await getAllPosts()).length);
  // Static export needs at least one path; "_" is a placeholder that 404s and is never linked.
  return pages > 1 ? Array.from({ length: pages - 1 }, (_, i) => ({ n: String(i + 2) })) : [{ n: "_" }];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const n = Number((await params).n);
  return { title: `All articles, page ${n}`, alternates: { canonical: articlesHref(n) }, robots: { index: false, follow: true } };
}

export default async function ArticlesPage({ params }: Params) {
  const n = Number((await params).n);
  const posts = withImages((await getAllPosts()).map(({ body: _b, ...p }) => p));
  if (!Number.isInteger(n) || n < 2 || n > pageCount(posts.length)) notFound();
  return (
    <Listing
      title="All articles"
      path={`articles/page/${n}`}
      crumbs={[{ label: "All articles", href: "/articles/" }, { label: `Page ${n}` }]}
      posts={posts}
      page={n}
      hrefFor={articlesHref}
    />
  );
}
