import { getAllPosts } from "@/lib/posts";

// Static search index: written to out/search-index.json at build time.
export const dynamic = "force-static";

export async function GET() {
  const posts = await getAllPosts();
  const items = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    deck: p.deck,
    section: p.section,
    level: p.level,
    date: p.date,
    tags: p.tags,
    image: p.image ?? `/images/sections/${p.section}.jpg`,
  }));
  return Response.json(items);
}
