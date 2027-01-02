import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { PortableTextBlock } from "@portabletext/react";
import { fetchSanity, imageUrl, sanityEnabled } from "./sanity";

import type { PostMeta, TestedOn } from "./format";
export type { PostMeta, TestedOn, Verdict } from "./format";
export { formatDate } from "./format";

/** A post body is either MDX source (file posts) or Portable Text (Sanity posts). */
export type Body = { kind: "mdx"; source: string } | { kind: "pt"; blocks: PortableTextBlock[] };
export type Post = PostMeta & { body: Body; socialImage?: string };

const SHOW_DRAFTS = process.env.SHOW_DRAFTS === "1";

function readingMinutes(text: string) {
  const words = text.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

type PartnerInput = { name?: string; url?: string; disclosure?: string; bio?: string } | undefined;

/** Sponsored/guest details from a post's fields (same shape in Sanity and MDX front matter). */
function partnershipFrom(postType: string | undefined, sponsor: PartnerInput, guest: PartnerInput): Post["partnership"] {
  if (postType === "sponsored" && sponsor?.name) return { type: "sponsored", name: sponsor.name, url: sponsor.url, note: sponsor.disclosure };
  if (postType === "guest" && guest?.name) return { type: "guest", name: guest.name, url: guest.url, note: guest.bio };
  return undefined;
}

/* ---------- MDX files (fallback and local drafts) ---------- */

const DIRS = [path.join(process.cwd(), "content", "posts"), ...(SHOW_DRAFTS ? [path.join(process.cwd(), "content", "fixtures")] : [])];

function parseFile(full: string): Post {
  const { data, content } = matter(fs.readFileSync(full, "utf8"));
  return {
    slug: path.basename(full).replace(/\.mdx?$/, "").replace(/^_/, ""),
    title: String(data.title),
    deck: String(data.deck ?? ""),
    date: new Date(data.date).toISOString().slice(0, 10),
    section: String(data.section),
    level: data.level,
    tags: (data.tags as string[]) ?? [],
    verdict: data.verdict,
    testedOn: (data.testedOn as TestedOn[]) ?? [],
    ciUrl: data.ciUrl,
    image: data.image,
    imageAlt: data.imageAlt,
    reviewerNote: data.reviewerNote,
    partnership: partnershipFrom(data.postType, data.sponsor, data.guestAuthor),
    draft: Boolean(data.draft),
    readingMinutes: readingMinutes(content),
    body: { kind: "mdx", source: content },
  };
}

function filePosts(): Post[] {
  return DIRS.filter((d) => fs.existsSync(d))
    .flatMap((d) => fs.readdirSync(d).filter((f) => /\.mdx?$/.test(f)).map((f) => path.join(d, f)))
    .map(parseFile);
}

/* ---------- Sanity ---------- */

type SanityPost = {
  slug: string;
  title: string;
  deck?: string;
  date: string;
  section: string;
  level?: PostMeta["level"];
  tags?: string[];
  verdict?: PostMeta["verdict"];
  testedOn?: TestedOn[];
  ciUrl?: string;
  cover?: { asset?: { _ref?: string; url?: string } };
  coverSrc?: string;
  coverAlt?: string;
  socialImage?: { asset?: { _ref?: string; url?: string } };
  reviewerNote?: string;
  postType?: string;
  sponsor?: PartnerInput;
  guestAuthor?: PartnerInput;
  hidden?: boolean;
  body?: PortableTextBlock[];
  plainText?: string;
};

export const POSTS_QUERY = `*[_type == "post" && defined(slug.current)]{
  "slug": slug.current, title, deck, date, section, level, tags, verdict,
  testedOn[]{distro, version, verdict}, ciUrl, cover, coverSrc, coverAlt, socialImage,
  reviewerNote, postType, sponsor{name, url, disclosure}, guestAuthor{name, url, bio}, hidden, body, "plainText": pt::text(body)
}`;

function fromSanity(d: SanityPost): Post {
  return {
    slug: d.slug,
    title: d.title,
    deck: d.deck ?? "",
    date: d.date,
    section: d.section,
    level: d.level,
    tags: d.tags ?? [],
    verdict: d.verdict,
    testedOn: d.testedOn ?? [],
    ciUrl: d.ciUrl,
    image: imageUrl(d.cover, 1920) ?? d.coverSrc,
    imageAlt: d.coverAlt,
    socialImage: imageUrl(d.socialImage, 1080),
    reviewerNote: d.reviewerNote,
    partnership: partnershipFrom(d.postType, d.sponsor, d.guestAuthor),
    draft: Boolean(d.hidden),
    readingMinutes: readingMinutes(d.plainText ?? ""),
    body: { kind: "pt", blocks: d.body ?? [] },
  };
}

/* ---------- Public API (memoised per build) ---------- */

let all: Promise<Post[]> | null = null;

export function getAllPosts(): Promise<Post[]> {
  all ??= (async () => {
    const posts = sanityEnabled ? (await fetchSanity<SanityPost[]>("posts", POSTS_QUERY)).map(fromSanity) : filePosts();
    return posts.filter((p) => SHOW_DRAFTS || !p.draft).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
  })();
  return all;
}

export async function getPost(slug: string): Promise<Post | undefined> {
  return (await getAllPosts()).find((p) => p.slug === slug);
}

export async function getPostsByCategory(slug: string): Promise<Post[]> {
  return (await getAllPosts()).filter((p) => p.section === slug);
}
