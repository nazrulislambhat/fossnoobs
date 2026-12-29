#!/usr/bin/env node
// Blog-only thumbnails in the Bold palette (white, black, orange, lime).
// Social images (cover.jpg, instagram.jpg) are left alone: the site shows blog.jpg when it
// exists and falls back to cover.jpg, while social posts and og:image keep using cover.jpg.
//
//   node scripts/render-blog-covers.mjs <slug>:<section>[:<palette>] [ … ]   palettes: bold-orange, bold-black, bold-lime, bold-white
//   node scripts/render-blog-covers.mjs --sections        (public/images/sections/<s>-blog.jpg)
//
// Writes public/images/<slug>/blog.jpg (3840x2160). Push with scripts/media-push.sh <slug>.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { artSvg, BOLD_PALETTES, MOTIFS, SECTION_MOTIFS, rng } from "./thumbnail-art.mjs";

const root = process.cwd();
const args = process.argv.slice(2);
if (!args.length) {
  console.error("usage: node scripts/render-blog-covers.mjs <slug>:<section> … | --sections");
  process.exit(2);
}
const SECTIONS = ["news", "guides", "distros", "apps", "deep-dives", "start-here"];
const jobs = args[0] === "--sections"
  ? SECTIONS.map((s) => ({ seed: `section-${s}`, section: s, out: path.join(root, "public/images/sections", `${s}-blog.jpg`) }))
  : args.map((a) => {
      const [slug, section = "news", palette] = a.split(":");
      return { seed: slug, section, palette, out: path.join(root, "public/images", slug, "blog.jpg") };
    });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
// Several covers at once (newest first): palettes take turns so neighbours on the home page differ.
// One cover: pass its palette as <slug>:<section>:<palette>, or it is picked from the slug.
for (const [i, j] of jobs.entries()) {
  const R = rng(`bold:${j.seed}`);
  const motifs = SECTION_MOTIFS[j.section] ?? MOTIFS;
  const palette = j.palette ?? (jobs.length > 1 ? BOLD_PALETTES[i % BOLD_PALETTES.length] : BOLD_PALETTES[Math.floor(R() * BOLD_PALETTES.length)]);
  const motif = motifs[Math.floor(R() * motifs.length)];
  const svg = artSvg({ width: 1920, height: 1080, palette, motif, seed: j.seed });
  await page.setContent(`<!doctype html><html><head><style>*{margin:0}svg{display:block}</style></head><body>${svg}</body></html>`);
  fs.mkdirSync(path.dirname(j.out), { recursive: true });
  await page.screenshot({ path: j.out, type: "jpeg", quality: 90 });
  console.log("wrote", path.relative(root, j.out), palette, motif);
}
await browser.close();
