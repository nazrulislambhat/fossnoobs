import fs from "node:fs";
import path from "node:path";
import type { PostMeta } from "./format";

/*
 * Build-time image helpers (server only: they read data/media-manifest.json and public/).
 * - portrait: the 4:5 Instagram render of a cover, for tall slots.
 * - imageSet / portraitSet: srcset strings listing only the WebP copies that exist
 *   (made by scripts/make-variants.mjs), so a missing copy never breaks an image.
 */

const clean = (src: string) => "/" + src.replace(/^\//, "").split("?")[0];
const pub = (src: string) => path.join(process.cwd(), "public", clean(src).slice(1));

/*
 * Images and videos live in Cloudflare R2, not the repo (see worker/index.js).
 * data/media-manifest.json lists every file uploaded there with its pixel width,
 * written by the "Upload media to R2" workflow. Files still in public/ count too.
 */
let manifest: Record<string, number> = {};
try {
  manifest = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/media-manifest.json"), "utf8"));
} catch {}

const exists = (src: string) => clean(src) in manifest || fs.existsSync(pub(src));

/** Pixel width of a JPEG (reads the SOF marker), so srcset describes the full-size file correctly. */
function widthOf(src: string): number {
  const known = manifest[clean(src)];
  if (known) return known;
  try {
    const b = fs.readFileSync(pub(src));
    for (let i = 2; i < b.length - 9; ) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xc3) return b.readUInt16BE(i + 7);
      i += 2 + b.readUInt16BE(i + 2);
    }
  } catch {}
  return 1920;
}

export function srcSetFor(src?: string): string | undefined {
  if (!src || !src.startsWith("/") || !/\.jpe?g$/i.test(src)) return undefined;
  const parts = [640, 1280, 1920, 2560]
    .map((w) => ({ w, file: src.replace(/\.jpe?g$/i, `-${w}.webp`) }))
    .filter((v) => exists(v.file))
    .map((v) => `${v.file} ${v.w}w`);
  return parts.length ? [...parts, `${src} ${widthOf(src)}w`].join(", ") : undefined;
}

export function withImages<T extends PostMeta>(posts: T[]): T[] {
  return posts.map((p) => {
    // Blog-only Bold thumbnails (scripts/render-blog-covers.mjs) win on the site when uploaded;
    // the original cover stays as `social` for og:image and social posts.
    const original = p.image ?? `/images/sections/${p.section}.jpg`;
    const blogCandidate = p.image
      ? p.image.replace(/cover\.(jpe?g|png|webp)$/, "blog.jpg")
      : `/images/sections/${p.section}-blog.jpg`;
    const image = blogCandidate !== original && exists(blogCandidate) ? blogCandidate : original;
    const portraitCandidate = p.image?.replace(/cover\.(jpe?g|png|webp)$/, "instagram.jpg");
    const portrait = portraitCandidate && portraitCandidate !== p.image && exists(portraitCandidate) ? portraitCandidate : undefined;
    return {
      ...p,
      image,
      social: original,
      imageSet: srcSetFor(image),
      portrait,
      portraitSet: srcSetFor(portrait),
    };
  });
}

/** Kept for older imports. */
export const withPortraits = withImages;
