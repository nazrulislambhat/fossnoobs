import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const DIR = path.join(process.cwd(), "content", "pages");

export type SitePage = { slug: string; title: string; description: string; eyebrow: string; updated: string; body: string };

export function getPages(): SitePage[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => {
      const { data, content } = matter(fs.readFileSync(path.join(DIR, f), "utf8"));
      return {
        slug: f.replace(/\.mdx$/, ""),
        title: String(data.title),
        description: String(data.description ?? ""),
        eyebrow: String(data.eyebrow ?? ""),
        updated: new Date(data.updated).toISOString().slice(0, 10),
        body: content,
      };
    });
}

export const getPage = (slug: string) => getPages().find((p) => p.slug === slug);
