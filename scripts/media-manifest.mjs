#!/usr/bin/env node
// Records which media files exist in R2, so the site build knows about images that aren't in the repo.
//   node scripts/media-manifest.mjs <dir>
// <dir> contains an images/ folder (the files just uploaded). Every file is added to
// data/media-manifest.json as "/images/...": width in pixels (0 for video and other non-images).
// Existing entries are kept, so the manifest grows with each upload.
import fs from "node:fs";
import path from "node:path";

const base = process.argv[2];
if (!base || !fs.existsSync(path.join(base, "images"))) {
  console.error("usage: node scripts/media-manifest.mjs <dir containing images/>");
  process.exit(1);
}

let sharp = null;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.log("media-manifest: sharp not available, widths recorded as 0");
}

const file = path.join(process.cwd(), "data/media-manifest.json");
const manifest = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

let added = 0;
for (const p of walk(path.join(base, "images"))) {
  const key = "/" + path.relative(base, p).split(path.sep).join("/");
  let width = 0;
  if (sharp && /\.(jpe?g|png|webp)$/i.test(p)) {
    try { width = (await sharp(p).metadata()).width ?? 0; } catch {}
  }
  manifest[key] = width;
  added++;
}

const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
fs.writeFileSync(file, JSON.stringify(sorted, null, 2) + "\n");
console.log(`media-manifest: ${added} file(s) recorded, ${Object.keys(sorted).length} in total`);
