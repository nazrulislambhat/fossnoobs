import fs from "node:fs";
import path from "node:path";
import type { PostMeta } from "./format";

/**
 * Adds `portrait` (the 4:5 Instagram render, /images/<slug>/instagram.jpg) to posts that have one.
 * Covers are 16:9 with the title baked in, so tall slots use the portrait render instead of cropping.
 * Server-only (reads public/ at build time).
 */
export function withPortraits<T extends PostMeta>(posts: T[]): T[] {
  return posts.map((p) => {
    if (!p.image) return p;
    const candidate = p.image.replace(/cover\.(jpe?g|png|webp)$/, "instagram.jpg");
    if (candidate === p.image) return p;
    const exists = fs.existsSync(path.join(process.cwd(), "public", candidate.replace(/^\//, "")));
    return exists ? { ...p, portrait: candidate } : p;
  });
}
