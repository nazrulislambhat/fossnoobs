import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const SHOW_DRAFTS = process.env.SHOW_DRAFTS === "1";
// content/fixtures holds layout-preview posts; they are only read with SHOW_DRAFTS=1.
const DIRS = [path.join(process.cwd(), "content", "posts"), ...(SHOW_DRAFTS ? [path.join(process.cwd(), "content", "fixtures")] : [])];

export type Verdict = "works" | "works-with-fix" | "broken";

export type TestedOn = {
  distro: string;
  version: string;
  verdict: Verdict;
};

export type PostMeta = {
  slug: string;
  title: string;
  deck: string;
  date: string; // ISO date the tests ran
  format: string; // category slug of kind "format"
  topics: string[];
  verdict?: Verdict;
  testedOn: TestedOn[];
  ciUrl?: string;
  image?: string;
  imageAlt?: string;
  reviewerNote?: string;
  draft: boolean;
  readingMinutes: number;
};

export type Post = PostMeta & { body: string };

function readingMinutes(text: string) {
  const words = text.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

function parseFile(full: string): Post {
  const raw = fs.readFileSync(full, "utf8");
  const { data, content } = matter(raw);
  const slug = path.basename(full).replace(/\.mdx?$/, "").replace(/^_/, "");
  return {
    slug,
    title: String(data.title),
    deck: String(data.deck ?? ""),
    date: new Date(data.date).toISOString().slice(0, 10),
    format: String(data.format),
    topics: (data.topics as string[]) ?? [],
    verdict: data.verdict,
    testedOn: (data.testedOn as TestedOn[]) ?? [],
    ciUrl: data.ciUrl,
    image: data.image,
    imageAlt: data.imageAlt,
    reviewerNote: data.reviewerNote,
    draft: Boolean(data.draft),
    readingMinutes: readingMinutes(content),
    body: content,
  };
}

export function getAllPosts(): Post[] {
  return DIRS.filter((d) => fs.existsSync(d))
    .flatMap((d) => fs.readdirSync(d).filter((f) => /\.mdx?$/.test(f)).map((f) => path.join(d, f)))
    .map(parseFile)
    .filter((p) => SHOW_DRAFTS || !p.draft)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

export function getPostsByCategory(slug: string): Post[] {
  return getAllPosts().filter((p) => p.format === slug || p.topics.includes(slug));
}

export function formatDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
