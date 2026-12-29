#!/usr/bin/env node
// Renders images for posts that have no lab results (news, Start Here, explainers).
//
//   node scripts/render-editorial.mjs <post-slug>
//
// Reads scripts/editorial/<slug>.json and writes:
//   public/images/<slug>/cover.jpg     3840x2160 (4K) thumbnail and social image (abstract art, no text)
//   media/<slug>/cover-4k.png          3840x2160 master for social posts
//   media/<slug>/instagram.jpg         2160x2700 (4:5) feed post for Instagram
//   public/images/<slug>/instagram.jpg 2160x2700 (4:5) copy at a public URL for Buffer
//   public/images/<slug>/<shot>.png    in-article charts (2x)
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { artSvg, boldArt, PALETTES, MOTIFS, SECTION_MOTIFS } from "./thumbnail-art.mjs";

const slug = process.argv[2];
if (!slug) {
  console.error("usage: node scripts/render-editorial.mjs <post-slug>");
  process.exit(2);
}
const root = process.cwd();
const spec = JSON.parse(fs.readFileSync(path.join(root, "scripts/editorial", `${slug}.json`), "utf8"));
const font = (pkg, file) => pathToFileURL(path.join(root, "node_modules/@fontsource-variable", pkg, "files", file)).href;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const css = `
@font-face { font-family: Newsreader; src: url(${font("newsreader", "newsreader-latin-wght-normal.woff2")}); font-weight: 200 800; }
@font-face { font-family: Fustat; src: url(${font("fustat", "fustat-latin-wght-normal.woff2")}); font-weight: 200 800; }
@font-face { font-family: Geist Mono; src: url(${font("geist-mono", "geist-mono-latin-wght-normal.woff2")}); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
body { font-family: Fustat, sans-serif; -webkit-font-smoothing: antialiased; color: #0d0b08; }
.mono { font-family: "Geist Mono", monospace; text-transform: uppercase; }
`;

/*
 * Thumbnails (cover + Instagram) follow the Webflow engineering-blog look: abstract geometric
 * art on one flat background colour, no title, no logo, no text. See scripts/thumbnail-art.mjs.
 *
 * Each post gets a palette and a motif. The motif comes from its section's set; the colour never
 * repeats the previous post's, the motif never repeats the last two posts'. The pick is saved into scripts/editorial/<slug>.json as cover.art
 * ({ palette, motif, seed }) so re-rendering keeps the same picture. Set cover.art by hand to
 * force a look, or delete it to pick again.
 */
function pickArt(slug, section) {
  const R = (() => {
    let h = 2166136261;
    for (const ch of slug + Date.now()) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296);
  })();
  const dir = path.join(root, "scripts/editorial");
  const prev = fs.readdirSync(dir)
    .filter((f) => f.endsWith(".json") && f !== `${slug}.json`)
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")).cover ?? {})
    .filter((c) => c.art)
    .sort((a, b) => ((a.art.pickedAt ?? "") < (b.art.pickedAt ?? "") ? 1 : -1))
    .slice(0, 2)
    .map((c) => c.art);
  // Never the previous post's colour; never either of the last two posts' motifs (when the section allows).
  const palettes = Object.keys(PALETTES).filter((p) => p !== prev[0]?.palette);
  const pool = SECTION_MOTIFS[section] ?? MOTIFS;
  const fresh = pool.filter((m) => !prev.some((p) => p.motif === m));
  const motifs = fresh.length ? fresh : pool.filter((m) => m !== prev[0]?.motif);
  return {
    palette: palettes[Math.floor(R() * palettes.length)],
    motif: motifs[Math.floor(R() * motifs.length)],
    seed: slug,
    pickedAt: new Date().toISOString(),
  };
}

const artHtml = (svg) => `<!doctype html><html><head><meta charset="utf-8"><style>* { margin: 0; } html, body { overflow: hidden; } svg { display: block; }</style></head><body>${svg}</body></html>`;

function chooserHtml(s) {
  const rows = s.rows
    .map(
      (r) => `<div class="row"><span class="want">${esc(r.want)}</span><span class="arrow">→</span><span class="pick">${esc(r.pick)}</span></div>`,
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}
    html, body { width: 1200px; background: #f1efeb; }
    .grid { padding: 48px; }
    .panel { background: #fff; border: 1px solid #e3e2e1; }
    .head { padding: 18px 28px; border-bottom: 1px solid #e3e2e1; font-size: 16px; color: #595956; display: flex; justify-content: space-between; }
    .row { display: grid; grid-template-columns: 1fr 40px 220px; align-items: center; gap: 16px; padding: 26px 28px; border-bottom: 1px solid #e3e2e1; }
    .want { font-size: 26px; line-height: 1.3; }
    .arrow { font-size: 26px; color: #a04308; }
    .pick { font-family: Newsreader, serif; font-size: 34px; }
    .foot { padding: 22px 28px; background: #200b00; color: #fff; font-size: 18px; display: flex; gap: 14px; align-items: center; }
    .foot .sq { width: 14px; height: 14px; background: #fe6200; }
  </style></head><body><div class="grid"><div class="panel">
    <div class="head mono"><span>${esc(s.title)}</span><span>FossNoobs</span></div>
    ${rows}
    <div class="foot mono"><span class="sq"></span>${esc(s.footer)}</div>
  </div></div></body></html>`;
}

const outWeb = path.join(root, "public/images", slug);
const outMedia = path.join(root, "media", slug);
fs.mkdirSync(outWeb, { recursive: true });
fs.mkdirSync(outMedia, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });

async function render(html, file, { width, height, scale, type, element }) {
  const page = await browser.newPage({ viewport: { width, height: height ?? 600 }, deviceScaleFactor: scale });
  const tmp = path.join(outMedia, ".render.html");
  fs.writeFileSync(tmp, html);
  await page.goto(pathToFileURL(tmp).href);
  await page.evaluate(() => document.fonts.ready);
  const opts = { path: file, type, quality: type === "jpeg" ? 90 : undefined };
  if (element) await page.locator(element).screenshot(opts);
  else await page.screenshot(opts);
  fs.rmSync(tmp);
  await page.close();
  console.log("wrote", path.relative(root, file));
}

if (!spec.cover.art) {
  spec.cover.art = pickArt(slug, spec.cover.section);
  fs.writeFileSync(path.join(root, "scripts/editorial", `${slug}.json`), JSON.stringify(spec, null, 2) + "\n");
}
const { palette, motif, seed } = spec.cover.art;
console.log("art:", palette, "/", motif);
const cover = artHtml(artSvg({ width: 1920, height: 1080, palette, motif, seed }));
const insta = artHtml(artSvg({ width: 1080, height: 1350, palette, motif, seed }));
await render(cover, path.join(outWeb, "cover.jpg"), { width: 1920, height: 1080, scale: 2, type: "jpeg" });
// Blog-only Bold thumbnail: the site shows blog.jpg; social posts keep cover.jpg and instagram.jpg.
await render(`<!doctype html><html><head><style>*{margin:0}svg{display:block}</style></head><body>${artSvg({ width: 1920, height: 1080, ...boldArt(slug, spec.cover.section) })}</body></html>`, path.join(outWeb, "blog.jpg"), { width: 1920, height: 1080, scale: 2, type: "jpeg" });
await render(cover, path.join(outMedia, "cover-4k.png"), { width: 1920, height: 1080, scale: 2, type: "png" });
await render(insta, path.join(outMedia, "instagram.jpg"), { width: 1080, height: 1350, scale: 2, type: "jpeg" });
// Public copy so Buffer can fetch it for Instagram.
await render(insta, path.join(outWeb, "instagram.jpg"), { width: 1080, height: 1350, scale: 2, type: "jpeg" });
for (const shot of spec.shots ?? []) {
  await render(chooserHtml(shot), path.join(outWeb, `${shot.name}.png`), { width: 1200, scale: 2, type: "png", element: ".grid" });
}
await browser.close();
