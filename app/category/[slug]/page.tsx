import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/PostCard";
import { getPostsByCategory } from "@/lib/posts";
import { categories, categoryBySlug } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const cat = categoryBySlug((await params).slug);
  return cat ? { title: cat.label, description: cat.blurb, alternates: { canonical: `/category/${cat.slug}/` } } : {};
}

export default async function CategoryPage({ params }: Params) {
  const cat = categoryBySlug((await params).slug);
  if (!cat) notFound();
  const posts = getPostsByCategory(cat.slug);

  return (
    <div className="site-frame pt-12 md:pt-16">
      <header className="max-w-[48rem]">
        <p className="label text-ink-muted">{cat.kind === "format" ? "Format" : "Topic"}</p>
        <h1 className="mt-4 font-serif text-display font-light">{cat.label}</h1>
        <p className="mt-4 text-[1.125rem] text-ink-muted">{cat.blurb}</p>
      </header>
      {posts.length ? (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map(({ body: _b, ...p }) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      ) : (
        <p className="mt-12 border border-line bg-white p-6">Nothing here yet. The first tests in this category are running.</p>
      )}
    </div>
  );
}
