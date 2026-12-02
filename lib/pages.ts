import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { fetchSanity, sanityEnabled } from "./sanity";
import type { Body } from "./posts";

const DIR = path.join(process.cwd(), "content", "pages");

export type SitePage = { slug: string; title: string; description: string; eyebrow: string; updated: string; body: Body };

export const PAGES_QUERY = `*[_type == "page" && defined(slug.current)]{ "slug": slug.current, title, description, eyebrow, updated, body }`;

function filePages(): SitePage[] {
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
        body: { kind: "mdx", source: content },
      };
    });
}

let all: Promise<SitePage[]> | null = null;

export function getPages(): Promise<SitePage[]> {
  all ??= (async () => {
    const files = filePages();
    if (!sanityEnabled) return files;
    // A page published in Sanity replaces the file of the same slug; the rest still come from content/pages.
    type Doc = Omit<SitePage, "body"> & { body?: Extract<Body, { kind: "pt" }>["blocks"] };
    const docs = await fetchSanity<Doc[]>("pages", PAGES_QUERY);
    const fromSanity = docs.map((d) => ({ ...d, description: d.description ?? "", eyebrow: d.eyebrow ?? "", body: { kind: "pt" as const, blocks: d.body ?? [] } }));
    const slugs = new Set(fromSanity.map((p) => p.slug));
    return [...fromSanity, ...files.filter((p) => !slugs.has(p.slug))];
  })();
  return all;
}

export const getPage = async (slug: string) => (await getPages()).find((p) => p.slug === slug);
