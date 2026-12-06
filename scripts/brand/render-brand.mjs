#!/usr/bin/env node
// Renders the FossNoobs brand kit from code (logo.mjs + thumbnail-art.mjs).
//
//   python3 scripts/brand/wordmark.py      # once, or after changing the wordmark
//   node scripts/brand/render-brand.mjs
//
// Website (public/): logo-light.svg, logo-dark.svg, logo-symbol.svg, apple-touch-icon.png,
//   icon-192/512/1024.png, icon-maskable-512/1024.png, favicon-*.png (for favicon.ico), og-default.jpg
// Social kit (brand/): profile pictures, X header, YouTube banner, logo PNGs (4K).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { COLORS, LOGO_WIDTH, logoSvg, symbolPaths, symbolSvg } from "./logo.mjs";
import { artSvg } from "../thumbnail-art.mjs";

const root = process.cwd();
const pub = path.join(root, "public");
const kit = path.join(root, "brand");
fs.mkdirSync(kit, { recursive: true });
const font = (pkg, file) => pathToFileURL(path.join(root, "node_modules/@fontsource-variable", pkg, "files", file)).href;

const css = `
@font-face { font-family: Newsreader; src: url(${font("newsreader", "newsreader-latin-wght-normal.woff2")}); font-weight: 200 800; }
@font-face { font-family: Inter; src: url(${font("inter", "inter-latin-wght-normal.woff2")}); font-weight: 100 900; }
@font-face { font-family: Geist Mono; src: url(${font("geist-mono", "geist-mono-latin-wght-normal.woff2")}); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; } html, body { overflow: hidden; }
`;

/* ---------- SVG files for the site ---------- */
fs.writeFileSync(path.join(pub, "logo-light.svg"), logoSvg({ theme: "light" }));
fs.writeFileSync(path.join(pub, "logo-dark.svg"), logoSvg({ theme: "dark" }));
fs.writeFileSync(path.join(pub, "logo-symbol.svg"), symbolSvg());
fs.writeFileSync(path.join(pub, "favicon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><title>FossNoobs</title><rect width="64" height="64" rx="12" fill="${COLORS.ink}"/><g transform="translate(9.2 5.9) scale(1.03)">${symbolPaths({ body: COLORS.paper })}</g></svg>`);
console.log("wrote public/logo-light.svg, logo-dark.svg, logo-symbol.svg");

/* ---------- Building blocks ---------- */
// Icon in the thumbnail style: abstract art ground + the penguin on a rounded plate.
// `art: false` drops the art (used at favicon sizes, where it would only be noise).
function artIconSvg(px, { palette = "coffee", motif = "pills", plate = COLORS.ink, body = COLORS.paper, accent = COLORS.orange, plateShare = 0.6, share = 0.42, art = true, seed = "fossnoobs-icon" } = {}) {
  const ground = art ? artSvg({ width: px, height: px, palette, motif, seed }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") : "";
  const p = px * plateShare, o = (px - p) / 2;
  const h = px * share, s = h / 53, x = px / 2 - 22 * s, y = px / 2 - 34.5 * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}">${ground}<rect x="${o}" y="${o}" width="${p}" height="${p}" rx="${p * 0.14}" fill="${plate}"/><g transform="translate(${x} ${y}) scale(${s})">${symbolPaths({ body, accent })}</g></svg>`;
}
const ICON = { palette: "coffee", motif: "pills" };
const ALT_ORANGE = { palette: "orange", motif: "diamonds", plate: COLORS.ink };
const ALT_PEACH = { palette: "peach", motif: "pills", plate: COLORS.paper, body: COLORS.ink };

// Pure-art banner (thumbnail format: no text, no logo).
function artBannerHtml(w, h, motif, seed) {
  return page(artSvg({ width: w, height: h, palette: "coffee", motif, seed }), "svg { display: block; }");
}

// Square icon: paper penguin on coffee. `size` = symbol height as a share of the canvas.
function iconSvg(px, { share = 0.6, bg = COLORS.ink, body = COLORS.paper, accent = COLORS.orange } = {}) {
  const h = px * share;
  const s = h / 53;                       // symbol artwork spans y 8..61 (53 units), x 4..40
  const x = px / 2 - 22 * s;
  const y = px / 2 - 34.5 * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}"><rect width="${px}" height="${px}" fill="${bg}"/><g transform="translate(${x} ${y}) scale(${s})">${symbolPaths({ body, accent })}</g></svg>`;
}

const page = (body, extra = "") => `<!doctype html><html><head><meta charset="utf-8"><style>${css}${extra}</style></head><body>${body}</body></html>`;

// Banner: coffee ground, abstract art on the right fading under the text, logo + line of copy.
function bannerHtml({ w, h, motif, seed, logoH, headline, sub, pad, textBox, align = "left" }) {
  const art = artSvg({ width: w, height: h, palette: "coffee", motif, seed });
  const logo = logoSvg({ theme: "dark", title: false }).replace(/width="[\d.]+" height="64"/, `height="${logoH}" width="${(LOGO_WIDTH / 64) * logoH}"`);
  return page(
    `<div class="wrap">${art}<div class="fade"></div><div class="copy">${logo}<h1>${headline}</h1>${sub ? `<p>${sub}</p>` : ""}</div></div>`,
    `.wrap { position: relative; width: ${w}px; height: ${h}px; background: ${COLORS.ink}; }
     .wrap > svg { position: absolute; inset: 0; }
     .fade { position: absolute; inset: 0; background: ${align === "center"
       ? `radial-gradient(ellipse 48% 42% at 50% 50%, ${COLORS.ink} 55%, rgba(32,11,0,0.85) 70%, rgba(32,11,0,0) 100%)`
       : `linear-gradient(90deg, ${COLORS.ink} 0%, ${COLORS.ink} 34%, rgba(32,11,0,0.88) 48%, rgba(32,11,0,0) 70%)`}; }
     .copy { position: absolute; ${textBox}; display: flex; flex-direction: column; justify-content: center; ${align === "center" ? "align-items: center; text-align: center;" : ""} gap: ${pad * 0.45}px; }
     h1 { font-family: Newsreader, serif; font-weight: 600; color: ${COLORS.paper}; letter-spacing: -0.015em; line-height: 1.08; font-variation-settings: "opsz" 72; }
     h1 em { font-style: normal; color: ${COLORS.orange}; }
     p { font-family: "Geist Mono", monospace; color: rgba(241,239,235,0.7); letter-spacing: 0.02em; }`,
  );
}

/* ---------- Render ---------- */
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });
async function shot(html, file, w, h, { scale = 1, type = "png", omitBackground = false } = {}) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  const tmp = path.join(kit, ".render.html");
  fs.writeFileSync(tmp, html);
  await p.goto(pathToFileURL(tmp).href);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: file, type, quality: type === "jpeg" ? 92 : undefined, omitBackground });
  fs.rmSync(tmp);
  await p.close();
  console.log("wrote", path.relative(root, file), `${w * scale}x${h * scale}`);
}
const svgPage = (svg, bg = "transparent") => page(svg, `body { background: ${bg}; } svg { display: block; }`);

// App icons: art + plate. Favicons: plate only (art is noise at 16-48px).
for (const [file, px, opts] of [
  ["apple-touch-icon.png", 180, { ...ICON }],
  ["icon-192.png", 192, { ...ICON }],
  ["icon-512.png", 512, { ...ICON }],
  ["icon-1024.png", 1024, { ...ICON }],
  ["icon-maskable-512.png", 512, { ...ICON, plateShare: 0.5, share: 0.34 }],
  ["icon-maskable-1024.png", 1024, { ...ICON, plateShare: 0.5, share: 0.34 }],
  ["favicon-48.png", 48, { art: false, plateShare: 1, share: 0.74 }],
  ["favicon-32.png", 32, { art: false, plateShare: 1, share: 0.76 }],
  ["favicon-16.png", 16, { art: false, plateShare: 1, share: 0.8 }],
]) await shot(svgPage(artIconSvg(px, opts)), path.join(pub, file), px, px);

// Profile pictures (2048px). Platforms crop to a circle; the plate stays inside it.
await shot(svgPage(artIconSvg(1024, { ...ICON })), path.join(kit, "profile-coffee-2048.png"), 1024, 1024, { scale: 2 });
await shot(svgPage(artIconSvg(1024, { ...ALT_ORANGE })), path.join(kit, "profile-orange-2048.png"), 1024, 1024, { scale: 2 });
await shot(svgPage(artIconSvg(1024, { ...ALT_PEACH })), path.join(kit, "profile-peach-2048.png"), 1024, 1024, { scale: 2 });

// Logo PNGs (transparent, 3840px wide) and the symbol (2048px tall).
const logoPng = (theme) => svgPage(logoSvg({ theme }).replace(/width="[\d.]+" height="64"/, `width="1920" height="${(1920 / LOGO_WIDTH) * 64}"`));
await shot(logoPng("light"), path.join(kit, "logo-light-3840.png"), 1920, Math.ceil((1920 / LOGO_WIDTH) * 64), { scale: 2, omitBackground: true });
await shot(logoPng("dark"), path.join(kit, "logo-dark-3840.png"), 1920, Math.ceil((1920 / LOGO_WIDTH) * 64), { scale: 2, omitBackground: true });
await shot(svgPage(symbolSvg().replace('width="44" height="64"', 'width="704" height="1024"')), path.join(kit, "symbol-2048.png"), 704, 1024, { scale: 2, omitBackground: true });

// X (Twitter) header: 1500x500 spec, rendered at 3000x1000. Keep the bottom-left clear for the avatar.
await shot(bannerHtml({ w: 1500, h: 500, motif: "globe", seed: "x-header", logoH: 54, pad: 40,
  headline: "Linux, explained<br><em>from noob to root.</em>", sub: "news · tested guides · distro picks · daily",
  textBox: "left: 96px; top: 70px; width: 720px; height: 300px" }).replace("h1 {", "h1 { font-size: 52px;").replace("p {", "p { font-size: 17px;"),
  path.join(kit, "x-header-with-logo-3000x1000.png"), 1500, 500, { scale: 2 });

// YouTube banner: 2560x1440 is YouTube's size; text sits in the 1546x423 safe area. Also a 3840x2160 master.
const yt = bannerHtml({ w: 2560, h: 1440, motif: "pills", seed: "yt-banner", logoH: 120, pad: 70, align: "center",
  headline: "Linux, explained <em>from noob to root.</em>", sub: "news · tested guides · distro picks · new videos weekly",
  textBox: "left: 507px; top: 508px; width: 1546px; height: 423px" }).replace("h1 {", "h1 { font-size: 86px; white-space: nowrap;").replace("p {", "p { font-size: 32px;");
await shot(yt, path.join(kit, "youtube-banner-with-logo-2560x1440.png"), 2560, 1440);


// Default social image with the logo (kept as an extra; the site uses the pure-art one below).
await shot(bannerHtml({ w: 1200, h: 630, motif: "dots", seed: "og-default", logoH: 44, pad: 34,
  headline: "Linux news, tested guides and distro picks <em>for every level.</em>", sub: "fossnoobs.com",
  textBox: "left: 72px; top: 0; width: 640px; height: 630px" }).replace("h1 {", "h1 { font-size: 50px;").replace("p {", "p { font-size: 18px;"),
  path.join(kit, "og-with-logo-2400x1260.jpg"), 1200, 630, { scale: 2, type: "jpeg" });

// Thumbnail-format headers and default social image: pure abstract art, no text.
await shot(artBannerHtml(1500, 500, "pills", "x-header"), path.join(kit, "x-header-3000x1000.png"), 1500, 500, { scale: 2 });
await shot(artBannerHtml(2560, 1440, "globe", "yt-banner"), path.join(kit, "youtube-banner-2560x1440.png"), 2560, 1440);
await shot(artBannerHtml(2560, 1440, "globe", "yt-banner"), path.join(kit, "youtube-banner-3840x2160.png"), 2560, 1440, { scale: 1.5 });
await shot(artBannerHtml(1200, 630, "dots", "og-default"), path.join(pub, "og-default.jpg"), 1200, 630, { scale: 2, type: "jpeg" });
await shot(artBannerHtml(1920, 1080, "dots", "og-default"), path.join(kit, "og-default-3840x2160.jpg"), 1920, 1080, { scale: 2, type: "jpeg" });

await browser.close();
