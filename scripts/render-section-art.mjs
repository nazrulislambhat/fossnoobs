#!/usr/bin/env node
// Renders one abstract cover per section, in the same style as post thumbnails
// (scripts/thumbnail-art.mjs). Used for sections with no posts yet and for posts without a cover.
//
//   node scripts/render-section-art.mjs
//
// Writes public/images/sections/<section>.jpg (3840x2160, 4K).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { artSvg } from "./thumbnail-art.mjs";

// Fixed look per section, so each one is recognisable.
const LOOKS = {
  "start-here": { palette: "peach", motif: "pills" },
  news: { palette: "coffee", motif: "globe" },
  guides: { palette: "mustard", motif: "bars" },
  distros: { palette: "forest", motif: "cubes" },
  apps: { palette: "orange", motif: "diamonds" },
  "deep-dives": { palette: "plum", motif: "dots" },
};

const root = process.cwd();
const out = path.join(root, "public/images/sections");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
for (const [slug, look] of Object.entries(LOOKS)) {
  const svg = artSvg({ width: 1920, height: 1080, ...look, seed: `section-${slug}` });
  const tmp = path.join(out, ".render.html");
  fs.writeFileSync(tmp, `<!doctype html><html><head><style>* { margin: 0; } svg { display: block; }</style></head><body>${svg}</body></html>`);
  await page.goto(pathToFileURL(tmp).href);
  await page.screenshot({ path: path.join(out, `${slug}.jpg`), type: "jpeg", quality: 90 });
  fs.rmSync(tmp);
  console.log("wrote", `public/images/sections/${slug}.jpg`);
}
await browser.close();
