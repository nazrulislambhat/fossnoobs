#!/usr/bin/env node
// Renders a vertical Short (YouTube Shorts, Instagram Reels) for a post, with original music.
//
//   node scripts/render-short.mjs <post-slug>
//
// Uses the same spec as the Instagram carousel (scripts/carousels/<slug>.json) and the post's
// art pick (scripts/editorial/<slug>.json). Writes:
//   media/<slug>/short-NN.png        2160x3840 slide frames (masters)
//   media/<slug>/beat.wav            original music from scripts/music/beat.py (no samples, ours to use)
//   public/images/<slug>/short.mp4   1080x1920, 30 fps, H.264 + AAC, public URL for Buffer
//
// Music: every Short gets a different track. The style (house, lofi, synthwave, trap, dnb, garage,
// futurebass, tropical) is picked so it differs from the last 3 Shorts, and the seed (the slug) sets
// the tempo, key, chords and patterns. The pick is saved into the carousel JSON as "music", so a
// re-render keeps the same track. Set "music": {"style": "..."} by hand to choose one.
// Timing: each slide lasts a whole number of bars, so every slide change lands on a downbeat; the
// cover plays over the intro and the first step hits on the drop. Each slide zooms in slowly and
// pulses with the kick. Text stays inside the Shorts safe area (clear of the title and buttons).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { artSvg } from "./thumbnail-art.mjs";

const slug = process.argv[2];
if (!slug) {
  console.error("usage: node scripts/render-short.mjs <post-slug>");
  process.exit(2);
}
const root = process.cwd();
const spec = JSON.parse(fs.readFileSync(path.join(root, "scripts/carousels", `${slug}.json`), "utf8"));
const editorialFile = path.join(root, "scripts/editorial", `${slug}.json`);
const art = fs.existsSync(editorialFile) ? JSON.parse(fs.readFileSync(editorialFile, "utf8")).cover?.art : null;
const { palette = "peach", motif = "dots", seed = slug } = art ?? {};

const font = (pkg, file) => pathToFileURL(path.join(root, "node_modules/@fontsource-variable", pkg, "files", file)).href;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rich = (s) => esc(s).replace(/&lt;em&gt;/g, "<em>").replace(/&lt;\/em&gt;/g, "</em>");
const logo = (theme, h) =>
  fs.readFileSync(path.join(root, "public", theme === "dark" ? "logo-dark.svg" : "logo-light.svg"), "utf8").replace("<svg", `<svg style="height:${h}px;width:auto;display:block"`);

const C = { ink: "#200b00", paper: "#f1efeb", orange: "#fe6200", peach: "#ffd5ba", muted: "#5a554f" };
const W = 1080, H = 1920;
// Shorts safe area: keep text between y 180 and 1480 and left of x 920.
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
.art svg { display: block; }
`;
const page = (body, bg) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body style="background:${bg}">${body}</body></html>`;

const progress = (i) => `
  <div style="position:absolute;left:80px;right:160px;top:1440px;height:10px;border-radius:10px;background:rgba(32,11,0,.12)">
    <div style="height:10px;border-radius:10px;width:${(((i + 1) / total) * 100).toFixed(1)}%;background:${C.orange}"></div>
  </div>`;

function cover() {
  return page(
    `<div class="slide" style="background:${C.ink};color:${C.paper}">
      <div class="art" style="height:640px">${artSvg({ width: W, height: 640, palette, motif, seed })}</div>
      <div style="padding:70px 190px 0 80px">
        <p class="mono" style="font-size:32px;color:${C.peach}">${esc(spec.kicker ?? "")}</p>
        <h1 class="display" style="font-size:${spec.title.length > 36 ? 104 : 120}px;margin-top:28px">${rich(spec.title)}</h1>
        <div style="margin-top:56px">${logo("dark", 56)}</div>
      </div>
    </div>`,
    C.ink,
  );
}

function content(s, i) {
  const body = (s.body ?? [])
    .map(
      (line) =>
        `<li style="display:flex;gap:28px;align-items:flex-start"><span style="flex:none;width:20px;height:20px;margin-top:28px;border-radius:4px;background:${C.orange};transform:rotate(45deg)"></span><span>${rich(line)}</span></li>`,
    )
    .join("");
  const code = s.code
    ? `<pre style="margin-top:44px;padding:36px 40px;border-radius:20px;background:${C.ink};color:${C.peach};font:500 36px/1.45 'Geist Mono',monospace;white-space:pre-wrap;word-break:break-all">${esc(s.code)}</pre>`
    : "";
  return page(
    `<div class="slide" style="background:${C.paper};color:${C.ink}">
      <div style="padding:180px 160px 0 80px">${logo("light", 52)}</div>
      <div style="position:absolute;left:80px;right:160px;top:400px">
        ${s.label ? `<p class="mono" style="font-size:36px;font-weight:600;color:${C.orange}">${esc(s.label)}</p>` : ""}
        <h2 class="display" style="font-size:${s.heading.length > 26 ? 104 : 120}px;margin-top:24px">${rich(s.heading)}</h2>
        <ul style="list-style:none;margin-top:56px;display:grid;gap:34px;font-size:50px;line-height:1.36;color:#2b211b">${body}</ul>
        ${code}
      </div>
      ${progress(i + 1)}
    </div>`,
    C.paper,
  );
}

function end() {
  return page(
    `<div class="slide" style="background:${C.peach};color:${C.ink}">
      <div style="padding:180px 160px 0 80px">${logo("light", 60)}</div>
      <div style="position:absolute;left:80px;right:160px;top:480px">
        <h2 class="display" style="font-size:112px">Full guide at<br><em>fossnoobs.com</em></h2>
        ${spec.cta ? `<p style="margin-top:48px;font-size:50px;line-height:1.35">${rich(spec.cta)}</p>` : ""}
        <p style="margin-top:64px;font-size:46px;font-weight:600">→ Subscribe for one Linux story a day</p>
      </div>
      ${progress(total - 1)}
    </div>`,
    C.peach,
  );
}

const media = path.join(root, "media", slug);
const outWeb = path.join(root, "public/images", slug);
fs.mkdirSync(media, { recursive: true });
fs.mkdirSync(outWeb, { recursive: true });

// 1. Slide frames at 2x (zooming a 2x image keeps text sharp and stops pixel jitter).
const slides = [cover(), ...spec.slides.map(content), end()];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });
const tmp = path.join(media, ".render.html");
const frames = [];
for (const [i, html] of slides.entries()) {
  const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  fs.writeFileSync(tmp, html);
  await pg.goto(pathToFileURL(tmp).href);
  await pg.evaluate(() => document.fonts.ready);
  const over = await pg.evaluate(() => [...document.querySelectorAll("ul, h1, h2, pre")].some((el) => el.getBoundingClientRect().bottom > 1420));
  if (over) console.warn(`warning: short slide ${i + 1} runs into the bottom safe area; shorten its text`);
  const file = path.join(media, `short-${String(i + 1).padStart(2, "0")}.png`);
  await pg.screenshot({ path: file, type: "png" });
  await pg.close();
  frames.push(file);
}
fs.rmSync(tmp);
await browser.close();

// 2. Music: a style none of the last 3 Shorts used, saved into the carousel JSON.
const STYLES = ["house", "lofi", "synthwave", "trap", "dnb", "garage", "futurebass", "tropical"];
if (!spec.music?.style) {
  const dir = path.join(root, "scripts/carousels");
  const recent = fs.readdirSync(dir)
    .filter((f) => f.endsWith(".json") && f !== `${slug}.json`)
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")).music)
    .filter((m) => m?.style)
    .sort((x, y) => ((x.pickedAt ?? "") < (y.pickedAt ?? "") ? 1 : -1))
    .slice(0, 3)
    .map((m) => m.style);
  const pool = STYLES.filter((s) => !recent.includes(s));
  spec.music = { style: pool[Math.floor(Math.random() * pool.length)], pickedAt: new Date().toISOString() };
  fs.writeFileSync(path.join(root, "scripts/carousels", `${slug}.json`), JSON.stringify(spec, null, 2) + "\n");
}
const wav = path.join(media, "beat.wav");
const info = JSON.parse(
  execFileSync("python3", [path.join(root, "scripts/music/beat.py"), "--seed", slug, "--style", spec.music.style, "--slides", String(slides.length), "--out", wav]).toString(),
);
const FPS = 30;
const slideSec = info.bar * info.slide_bars;
const pulseSec = (info.bar / 4) * info.pulse_beats;

// 3. One clip per slide, cut on exact frame boundaries so drift never builds up.
const clips = [];
for (const [i, f] of frames.entries()) {
  const start = Math.round(i * slideSec * FPS), stop = Math.round((i + 1) * slideSec * FPS);
  const n = stop - start;
  const clip = path.join(media, `.clip-${i}.mp4`);
  // Slow push-in (3% over the slide) plus a short punch on every kick (from the drop onwards).
  const pulse = i === 0 || !pulseSec ? "0" : `0.014*exp(-mod(on/${FPS},${pulseSec.toFixed(5)})/0.09)`;
  const z = `1.0+0.03*on/${n}+${pulse}`;
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-loop", "1", "-i", f,
    "-vf", `zoompan=z='${z}':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${W}x${H}:fps=${FPS},format=yuv420p`,
    "-frames:v", String(n), "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", clip,
  ]);
  clips.push(clip);
}
const list = path.join(media, ".clips.txt");
fs.writeFileSync(list, clips.map((c) => `file '${c}'`).join("\n"));
const out = path.join(outWeb, "short.mp4");
const seconds = (Math.round(slides.length * slideSec * FPS) / FPS).toFixed(3);
execFileSync("ffmpeg", [
  "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-i", wav,
  "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "192k", "-t", seconds, "-movflags", "+faststart", out,
]);
for (const c of clips) fs.rmSync(c);
fs.rmSync(list);
const mb = (fs.statSync(out).size / 1e6).toFixed(1);
console.log(`wrote ${path.relative(root, out)} (${seconds}s, ${mb} MB, ${info.style} at ${info.bpm} BPM, ${slides.length} slides)`);
