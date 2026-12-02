import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/PostCard";
import { getPostsByCategory } from "@/lib/posts";
import { categories, categoryBySlug, pillStyles } from "@/lib/site";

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
    <div className="site-frame pt-10 md:pt-16">
      <header className="max-w-[48rem]">
        <span className={`pill ${pillStyles[cat.color]}`}>{cat.kind === "format" ? "Format" : "Topic"}</span>
        <h1 className="mt-5 text-h1">{cat.label}</h1>
        <p className="mt-3 text-large text-grey">{cat.blurb}</p>
      </header>
      {posts.length ? (
        <div className="mt-12 grid gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {posts.map(({ body: _b, ...p }) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      ) : (
        <p className="mt-12 rounded-md bg-cream p-6 text-large">Nothing here yet. The first tests in this category are running.</p>
      )}
    </div>
  );
}
