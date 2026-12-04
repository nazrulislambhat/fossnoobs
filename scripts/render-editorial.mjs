#!/usr/bin/env node
// Renders images for posts that have no lab results (news, Start Here, explainers).
//
//   node scripts/render-editorial.mjs <post-slug>
//
// Reads scripts/editorial/<slug>.json and writes:
//   public/images/<slug>/cover.jpg     1920x1080 thumbnail and social image
//   media/<slug>/cover-4k.png          3840x2160 master for social posts
//   media/<slug>/instagram.jpg         2160x2700 (4:5) feed post for Instagram
//   public/images/<slug>/instagram.jpg 1080x1350 copy at a public URL for Buffer
//   public/images/<slug>/<shot>.png    in-article charts (2x)
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const slug = process.argv[2];
if (!slug) {
  console.error("usage: node scripts/render-editorial.mjs <post-slug>");
  process.exit(2);
}
const root = process.cwd();
const spec = JSON.parse(fs.readFileSync(path.join(root, "scripts/editorial", `${slug}.json`), "utf8"));
const font = (pkg, file) => pathToFileURL(path.join(root, "node_modules/@fontsource-variable", pkg, "files", file)).href;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const logo = fs.readFileSync(path.join(root, "public/logo-light.svg"), "utf8");

const css = `
@font-face { font-family: Newsreader; src: url(${font("newsreader", "newsreader-latin-wght-normal.woff2")}); font-weight: 200 800; }
@font-face { font-family: Fustat; src: url(${font("fustat", "fustat-latin-wght-normal.woff2")}); font-weight: 200 800; }
@font-face { font-family: Geist Mono; src: url(${font("geist-mono", "geist-mono-latin-wght-normal.woff2")}); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
body { font-family: Fustat, sans-serif; -webkit-font-smoothing: antialiased; color: #0d0b08; }
.mono { font-family: "Geist Mono", monospace; text-transform: uppercase; }
`;

// Thumbnails: title, section, level, the wordmark and a big penguin. Nothing else.
const symbol = fs.readFileSync(path.join(root, "public/logo-symbol.svg"), "utf8").replace(/<title>.*?<\/title>/, "");
const recolor = (svg, body, accent) => svg.replaceAll("#200B00", body).replaceAll("#F1EFEB", body).replaceAll("#FE6200", accent);

/*
 * Thumbnail looks are picked at random per post so the social feed doesn't look the same
 * every day. A colour theme and a layout are chosen from the lists below, never repeating the
 * previous post's theme or layout. The pick is saved back into scripts/editorial/<slug>.json
 * (cover.theme, cover.layout) so re-rendering a post keeps its look. Set either field by hand
 * to force a look. No blue backgrounds, on purpose.
 */
const THEMES = {
  paper:   { bg: "#f1efeb", ink: "#0d0b08", em: "#a04308", frame: "#d5d1ca", cat: ["#ffd5ba", "#0d0b08"], lvl: "#0d0b08", body: "#200B00", acc: "#FE6200", word: "#200B00" },
  coffee:  { bg: "#200b00", ink: "#ffffff", em: "#fe6200", frame: "rgba(255,255,255,0.18)", cat: ["#ffd5ba", "#0d0b08"], lvl: "#ffffff", body: "#F1EFEB", acc: "#FE6200", word: "#F1EFEB" },
  orange:  { bg: "#fe6200", ink: "#200b00", em: "#ffffff", frame: "rgba(32,11,0,0.25)", cat: ["#200b00", "#ffffff"], lvl: "#200b00", body: "#200B00", acc: "#F1EFEB", word: "#200B00", wordAcc: "#F1EFEB" },
  peach:   { bg: "#ffd5ba", ink: "#200b00", em: "#a04308", frame: "rgba(32,11,0,0.2)", cat: ["#200b00", "#ffd5ba"], lvl: "#200b00", body: "#200B00", acc: "#FE6200", word: "#200B00" },
  forest:  { bg: "#17392a", ink: "#f1efeb", em: "#ffb27a", frame: "rgba(255,255,255,0.18)", cat: ["#ffd5ba", "#0d0b08"], lvl: "#f1efeb", body: "#F1EFEB", acc: "#FE6200", word: "#F1EFEB" },
  mustard: { bg: "#f4c542", ink: "#200b00", em: "#8a3300", frame: "rgba(32,11,0,0.22)", cat: ["#200b00", "#f4c542"], lvl: "#200b00", body: "#200B00", acc: "#E04E00", word: "#200B00", wordAcc: "#E04E00" },
  plum:    { bg: "#3a1730", ink: "#fbf3ee", em: "#ff9a6b", frame: "rgba(255,255,255,0.18)", cat: ["#ffd5ba", "#0d0b08"], lvl: "#fbf3ee", body: "#FBF3EE", acc: "#FE6200", word: "#FBF3EE" },
  sage:    { bg: "#dfe5d3", ink: "#1b2a1f", em: "#a04308", frame: "rgba(27,42,31,0.18)", cat: ["#1b2a1f", "#dfe5d3"], lvl: "#1b2a1f", body: "#1B2A1F", acc: "#FE6200", word: "#1B2A1F" },
};
const LAYOUTS = ["classic", "hero", "stacked"];

// Old specs used "variant": "alt" (dark coffee) or "paper".
function theme(c) {
  const name = c.theme ?? (c.variant === "alt" ? "coffee" : "paper");
  const t = THEMES[name] ?? THEMES.paper;
  return { ...t, wordmark: recolor(logo, t.word, t.wordAcc ?? "#FE6200"), penguin: recolor(symbol, t.body, t.acc) };
}
function themeCss(t) {
  return `html, body { background: ${t.bg} !important; } h1 { color: ${t.ink} !important; } h1 em { color: ${t.em} !important; }
    .frame { border-color: ${t.frame} !important; } .chip.lvl { border-color: ${t.lvl} !important; color: ${t.lvl} !important; }
    .chip.cat { background: ${t.cat[0]} !important; color: ${t.cat[1]} !important; }`;
}

// Seeded pick from the slug, skipping the previous post's theme and layout.
function pickLook(slug) {
  let h = 2166136261;
  for (const ch of slug) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const rand = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296);
  const dir = path.join(root, "scripts/editorial");
  const prev = fs.readdirSync(dir)
    .filter((f) => f.endsWith(".json") && f !== `${slug}.json`)
    .map((f) => { const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); return { at: j.cover?.pickedAt ?? "", c: j.cover ?? {} }; })
    .sort((a, b) => (a.at < b.at ? 1 : -1))[0]?.c ?? {};
  const prevTheme = prev.theme ?? (prev.variant === "alt" ? "coffee" : "paper");
  const themes = Object.keys(THEMES).filter((n) => n !== prevTheme);
  const layouts = LAYOUTS.filter((n) => n !== prev.layout);
  return { theme: themes[Math.floor(rand() * themes.length)], layout: layouts[Math.floor(rand() * layouts.length)] };
}
const SECTIONS = { "start-here": "Start Here", news: "News", guides: "Guides", distros: "Distros", apps: "Apps", "deep-dives": "Deep Dives" };
const LEVELS = { beginner: ["Beginner", 1], intermediate: ["Intermediate", 2], advanced: ["Advanced", 3] };

function chips(c, size) {
  const [label, n] = LEVELS[c.level] ?? [null, 0];
  const dots = "●".repeat(n) + "○".repeat(3 - n);
  return `<div class="chips" style="font-size:${size}px">
    <span class="chip cat">${esc(SECTIONS[c.section] ?? c.section)}</span>
    ${label ? `<span class="chip lvl"><span class="dots">${dots}</span>${label}</span>` : ""}
  </div>`;
}

const thumbCss = `
  .chips { display: flex; gap: 0.6em; font-family: "Geist Mono", monospace; text-transform: uppercase; letter-spacing: 0.02em; }
  .chip { display: inline-flex; align-items: center; gap: 0.5em; padding: 0.35em 0.7em; line-height: 1; }
  .chip.cat { background: #ffd5ba; color: #0d0b08; }
  .chip.lvl { border: 2px solid #0d0b08; color: #0d0b08; }
  .chip .dots { letter-spacing: -0.12em; }
  h1 { font-family: Newsreader, serif; font-weight: 300; letter-spacing: -0.015em; color: #0d0b08; }
  h1 em { font-style: normal; color: #a04308; }
  .frame { position: absolute; border: 2px solid #d5d1ca; pointer-events: none; }
  .big svg { width: 100%; height: 100%; display: block; }
`;

function coverHtml(c) {
  const t = theme(c);
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}${thumbCss}
    html, body { width: 1920px; height: 1080px; background: #f1efeb; overflow: hidden; position: relative; }
    .frame { inset: 48px; }
    .left { position: absolute; left: 140px; top: 140px; bottom: 140px; width: 1060px; display: flex; flex-direction: column; }
    h1 { margin-top: 56px; font-size: 112px; line-height: 1.04; }
    .logo { margin-top: auto; height: 72px; }
    .logo svg { height: 72px; width: auto; display: block; }
    .big { position: absolute; right: 170px; top: 150px; width: 470px; height: 780px; }
    .hero .left { width: 1240px; } .hero h1 { font-size: 124px; }
    .hero .big { right: -60px; top: 330px; width: 520px; height: 860px; }
    .stacked .left { top: 120px; bottom: 130px; width: 1180px; justify-content: flex-end; }
    .stacked h1 { margin-top: 36px; font-size: 104px; } .stacked .logo { position: absolute; top: 0; margin: 0; }
    .stacked .big { right: 150px; top: 120px; width: 300px; height: 497px; }
    ${themeCss(t)}
  </style></head><body class="${c.layout ?? "classic"}">
    <div class="frame"></div>
    <div class="left">
      ${chips(c, 30)}
      <h1>${c.title}</h1>
      <div class="logo">${t.wordmark}</div>
    </div>
    <div class="big">${t.penguin}</div>
  </body></html>`;
}

function instagramHtml(c) {
  const t = theme(c);
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}${thumbCss}
    html, body { width: 1080px; height: 1350px; background: #f1efeb; overflow: hidden; position: relative; }
    .frame { inset: 32px; }
    .top { position: absolute; left: 88px; right: 88px; top: 96px; }
    h1 { margin-top: 48px; font-size: 96px; line-height: 1.05; }
    .logo { position: absolute; left: 88px; bottom: 96px; height: 56px; }
    .logo svg { height: 56px; width: auto; display: block; }
    .big { position: absolute; right: 96px; bottom: 90px; width: 370px; height: 613px; }
    .hero h1 { font-size: 104px; } .hero .big { right: -70px; bottom: -40px; width: 470px; height: 779px; }
    .stacked .top { top: auto; bottom: 200px; } .stacked .big { left: 88px; right: auto; top: 96px; bottom: auto; width: 250px; height: 414px; }
    .stacked .logo { left: auto; right: 88px; }
    ${themeCss(t)}
  </style></head><body class="${c.layout ?? "classic"}">
    <div class="frame"></div>
    <div class="top">
      ${chips(c, 24)}
      <h1>${c.title}</h1>
    </div>
    <div class="logo">${t.wordmark}</div>
    <div class="big">${t.penguin}</div>
  </body></html>`;
}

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
  const opts = { path: file, type, quality: type === "jpeg" ? 86 : undefined };
  if (element) await page.locator(element).screenshot(opts);
  else await page.screenshot(opts);
  fs.rmSync(tmp);
  await page.close();
  console.log("wrote", path.relative(root, file));
}

if (!spec.cover.theme || !spec.cover.layout) {
  const look = pickLook(slug);
  spec.cover.theme ??= look.theme;
  spec.cover.layout ??= look.layout;
  spec.cover.pickedAt = new Date().toISOString();
  fs.writeFileSync(path.join(root, "scripts/editorial", `${slug}.json`), JSON.stringify(spec, null, 2) + "\n");
  console.log("look:", spec.cover.theme, "/", spec.cover.layout);
}
const cover = coverHtml(spec.cover);
await render(cover, path.join(outWeb, "cover.jpg"), { width: 1920, height: 1080, scale: 1, type: "jpeg" });
await render(cover, path.join(outMedia, "cover-4k.png"), { width: 1920, height: 1080, scale: 2, type: "png" });
await render(instagramHtml(spec.cover), path.join(outMedia, "instagram.jpg"), { width: 1080, height: 1350, scale: 2, type: "jpeg" });
// Public copy so Buffer can fetch it for Instagram.
await render(instagramHtml(spec.cover), path.join(outWeb, "instagram.jpg"), { width: 1080, height: 1350, scale: 1, type: "jpeg" });
for (const shot of spec.shots ?? []) {
  await render(chooserHtml(shot), path.join(outWeb, `${shot.name}.png`), { width: 1200, scale: 2, type: "png", element: ".grid" });
}
await browser.close();
