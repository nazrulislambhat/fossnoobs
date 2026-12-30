#!/usr/bin/env node
// Renders the FossNoobs brand kit from code (scripts/brand/logo.mjs).
//
//   python3 scripts/brand/wordmark.py      # once, or after changing the wordmark
//   node scripts/brand/render-brand.mjs
//
// Website (public/): logo-light.svg, logo-dark.svg, logo-symbol.svg, favicon.svg, safari-pinned-tab.svg,
//   favicon.ico (16/32/48), apple-touch-icon.png, icon-192/512/1024.png, icon-maskable-512/1024.png, og-default.jpg
// Social kit (brand/): profile pictures, X header, YouTube banner, OG image, logo and mark PNGs.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { COLORS, LOGO, MARK, logoSvg, markPaths, markSvg } from "./logo.mjs";

// --site-only: website logos and icons only; leaves the social kit (brand/, og-default.jpg) as it is.
const SITE_ONLY = process.argv.includes("--site-only");
const root = process.cwd();
const pub = path.join(root, "public");
const kit = SITE_ONLY ? path.join(root, "media/brand-tmp") : path.join(root, "brand");
if (!SITE_ONLY) fs.rmSync(kit, { recursive: true, force: true });
fs.mkdirSync(kit, { recursive: true });
const font = (pkg, file) => pathToFileURL(path.join(root, "node_modules/@fontsource-variable", pkg, "files", file)).href;
const css = `
@font-face { font-family: Inter; src: url(${font("inter", "inter-latin-wght-normal.woff2")}); font-weight: 100 900; }
@font-face { font-family: "Inter Tight"; src: url(${font("inter-tight", "inter-tight-latin-wght-normal.woff2")}); font-weight: 100 900; }
@font-face { font-family: Geist Mono; src: url(${font("geist-mono", "geist-mono-latin-wght-normal.woff2")}); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; } html, body { overflow: hidden; } svg { display: block; }`;
const page = (body, extra = "") => `<!doctype html><html><head><meta charset="utf-8"><style>${css}${extra}</style></head><body>${body}</body></html>`;
const sized = (svg, w, h) => svg.replace(/width="[\d.]+" height="[\d.]+"/, `width="${w}" height="${h}"`);

/* ---------- Vector files ---------- */
fs.writeFileSync(path.join(pub, "logo-light.svg"), logoSvg({ theme: "light" }));
fs.writeFileSync(path.join(pub, "logo-dark.svg"), logoSvg({ theme: "dark" }));
fs.writeFileSync(path.join(pub, "logo-orange.svg"), logoSvg({ theme: "orange" }));
fs.writeFileSync(path.join(pub, "logo-symbol.svg"), markSvg());
// Favicon follows the browser theme: dark head on light tabs, light head on dark tabs.
fs.writeFileSync(path.join(pub, "favicon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -8 64 64" width="64" height="64"><title>FossNoobs</title><style>.h{fill:${COLORS.ink}}.e{fill:${COLORS.paper}}@media (prefers-color-scheme:dark){.h{fill:${COLORS.paper}}.e{fill:${COLORS.ink}}}</style><rect class="h" width="48" height="48"/><path d="M48 14 L60 24 L48 34 Z" fill="${COLORS.orange}"/><rect class="e" x="29" y="11" width="8" height="8"/></svg>`);
// Safari pinned tab: one colour, eye cut out.
fs.writeFileSync(path.join(pub, "safari-pinned-tab.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -8 64 64"><path fill-rule="evenodd" d="M0 0H48V48H0ZM29 11V19H37V11Z"/><path d="M48 14 L60 24 L48 34 Z"/></svg>`);
console.log("wrote public/logo-light.svg, logo-dark.svg, logo-symbol.svg, favicon.svg, safari-pinned-tab.svg");

/* ---------- Square icon: the mark centred on a solid ground ---------- */
// The head (square centred at 24,24 in the mark) is centred; the beak sticks out to the right.
// `center: "mark"` centres the whole mark instead (used for tiny favicons, where it fits better).
function iconSvg(px, { bg = COLORS.ink, head = COLORS.paper, beak = COLORS.orange, eye, share = 0.62, radius = 0, center = "head" } = {}) {
  const w = px * share, s = w / MARK.w;
  const x = center === "head" ? px / 2 - 24 * s : (px - w) / 2;
  const y = center === "head" ? px / 2 - 24 * s : (px - MARK.h * s) / 2;
  const ground = radius ? `<rect width="${px}" height="${px}" rx="${px * radius}" fill="${bg}"/>` : `<rect width="${px}" height="${px}" fill="${bg}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}">${ground}<g transform="translate(${x} ${y}) scale(${s})">${markPaths({ head, beak, eye: eye ?? bg })}</g></svg>`;
}
const PROFILES = {
  orange: { bg: COLORS.orange, head: COLORS.ink, beak: COLORS.paper, eye: COLORS.paper },
  black: { bg: COLORS.ink, head: COLORS.paper, beak: COLORS.orange },
  white: { bg: COLORS.paper, head: COLORS.ink, beak: COLORS.orange },
};

/* ---------- Banners (Bold): solid black, logo, tagline in Inter Tight capitals-free display type, an orange block. ---------- */
function bannerHtml({ w, h, logoH, headline, sub, textLeft, textTop, textW, align = "left", head }) {
  const logo = sized(logoSvg({ theme: "dark", title: false }), (LOGO.w / LOGO.h) * logoH, logoH);
  const big = head
    ? `<div style="position:absolute;left:${head.x}px;top:${head.y}px;width:${head.size}px">${sized(markSvg({ head: "#1c1c1c", beak: "#2a2a2a", eye: COLORS.ink }), head.size, head.size * 0.8)}</div>`
    : "";
  return page(
    `<div class="wrap">${big}<div class="copy">${logo}${headline ? `<h1>${headline}</h1>` : ""}${sub ? `<p>${sub}</p>` : ""}</div></div>`,
    `.wrap { position: relative; width: ${w}px; height: ${h}px; background: ${COLORS.ink}; overflow: hidden; }
     .copy { position: absolute; left: ${textLeft}px; top: ${textTop}px; width: ${textW}px; display: flex; flex-direction: column; gap: ${logoH * 0.42}px; ${align === "center" ? "align-items: center; text-align: center;" : ""} }
     h1 { font-family: "Inter Tight"; font-weight: 800; color: ${COLORS.paper}; letter-spacing: -0.04em; line-height: 0.95; }
     h1 em { font-style: normal; color: ${COLORS.orange}; }
     p { font-family: "Geist Mono"; color: rgba(255,255,255,0.7); letter-spacing: 0.06em; text-transform: uppercase; }
     .wrap::after { content: ""; position: absolute; right: 0; bottom: 0; width: ${Math.round(w * 0.06)}px; height: ${Math.round(h * 0.36)}px; background: ${COLORS.orange}; }
     .wrap::before { content: ""; position: absolute; right: ${Math.round(w * 0.06)}px; bottom: 0; width: ${Math.round(w * 0.04)}px; height: ${Math.round(h * 0.18)}px; background: ${COLORS.lime}; }`,
  );
}

/* ---------- Render ---------- */
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });
async function shot(html, file, w, h, { scale = 1, type = "png", transparent = false } = {}) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  const tmp = path.join(kit, ".render.html");
  fs.writeFileSync(tmp, html);
  await p.goto(pathToFileURL(tmp).href);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: file, type, quality: type === "jpeg" ? 92 : undefined, omitBackground: transparent });
  fs.rmSync(tmp);
  await p.close();
  console.log("wrote", path.relative(root, file), `${Math.round(w * scale)}x${Math.round(h * scale)}`);
}
const svgPage = (svg) => page(svg, "body { background: transparent; }");

// App icons (full-bleed squares; the OS rounds the corners). Maskable: mark inside the 80% safe circle.
for (const [file, px, share] of [["apple-touch-icon.png", 180, 0.62], ["icon-192.png", 192, 0.62], ["icon-512.png", 512, 0.62], ["icon-1024.png", 1024, 0.62], ["icon-maskable-512.png", 512, 0.5], ["icon-maskable-1024.png", 1024, 0.5]])
  await shot(svgPage(iconSvg(px, { share })), path.join(pub, file), px, px);
// favicon.ico layers: a square black tile so it reads on light and dark tabs (packed into public/favicon.ico below).
for (const px of [16, 32, 48]) await shot(svgPage(iconSvg(px, { share: 0.78, center: "mark" })), path.join(kit, `favicon-${px}.png`), px, px, { transparent: true });

if (!SITE_ONLY) {
// Profile pictures, 2048px. Platforms crop to a circle; the mark sits well inside it.
for (const [name, opts] of Object.entries(PROFILES))
  await shot(svgPage(iconSvg(1024, { ...opts, share: 0.56 })), path.join(kit, `profile-${name}-2048.png`), 1024, 1024, { scale: 2 });

// Logo and mark PNGs (transparent, 4K-wide).
const logoW = 1920, logoH = Math.round((logoW / LOGO.w) * LOGO.h);
await shot(svgPage(sized(logoSvg({ theme: "light" }), logoW, logoH)), path.join(kit, "logo-light-3840.png"), logoW, logoH, { scale: 2, transparent: true });
await shot(svgPage(sized(logoSvg({ theme: "dark" }), logoW, logoH)), path.join(kit, "logo-dark-3840.png"), logoW, logoH, { scale: 2, transparent: true });
await shot(svgPage(sized(logoSvg({ theme: "orange" }), logoW, logoH)), path.join(kit, "logo-orange-3840.png"), logoW, logoH, { scale: 2, transparent: true });
await shot(svgPage(sized(markSvg(), 1280, 1024)), path.join(kit, "mark-2560.png"), 1280, 1024, { scale: 2, transparent: true });

// Headers and the default social image: solid black, the logo, the tagline, an orange and a lime block in the corner.
const TAGLINE = "Everyone starts <em>as a noob.</em>";

// X header (1500x500 spec, at 2x). Text sits left of centre; the avatar covers the bottom-left on profiles.
await shot(bannerHtml({ w: 1500, h: 500, logoH: 66, textLeft: 120, textTop: 168, textW: 900, headline: TAGLINE })
  .replace("h1 {", "h1 { font-size: 60px;"), path.join(kit, "x-header-3000x1000.png"), 1500, 500, { scale: 2 });

// YouTube banner: 2560x1440, everything inside the 1546x423 centre safe area. Plus a 3840x2160 master.
const yt = bannerHtml({ w: 2560, h: 1440, logoH: 140, textLeft: 507, textTop: 590, textW: 1546, align: "center", headline: TAGLINE })
  .replace("h1 {", "h1 { font-size: 120px; white-space: nowrap;");
await shot(yt, path.join(kit, "youtube-banner-2560x1440.png"), 2560, 1440);
await shot(yt, path.join(kit, "youtube-banner-3840x2160.png"), 2560, 1440, { scale: 1.5 });

// Default social image (Open Graph / X card), 1200x630 at 2x: centred logo and tagline.
const og = bannerHtml({ w: 1200, h: 630, logoH: 84, textLeft: 0, textTop: 218, textW: 1200, align: "center", headline: TAGLINE })
  .replace("h1 {", "h1 { font-size: 68px;");
await shot(og, path.join(pub, "og-default.jpg"), 1200, 630, { scale: 2, type: "jpeg" });
await shot(og, path.join(kit, "og-default-2400x1260.jpg"), 1200, 630, { scale: 2, type: "jpeg" });
}

await browser.close();
