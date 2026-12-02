import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { categories, site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts().map((p) => ({ url: `${site.url}/posts/${p.slug}/`, lastModified: p.date }));
  const cats = categories.map((c) => ({ url: `${site.url}/category/${c.slug}/` }));
  return [{ url: `${site.url}/` }, { url: `${site.url}/how-we-test/` }, ...cats, ...posts];
}
