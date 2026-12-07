#!/usr/bin/env node
// Renders an Instagram carousel (4:5 slides with text) for a post.
//
//   node scripts/render-carousel.mjs <post-slug>
//
// Reads scripts/carousels/<slug>.json and the post's art pick from scripts/editorial/<slug>.json
// (run render-editorial.mjs first), then writes:
//   public/images/<slug>/carousel-01.jpg … carousel-NN.jpg   2160x2700, public URLs for Buffer
//
// Unlike thumbnails, carousel slides carry text: on a phone feed the words are what stop the scroll.
// Spec:
// {
//   "kicker": "Start Here · Beginner",                 // small label on the cover slide
//   "title": "Try Linux without <em>touching Windows</em>",  // cover headline, <em> = orange
//   "slides": [                                        // 3–7 content slides
//     { "label": "Step 1", "heading": "Download Linux Mint", "body": ["Short line", "Another"], "code": "optional" }
//   ],
//   "cta": "The full guide has boot keys for every brand."   // last-slide line (optional)
// }
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { artSvg } from "./thumbnail-art.mjs";

const slug = process.argv[2];
if (!slug) {
  console.error("usage: node scripts/render-carousel.mjs <post-slug>");
  process.exit(2);
}
const root = process.cwd();
const spec = JSON.parse(fs.readFileSync(path.join(root, "scripts/carousels", `${slug}.json`), "utf8"));
const editorialFile = path.join(root, "scripts/editorial", `${slug}.json`);
const art = fs.existsSync(editorialFile) ? JSON.parse(fs.readFileSync(editorialFile, "utf8")).cover?.art : null;
const { palette = "peach", motif = "dots", seed = slug } = art ?? {};

const font = (pkg, file) => pathToFileURL(path.join(root, "node_modules/@fontsource-variable", pkg, "files", file)).href;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Headlines may use <em> for the orange accent; everything else is escaped.
const rich = (s) => esc(s).replace(/&lt;em&gt;/g, "<em>").replace(/&lt;\/em&gt;/g, "</em>");
const logo = (theme) => fs.readFileSync(path.join(root, "public", theme === "dark" ? "logo-dark.svg" : "logo-light.svg"), "utf8");

const C = { ink: "#200b00", paper: "#f1efeb", orange: "#fe6200", peach: "#ffd5ba", muted: "#5a554f" };
const W = 1080, H = 1350;
const total = spec.slides.length + 2;

const css = `
@font-face { font-family: Newsreader; src: url(${font("newsreader", "newsreader-latin-wght-normal.woff2")}); font-weight: 200 800; }
@font-face { font-family: Inter; src: url(${font("inter", "inter-latin-wght-normal.woff2")}); font-weight: 100 900; }
@font-face { font-family: Geist Mono; src: url(${font("geist-mono", "geist-mono-latin-wght-normal.woff2")}); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
body { font-family: Inter, sans-serif; -webkit-font-smoothing: antialiased; }
.slide { position: relative; width: ${W}px; height: ${H}px; display: flex; flex-direction: column; overflow: hidden; }
.mono { font-family: "Geist Mono", monospace; text-transform: uppercase; letter-spacing: 0.08em; }
.display { font-family: Newsreader, serif; font-weight: 600; letter-spacing: -0.02em; line-height: 1.04; }
.display em { font-style: normal; color: ${C.orange}; }
.top { display: flex; align-items: center; justify-content: space-between; padding: 64px 80px 0; }
.top svg { height: 44px; width: auto; }
.count { font-size: 26px; }
.art svg { display: block; }
`;

const page = (body, bg) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body style="background:${bg}">${body}</body></html>`;

function coverSlide() {
  const band = artSvg({ width: W, height: 640, palette, motif, seed });
  return page(
    `<div class="slide" style="background:${C.ink};color:${C.paper}">
      <div class="art" style="height:640px">${band}</div>
      <div style="flex:1;display:flex;flex-direction:column;padding:64px 80px 72px">
        <p class="mono" style="font-size:26px;color:${C.peach}">${esc(spec.kicker ?? "")}</p>
        <h1 class="display" style="font-size:${spec.title.length > 48 ? 88 : 100}px;margin-top:24px">${rich(spec.title)}</h1>
        <div style="margin-top:auto;display:flex;align-items:center;justify-content:space-between">
          <span style="display:block;height:44px">${logo("dark").replace("<svg", '<svg style="height:44px;width:auto"')}</span>
          <span style="font-size:30px;font-weight:600;color:${C.orange}">Swipe →</span>
        </div>
      </div>
    </div>`,
    C.ink,
  );
}

function contentSlide(s, i) {
  const body = (s.body ?? [])
    .map(
      (line) =>
        `<li style="display:flex;gap:24px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;margin-top:24px;border-radius:3px;background:${C.orange};transform:rotate(45deg)"></span><span>${rich(line)}</span></li>`,
    )
    .join("");
  const code = s.code
    ? `<pre style="margin-top:40px;padding:32px 36px;border-radius:16px;background:${C.ink};color:${C.peach};font:500 30px/1.45 'Geist Mono',monospace;white-space:pre-wrap;word-break:break-all">${esc(s.code)}</pre>`
    : "";
  return page(
    `<div class="slide" style="background:${C.paper};color:${C.ink}">
      <div class="top">${logo("light")}<span class="mono count" style="color:${C.muted}">${i + 2} / ${total}</span></div>
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 80px">
        ${s.label ? `<p class="mono" style="font-size:28px;font-weight:600;color:${C.orange}">${esc(s.label)}</p>` : ""}
        <h2 class="display" style="font-size:${s.heading.length > 30 ? 88 : 104}px;margin-top:24px">${rich(s.heading)}</h2>
        <ul style="list-style:none;margin-top:52px;display:grid;gap:30px;font-size:44px;line-height:1.38;color:#2b211b">${body}</ul>
        ${code}
      </div>
      <div style="display:flex;align-items:center;gap:24px;padding:0 80px 72px">
        <div style="flex:1;height:8px;border-radius:8px;background:#dcd6cd"><div style="height:8px;border-radius:8px;width:${(((i + 2) / total) * 100).toFixed(1)}%;background:${C.orange}"></div></div>
        <span style="font-size:30px;font-weight:600;color:${C.orange}">${i + 2 < total - 1 ? "Swipe →" : "One more →"}</span>
      </div>
    </div>`,
    C.paper,
  );
}

function endSlide() {
  return page(
    `<div class="slide" style="background:${C.peach};color:${C.ink};padding:80px">
      <div style="height:52px">${logo("light").replace("<svg", '<svg style="height:52px;width:auto"')}</div>
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center">
        <h2 class="display" style="font-size:120px">Full guide:<br><em>link in bio.</em></h2>
        ${spec.cta ? `<p style="margin-top:40px;font-size:40px;line-height:1.35;max-width:22ch">${rich(spec.cta)}</p>` : ""}
      </div>
      <div style="display:grid;gap:18px;font-size:34px;font-weight:600">
        <p>→ Save this for later</p>
        <p>→ Follow @fossnoobs for one Linux story a day</p>
        <p class="mono" style="font-size:26px;margin-top:12px">fossnoobs.com · Everyone starts as a noob.</p>
      </div>
    </div>`,
    C.peach,
  );
}

const outWeb = path.join(root, "public/images", slug);
fs.mkdirSync(outWeb, { recursive: true });
for (const f of fs.readdirSync(outWeb)) if (/^carousel-\d+\.jpg$/.test(f)) fs.rmSync(path.join(outWeb, f));

const slides = [coverSlide(), ...spec.slides.map(contentSlide), endSlide()];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });
const tmp = path.join(outWeb, ".render.html");
for (const [i, html] of slides.entries()) {
  const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  fs.writeFileSync(tmp, html);
  await pg.goto(pathToFileURL(tmp).href);
  await pg.evaluate(() => document.fonts.ready);
  // Fail loudly if a slide's text runs off the bottom.
  const overflow = await pg.evaluate(() => document.querySelector(".slide").scrollHeight > document.querySelector(".slide").clientHeight + 1);
  if (overflow) console.warn(`warning: slide ${i + 1} overflows; shorten its text`);
  const file = path.join(outWeb, `carousel-${String(i + 1).padStart(2, "0")}.jpg`);
  await pg.screenshot({ path: file, type: "jpeg", quality: 90 });
  await pg.close();
  console.log("wrote", path.relative(root, file));
}
fs.rmSync(tmp);
await browser.close();
