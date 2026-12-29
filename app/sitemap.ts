import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { categories, site } from "@/lib/site";
import { getPages } from "@/lib/pages";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const all = await getAllPosts();
  const posts = all.map((p) => ({ url: `${site.url}/posts/${p.slug}/`, lastModified: p.date }));
  const cats = categories.filter((c) => all.some((p) => p.section === c.slug)).map((c) => ({ url: `${site.url}/category/${c.slug}/` }));
  const pages = (await getPages()).map((p) => ({ url: `${site.url}/${p.slug}/`, lastModified: p.updated }));
  return [{ url: `${site.url}/` }, { url: `${site.url}/articles/` }, { url: `${site.url}/how-we-test/` }, ...pages, ...cats, ...posts];
}
