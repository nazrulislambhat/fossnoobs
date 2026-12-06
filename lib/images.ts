import fs from "node:fs";
import path from "node:path";
import type { PostMeta } from "./format";

/*
 * Build-time image helpers (server only: they read public/).
 * - portrait: the 4:5 Instagram render of a cover, for tall slots.
 * - imageSet / portraitSet: srcset strings listing only the WebP copies that exist
 *   (made by scripts/make-variants.mjs), so a missing copy never breaks an image.
 */

const pub = (src: string) => path.join(process.cwd(), "public", src.replace(/^\//, "").split("?")[0]);
const exists = (src: string) => fs.existsSync(pub(src));

export function srcSetFor(src?: string, fullWidth = 1920): string | undefined {
  if (!src || !src.startsWith("/") || !/\.jpe?g$/i.test(src)) return undefined;
  const parts = [640, 1280]
    .map((w) => ({ w, file: src.replace(/\.jpe?g$/i, `-${w}.webp`) }))
    .filter((v) => exists(v.file))
    .map((v) => `${v.file} ${v.w}w`);
  return parts.length ? [...parts, `${src} ${fullWidth}w`].join(", ") : undefined;
}

export function withImages<T extends PostMeta>(posts: T[]): T[] {
  return posts.map((p) => {
    const image = p.image ?? `/images/sections/${p.section}.jpg`;
    const portraitCandidate = p.image?.replace(/cover\.(jpe?g|png|webp)$/, "instagram.jpg");
    const portrait = portraitCandidate && portraitCandidate !== p.image && exists(portraitCandidate) ? portraitCandidate : undefined;
    return {
      ...p,
      image,
      imageSet: srcSetFor(image),
      portrait,
      portraitSet: srcSetFor(portrait, 1080),
    };
  });
}

/** Kept for older imports. */
export const withPortraits = withImages;
