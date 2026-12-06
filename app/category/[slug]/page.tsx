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
  const posts = await getPostsByCategory(cat.slug);

  return (
    <div className="site-frame section-y">
      {/* Section banner: the section's abstract art (decorative), so every section has a visual, posts or not. */}
      <div className="mb-10 aspect-[16/7] overflow-hidden border border-line bg-white md:aspect-[21/6]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/images/sections/${cat.slug}.jpg`} alt="" width={1920} height={1080} fetchPriority="high" className="h-full w-full object-cover" />
      </div>
      <header className="max-w-[48rem]">
        <p className="label text-ink-muted">Section</p>
        <h1 className="mt-4 heading text-display">{cat.label}</h1>
        <p className="mt-4 text-[1.125rem] text-ink-muted">{cat.blurb}</p>
      </header>
      {posts.length ? (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map(({ body: _b, ...p }) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      ) : (
        <p className="panel mt-12 p-6">Nothing here yet. The first tests in this category are running.</p>
      )}
    </div>
  );
}
