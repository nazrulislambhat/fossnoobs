#!/usr/bin/env node
// Renders a post's images from its real lab results.
//
//   node scripts/render-images.mjs <test-slug>
//
// Reads lab/results/<slug>/*.json and lab/tests/<slug>/images.json, then writes:
//   public/images/<slug>/cover.jpg        1920x1080, the social image (abstract art, no text)
//   public/images/<slug>/blog.jpg         3840x2160, the Bold blog thumbnail the site shows
//   media/<slug>/cover-4k.png             3840x2160 master for social posts and video
//   public/images/<slug>/<shot>.png       terminal screenshots for inside the article (2x)
//
// Needs Chrome: set CHROME_PATH, or it tries /usr/bin/google-chrome.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { artSvg, boldArt, PALETTES, MOTIFS, SECTION_MOTIFS, rng } from "./thumbnail-art.mjs";

const slug = process.argv[2];
if (!slug) {
  console.error("usage: node scripts/render-images.mjs <test-slug>");
  process.exit(2);
}
const root = process.cwd();
const resultsDir = path.join(root, "lab/results", slug);
const spec = JSON.parse(fs.readFileSync(path.join(root, "lab/tests", slug, "images.json"), "utf8"));
const summary = JSON.parse(fs.readFileSync(path.join(resultsDir, "summary.json"), "utf8"));
const result = (distro) => JSON.parse(fs.readFileSync(path.join(resultsDir, `${distro}.json`), "utf8"));

const NAMES = { fedora: "Fedora", ubuntu: "Ubuntu", debian: "Debian", arch: "Arch" };
const ORDER = ["fedora", "ubuntu", "debian", "arch"];
const PKG = {
  fedora: (p) => `dnf install -y ${p}`,
  ubuntu: (p) => `apt-get install -y ${p}`,
  debian: (p) => `apt-get install -y ${p}`,
  arch: (p) => `pacman -S --noconfirm ${p}`,
};

const font = (pkg, file) => pathToFileURL(path.join(root, "node_modules/@fontsource-variable", pkg, "files", file)).href;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The command as a reader would type it (harness wrappers unwrapped). */
function shownCmd(step, distro) {
  let c = step.cmd;
  const pkg = c.match(/^pkg_install (.+)$/);
  if (pkg) return PKG[distro](pkg[1]);
  if (c.startsWith("bash -c ")) c = c.slice(8);
  if (c.startsWith("bash -ic ")) c = c.slice(9);
  return c;
}

/** Output lines, minus the noise a container's non-interactive shell adds. */
function shownOutput(step, maxLines) {
  const lines = step.output
    .split("\n")
    .filter((l) => !/cannot set terminal process group|no job control in this shell/.test(l))
    .filter((l, i, a) => !(l === "" && (i === 0 || i === a.length - 1)));
  return lines.length > maxLines ? [...lines.slice(0, maxLines - 1), "…"] : lines;
}

function terminal({ distro, steps, maxLines = 6 }) {
  const r = result(distro);
  const body = steps
    .map((n) => {
      const s = r.steps.find((x) => x.n === n);
      if (!s) throw new Error(`step ${n} not found for ${distro}`);
      const ok = s.exit === 0;
      return `<div class="cmd"><span class="ps">$</span> ${esc(shownCmd(s, distro))}</div>
        ${shownOutput(s, maxLines).map((l) => `<div class="out">${esc(l) || "&nbsp;"}</div>`).join("")}
        <div class="exit ${ok ? "ok" : "bad"}">${ok ? "✓ exit 0" : `✕ exit ${s.exit}`}</div>`;
    })
    .join('<div class="gap"></div>');
  return `<div class="term">
    <div class="bar"><span>Terminal · ${esc(r.pretty.replace(" (Container Image)", "").replace(" GNU/Linux", "").replace(/ \(\w+\)$/, ""))}</span><span>FossNoobs lab</span></div>
    <div class="body">${body}</div>
  </div>`;
}

const css = `
@font-face { font-family: Newsreader; src: url(${font("newsreader", "newsreader-latin-wght-normal.woff2")}); font-weight: 200 800; }
@font-face { font-family: Fustat; src: url(${font("fustat", "fustat-latin-wght-normal.woff2")}); font-weight: 200 800; }
@font-face { font-family: Geist Mono; src: url(${font("geist-mono", "geist-mono-latin-wght-normal.woff2")}); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
body { font-family: Fustat, sans-serif; -webkit-font-smoothing: antialiased; }
.term { background: #fff; border: 1px solid #e3e2e1; color: #0d0b08; font-family: "Geist Mono", monospace; }
.bar { display: flex; justify-content: space-between; padding: 14px 22px; border-bottom: 1px solid #e3e2e1; font-size: 15px; text-transform: uppercase; color: #595956; }
.body { padding: 22px; font-size: 19px; line-height: 1.55; }
.cmd, .out { white-space: pre-wrap; word-break: break-word; }
.ps { color: #a04308; }
.cmd { font-weight: 500; }
.out { color: #3a3835; }
.exit { margin-top: 4px; font-size: 15px; text-transform: uppercase; }
.exit.ok { color: #4b5a10; }
.exit.bad { color: #a04308; }
.gap { height: 18px; }
.tag { display: inline-flex; gap: 8px; align-items: center; padding: 6px 12px; font-family: "Geist Mono", monospace; text-transform: uppercase; }
.works { background: #d2d55a; color: #0d0b08; }
.works-with-fix { background: #ffd5ba; color: #0d0b08; }
.broken { background: #fe6200; color: #200b00; }
`;

const MARK = { works: "✓", "works-with-fix": "~", broken: "✕" };
const LABEL = { works: "Works", "works-with-fix": "Works with fix", broken: "Broken" };

function coverHtml() {
  const c = spec.cover;
  const rows = [...summary.distros].sort((a, b) => ORDER.indexOf(a.distro) - ORDER.indexOf(b.distro));
  const tags = rows
    .map((d) => `<div class="drow"><span>${NAMES[d.distro]} ${d.distro === "arch" ? "rolling" : esc(d.version)}</span><span class="tag ${d.verdict}">${MARK[d.verdict]} ${LABEL[d.verdict]}</span></div>`)
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}
    html, body { width: 1920px; height: 1080px; background: #200b00; color: #fff; overflow: hidden; }
    .wrap { display: grid; grid-template-columns: 1fr 940px; gap: 80px; height: 100%; padding: 110px 110px 100px; }
    .left { display: flex; flex-direction: column; }
    .eyebrow { font-family: "Geist Mono", monospace; font-size: 26px; text-transform: uppercase; color: #c9cc38; display: flex; align-items: center; gap: 16px; }
    .sq { width: 22px; height: 22px; background: #fe6200; }
    h1 { margin-top: 56px; font-family: Newsreader, serif; font-weight: 300; font-size: 84px; line-height: 1.12; }
    h1 em { font-style: normal; color: #fe6200; }
    .verdicts { margin-top: auto; display: grid; gap: 14px; font-family: "Geist Mono", monospace; font-size: 24px; text-transform: uppercase; }
    .drow { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,.3); padding-top: 14px; color: rgba(255,255,255,.8); }
    .drow .tag { font-size: 22px; }
    .right { display: flex; align-items: center; }
    .right .term { width: 100%; }
    .right .body { font-size: 22px; }
    .right .bar { font-size: 17px; }
  </style></head><body><div class="wrap">
    <div class="left">
      <div class="eyebrow"><span class="sq"></span>FossNoobs · ${esc(c.label)}</div>
      <h1>${c.title}</h1>
      <div class="verdicts">${tags}</div>
    </div>
    <div class="right">${terminal(c.terminal)}</div>
  </div></body></html>`;
}

function shotHtml(shot) {
  const terms = (shot.terminals ?? [shot]).map((t) => terminal(t)).join("");
  const cols = shot.columns ?? 1;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}
    html, body { background: #f1efeb; width: ${shot.width ?? 1200}px; }
    .grid { display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 24px; padding: 40px; }
  </style></head><body><div class="grid">${terms}</div></body></html>`;
}

const outWeb = path.join(root, "public/images", slug);
const outMedia = path.join(root, "media", slug);
fs.mkdirSync(outWeb, { recursive: true });
fs.mkdirSync(outMedia, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });

async function render(html, file, { width, height, scale, type, fullPage }) {
  const page = await browser.newPage({ viewport: { width, height: height ?? 600 }, deviceScaleFactor: scale });
  const tmp = path.join(outMedia, ".render.html");
  fs.writeFileSync(tmp, html);
  await page.goto(pathToFileURL(tmp).href);
  await page.evaluate(() => document.fonts.ready);
  const opts = { path: file, type, quality: type === "jpeg" ? 86 : undefined };
  if (fullPage) await page.locator(".grid").screenshot(opts);
  else await page.screenshot(opts);
  fs.rmSync(tmp);
  await page.close();
  console.log("wrote", path.relative(root, file));
}

// Thumbnail: abstract art in the house style (scripts/thumbnail-art.mjs), saved as cover.art in images.json.
if (!spec.cover.art) {
  const R = rng(slug + Date.now());
  const motifs = SECTION_MOTIFS[spec.cover.section] ?? MOTIFS;
  const palettes = Object.keys(PALETTES);
  spec.cover.art = { palette: palettes[Math.floor(R() * palettes.length)], motif: motifs[Math.floor(R() * motifs.length)], seed: slug, pickedAt: new Date().toISOString() };
  fs.writeFileSync(path.join(root, "lab/tests", slug, "images.json"), JSON.stringify(spec, null, 2) + "\n");
}
const art = (w, h) => `<!doctype html><html><head><meta charset="utf-8"><style>* { margin: 0; } svg { display: block; }</style></head><body>${artSvg({ width: w, height: h, ...spec.cover.art })}</body></html>`;
const cover = art(1920, 1080);
await render(cover, path.join(outWeb, "cover.jpg"), { width: 1920, height: 1080, scale: 1, type: "jpeg" });
// Blog-only Bold thumbnail: the site shows blog.jpg; social posts keep cover.jpg and instagram.jpg.
await render(`<!doctype html><html><head><style>*{margin:0}svg{display:block}</style></head><body>${artSvg({ width: 1920, height: 1080, ...boldArt(slug, spec.cover.section) })}</body></html>`, path.join(outWeb, "blog.jpg"), { width: 1920, height: 1080, scale: 2, type: "jpeg" });
await render(cover, path.join(outMedia, "cover-4k.png"), { width: 1920, height: 1080, scale: 2, type: "png" });
await render(art(1080, 1350), path.join(outWeb, "instagram.jpg"), { width: 1080, height: 1350, scale: 1, type: "jpeg" });
for (const shot of spec.shots ?? []) {
  await render(shotHtml(shot), path.join(outWeb, `${shot.name}.png`), { width: shot.width ?? 1200, scale: 2, type: "png", fullPage: true });
}
await browser.close();
