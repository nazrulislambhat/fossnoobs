import type { Post } from "./posts";

/*
 * Release desk data for the home page, read from the weekly "Linux this week" roundups.
 * Each roundup item is a ### heading ("Project version") followed by a paragraph that
 * starts with a bold "Our read:". Nothing to maintain by hand: a new roundup updates the desk.
 */
export type Release = { name: string; read: string; href: string; date: string };

type Block = { _type: string; style?: string; children?: { text?: string; marks?: string[] }[] };

const text = (b: Block) => (b.children ?? []).map((c) => c.text ?? "").join("");

function fromBlocks(blocks: Block[], href: string, date: string): Release[] {
  const out: Release[] = [];
  let current: Release | null = null;
  for (const b of blocks) {
    if (b._type !== "block") continue;
    if (b.style === "h3") {
      current = { name: text(b).trim(), read: "", href, date };
      out.push(current);
    } else if (b.style === "h2") {
      current = null;
    } else if (current && !current.read) {
      const first = b.children?.[0];
      if (first?.marks?.includes("strong") && /^our read/i.test(first.text ?? "")) {
        current.read = text(b).replace(/^our read:\s*/i, "").trim();
      }
    }
  }
  return out.filter((r) => r.name && r.read);
}

function fromMdx(source: string, href: string, date: string): Release[] {
  const out: Release[] = [];
  const parts = source.split(/^### /m).slice(1);
  for (const p of parts) {
    const name = p.split("\n")[0].trim();
    const m = p.match(/\*\*Our read:\*\*\s*([^\n]+)/i);
    if (name && m) out.push({ name, read: m[1].replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim(), href, date });
  }
  return out;
}

export function recentReleases(posts: Post[], limit = 8): Release[] {
  const roundups = posts.filter((p) => p.tags.includes("linux-this-week")).sort((a, b) => (a.date < b.date ? 1 : -1));
  const all: Release[] = [];
  for (const r of roundups) {
    const href = `/posts/${r.slug}/`;
    all.push(...(r.body.kind === "pt" ? fromBlocks(r.body.blocks as unknown as Block[], href, r.date) : fromMdx(r.body.source, href, r.date)));
    if (all.length >= limit) break;
  }
  return all.slice(0, limit);
}

/** First sentence of a verdict, for the compact desk. */
export const shortRead = (s: string) => (s.match(/^[^.?!]+[.?!]/)?.[0] ?? s).replace(/^\w/, (c) => c.toUpperCase());
