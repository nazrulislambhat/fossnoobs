// FossNoobs logo lockup: penguin-F symbol + "fossnoobs" wordmark (Geist Mono SemiBold, outlined)
// + an orange terminal cursor. Pure SVG strings; colours are parameters.
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname);
const W = JSON.parse(fs.readFileSync(path.join(here, "wordmark.json"), "utf8"));

export const COLORS = { ink: "#200B00", paper: "#F1EFEB", orange: "#FE6200" };

/** The penguin-F symbol, drawn in a 44x64 box. */
export function symbolPaths({ body = COLORS.ink, accent = COLORS.orange, eye } = {}) {
  // Eye is a hole in the body by default (evenodd); pass `eye` to fill it instead.
  return `<path d="M4 60V16a8 8 0 0 1 16 0v44zM15.9 15a2.4 2.4 0 1 0 -4.8 0a2.4 2.4 0 1 0 4.8 0z" fill="${body}" fill-rule="evenodd"/>` +
    (eye ? `<circle cx="13.5" cy="15" r="2.4" fill="${eye}"/>` : "") +
    `<path d="M20 30h12a4 4 0 0 1 0 8H20z" fill="${body}"/>` +
    `<path d="M20 10l20 3.5v5L20 22z" fill="${accent}"/>` +
    `<path d="M16 57h8a2 2 0 0 1 0 4h-8a2 2 0 0 1 0-4z" fill="${accent}"/>`;
}

export function symbolSvg(opts = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 64" width="44" height="64" role="img" aria-label="FossNoobs"><title>FossNoobs</title>${symbolPaths(opts)}</svg>`;
}

/** Wordmark geometry in the 64-unit-high logo box. */
const CAP = 34;                     // ascender height in logo units
const k = CAP / W.ascender;         // font units -> logo units
const BASE = 50;                    // baseline y
const TEXT_X = 58;                  // symbol (44) + gap (14)
const textW = W.width * k;
const cursorW = W.advance * k * 0.62;
const cursorX = TEXT_X + textW + 3;
export const LOGO_WIDTH = Math.ceil(cursorX + cursorW + 2);

export function wordmarkPaths({ text = COLORS.ink, cursor = COLORS.orange, style = "block" } = {}) {
  const t = `<path transform="translate(${TEXT_X} ${BASE}) scale(${k.toFixed(6)})" d="${W.d}" fill="${text}"/>`;
  const c = style === "underscore"
    ? `<rect x="${cursorX.toFixed(2)}" y="${BASE - 4}" width="${cursorW.toFixed(2)}" height="4.5" fill="${cursor}"/>`
    : `<rect x="${cursorX.toFixed(2)}" y="${(BASE - W.xHeight * k).toFixed(2)}" width="${cursorW.toFixed(2)}" height="${(W.xHeight * k).toFixed(2)}" fill="${cursor}"/>`;
  return t + c;
}

/** Full lockup. theme "light" = dark ink for light backgrounds; "dark" = paper for dark backgrounds. */
export function logoSvg({ theme = "light", style = "block", title = true } = {}) {
  const ink = theme === "dark" ? COLORS.paper : COLORS.ink;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO_WIDTH} 64" width="${LOGO_WIDTH}" height="64" role="img" aria-label="FossNoobs">${title ? "<title>FossNoobs</title>" : ""}${symbolPaths({ body: ink })}${wordmarkPaths({ text: ink, style })}</svg>`;
}
