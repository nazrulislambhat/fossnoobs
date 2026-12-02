#!/usr/bin/env node
// Renders images for posts that have no lab results (news, Start Here, explainers).
//
//   node scripts/render-editorial.mjs <post-slug>
//
// Reads scripts/editorial/<slug>.json and writes:
//   public/images/<slug>/cover.jpg     1920x1080 thumbnail and social image
//   media/<slug>/cover-4k.png          3840x2160 master for social posts
//   media/<slug>/instagram.jpg         2160x2700 (4:5) feed post for Instagram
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

function coverHtml(c) {
  const cards = c.cards
    .map(
      (k, i) => `<div class="card ${k.pick ? "pick" : ""}">
        <span class="n mono">0${i + 1}</span>
        <span class="name">${esc(k.name)}</span>
        <span class="note mono">${esc(k.note)}</span>
      </div>`,
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}
    html, body { width: 1920px; height: 1080px; background: #f1efeb; overflow: hidden; }
    .wrap { display: grid; grid-template-columns: 1fr 820px; gap: 90px; height: 100%; padding: 110px; }
    .left { display: flex; flex-direction: column; }
    .eyebrow { font-size: 26px; color: #595956; display: flex; align-items: center; gap: 16px; }
    .sq { width: 22px; height: 22px; background: #fe6200; }
    h1 { margin-top: 60px; font-family: Newsreader, serif; font-weight: 300; font-size: 104px; line-height: 1.06; letter-spacing: -0.01em; }
    h1 em { font-style: normal; color: #a04308; }
    .logo { margin-top: auto; height: 64px; }
    .logo svg { height: 64px; width: auto; }
    .right { display: flex; flex-direction: column; justify-content: center; gap: 16px; }
    .card { display: grid; grid-template-columns: 64px 1fr auto; align-items: center; gap: 20px; background: #fff; border: 1px solid #e3e2e1; padding: 26px 30px; }
    .card .n { font-size: 20px; color: #595956; }
    .card .name { font-family: Newsreader, serif; font-size: 46px; font-weight: 400; }
    .card .note { font-size: 18px; color: #595956; text-align: right; }
    .card.pick { background: #200b00; border-color: #200b00; color: #fff; }
    .card.pick .n, .card.pick .note { color: #c9cc38; }
  </style></head><body><div class="wrap">
    <div class="left">
      <div class="eyebrow mono"><span class="sq"></span>FossNoobs · ${esc(c.label)}</div>
      <h1>${c.title}</h1>
      <div class="logo">${logo}</div>
    </div>
    <div class="right">${cards}</div>
  </div></body></html>`;
}

function instagramHtml(c) {
  const cards = c.cards
    .map((k, i) => `<div class="card ${k.pick ? "pick" : ""}"><span class="n mono">0${i + 1}</span><span class="name">${esc(k.name)}</span><span class="note mono">${esc(k.note)}</span></div>`)
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}
    html, body { width: 1080px; height: 1350px; background: #f1efeb; overflow: hidden; }
    .wrap { display: flex; flex-direction: column; height: 100%; padding: 80px 72px 64px; }
    .eyebrow { font-size: 22px; color: #595956; display: flex; align-items: center; gap: 14px; }
    .sq { width: 18px; height: 18px; background: #fe6200; }
    h1 { margin-top: 56px; font-family: Newsreader, serif; font-weight: 300; font-size: 108px; line-height: 1.06; letter-spacing: -0.01em; }
    h1 em { font-style: normal; color: #a04308; }
    .sub { margin-top: 40px; font-size: 30px; line-height: 1.4; color: #3a3835; max-width: 860px; }
    .cards { margin-top: auto; display: grid; gap: 12px; }
    .card { display: grid; grid-template-columns: 52px 1fr auto; align-items: center; gap: 16px; background: #fff; border: 1px solid #e3e2e1; padding: 20px 24px; }
    .card .n { font-size: 17px; color: #595956; }
    .card .name { font-family: Newsreader, serif; font-size: 38px; }
    .card .note { font-size: 15px; color: #595956; text-align: right; }
    .card.pick { background: #200b00; border-color: #200b00; color: #fff; }
    .card.pick .n, .card.pick .note { color: #c9cc38; }
    .logo { margin-top: 44px; height: 48px; }
    .logo svg { height: 48px; width: auto; }
  </style></head><body><div class="wrap">
    <div class="eyebrow mono"><span class="sq"></span>FossNoobs · ${esc(c.label)}</div>
    <h1>${c.title}</h1>
    ${c.sub ? `<p class="sub">${esc(c.sub)}</p>` : ""}
    <div class="cards">${cards}</div>
    <div class="logo">${logo}</div>
  </div></body></html>`;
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

const cover = coverHtml(spec.cover);
await render(cover, path.join(outWeb, "cover.jpg"), { width: 1920, height: 1080, scale: 1, type: "jpeg" });
await render(cover, path.join(outMedia, "cover-4k.png"), { width: 1920, height: 1080, scale: 2, type: "png" });
await render(instagramHtml(spec.cover), path.join(outMedia, "instagram.jpg"), { width: 1080, height: 1350, scale: 2, type: "jpeg" });
for (const shot of spec.shots ?? []) {
  await render(chooserHtml(shot), path.join(outWeb, `${shot.name}.png`), { width: 1200, scale: 2, type: "png", element: ".grid" });
}
await browser.close();
