import type { ReactNode } from "react";
import { isValidElement } from "react";
import type { Body } from "./posts";

export type TocItem = { id: string; text: string; depth: 2 | 3 };

/** Heading text -> URL id ("Step 1 and 2: install" -> "step-1-and-2-install"). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/`/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/** Plain text of rendered children (for heading ids). */
export function textOf(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/** Headings (## and ###) of a post body, for the table of contents. */
export function tocFor(body: Body): TocItem[] {
  const items: TocItem[] = [];
  const seen = new Map<string, number>();
  const push = (depth: 2 | 3, raw: string) => {
    const text = raw.replace(/`/g, "").replace(/\*\*|__|\*|_/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").trim();
    let id = slugify(text);
    const n = seen.get(id) ?? 0;
    seen.set(id, n + 1);
    if (n) id = `${id}-${n}`;
    items.push({ id, text, depth });
  };
  if (body.kind === "mdx") {
    let inFence = false;
    for (const line of body.source.split("\n")) {
      if (/^```/.test(line.trim())) inFence = !inFence;
      if (inFence) continue;
      const m = /^(##|###)\s+(.+?)\s*#*$/.exec(line);
      if (m) push(m[1].length as 2 | 3, m[2]);
    }
  } else {
    for (const b of body.blocks as { _type: string; style?: string; children?: { text?: string }[] }[]) {
      if (b._type === "block" && (b.style === "h2" || b.style === "h3")) push(b.style === "h2" ? 2 : 3, (b.children ?? []).map((c) => c.text ?? "").join(""));
    }
  }
  return items;
}
