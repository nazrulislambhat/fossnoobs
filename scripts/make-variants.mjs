#!/usr/bin/env node
// Makes smaller WebP copies of every JPEG under public/images, for responsive srcset:
//   cover.jpg -> cover-640.webp, cover-1280.webp, cover-1920.webp, cover-2560.webp
// Skips copies that are already newer than their source. Runs before every build
// (npm "prebuild") and is safe to run by hand. MEDIA_ROOT points it at another folder
// (the R2 upload workflow uses this for files that never go into the repo). If sharp isn't available, it does nothing
// and the site falls back to the full-size JPEGs (lib/images.ts only lists files that exist).
import fs from "node:fs";
import path from "node:path";

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.log("make-variants: sharp not available, skipping");
  process.exit(0);
}

const root = path.resolve(process.env.MEDIA_ROOT || path.join(process.cwd(), "public/images"));
if (!fs.existsSync(root)) {
  console.log(`make-variants: ${root} doesn't exist, skipping`);
  process.exit(0);
}
const WIDTHS = [640, 1280, 1920, 2560];
let made = 0;

function* jpegs(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* jpegs(p);
    else if (/\.jpe?g$/i.test(e.name)) yield p;
  }
}

for (const src of jpegs(root)) {
  const srcTime = fs.statSync(src).mtimeMs;
  const meta = await sharp(src).metadata();
  for (const w of WIDTHS) {
    if (!meta.width || meta.width <= w) continue;
    const out = src.replace(/\.jpe?g$/i, `-${w}.webp`);
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= srcTime) continue;
    await sharp(src).resize({ width: w }).webp({ quality: 78 }).toFile(out);
    made++;
  }
}
console.log(`make-variants: ${made} file(s) written`);
