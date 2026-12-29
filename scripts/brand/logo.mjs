// FossNoobs logo (Bold, Dec 2026): a square head mark + "FOSS" (ink) "NOOBS" (orange) in Inter Tight ExtraBold.
// Pure SVG strings built from code; colours are parameters.
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname);
const W = JSON.parse(fs.readFileSync(path.join(here, "wordmark.json"), "utf8"));

export const COLORS = { ink: "#0A0A0A", paper: "#FFFFFF", orange: "#FE6200", lime: "#D2D55A" };

/*
 * Mark, in a 60x48 box: a square head (48x48, Bold has no round corners), a beak pointing right, a square eye.
 * head = head colour, beak = beak colour, eye = eye colour (usually the background).
 */
export const MARK = { w: 60, h: 48 };
export function markPaths({ head = COLORS.ink, beak = COLORS.orange, eye = COLORS.paper } = {}) {
  return `<rect x="0" y="0" width="48" height="48" fill="${head}"/>` +
    `<path d="M48 14 L60 24 L48 34 Z" fill="${beak}"/>` +
    `<rect x="29" y="11" width="8" height="8" fill="${eye}"/>`;
}
export function markSvg(opts = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MARK.w} ${MARK.h}" width="${MARK.w}" height="${MARK.h}" role="img" aria-label="FossNoobs"><title>FossNoobs</title>${markPaths(opts)}</svg>`;
}

/* Lockup geometry: mark 48 high, capitals 32 high and centred on it (baseline at 40). */
const ASC = 32;
const k = ASC / W.ascender;
const BASE = 40;
const TEXT_X = MARK.w + 10;
export const LOGO = { w: Math.ceil(TEXT_X + W.width * k + 1), h: 48 };

export function wordmarkPaths({ foss = COLORS.ink, noobs = COLORS.orange } = {}) {
  const t = `translate(${TEXT_X} ${BASE}) scale(${k.toFixed(6)})`;
  return `<path transform="${t}" d="${W.foss.d}" fill="${foss}"/><path transform="${t}" d="${W.noobs.d}" fill="${noobs}"/>`;
}

/** Full lockup. theme "light" = for light backgrounds, "dark" = for dark backgrounds,
 *  "orange" = for orange backgrounds (beak and NOOBS turn white, or they would disappear). */
export function logoSvg({ theme = "light", title = true } = {}) {
  if (theme === "orange")
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO.w} ${LOGO.h}" width="${LOGO.w}" height="${LOGO.h}" role="img" aria-label="FossNoobs">${title ? "<title>FossNoobs</title>" : ""}${markPaths({ head: COLORS.ink, beak: COLORS.paper, eye: COLORS.orange })}${wordmarkPaths({ foss: COLORS.ink, noobs: COLORS.paper })}</svg>`;
  const ink = theme === "dark" ? COLORS.paper : COLORS.ink;
  const bg = theme === "dark" ? COLORS.ink : COLORS.paper;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO.w} ${LOGO.h}" width="${LOGO.w}" height="${LOGO.h}" role="img" aria-label="FossNoobs">${title ? "<title>FossNoobs</title>" : ""}${markPaths({ head: ink, eye: bg })}${wordmarkPaths({ foss: ink })}</svg>`;
}

/** Wordmark only (no mark). */
export function wordmarkSvg({ theme = "light" } = {}) {
  const ink = theme === "dark" ? COLORS.paper : COLORS.ink;
  const w = Math.ceil(W.width * k + 1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${TEXT_X} 0 ${w} ${LOGO.h}" width="${w}" height="${LOGO.h}" role="img" aria-label="FossNoobs"><title>FossNoobs</title>${wordmarkPaths({ foss: ink })}</svg>`;
}
