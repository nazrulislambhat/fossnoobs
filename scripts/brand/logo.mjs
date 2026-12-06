// FossNoobs logo: the penguin-head mark + "foss" (ink) "noobs" (orange) wordmark in Inter ExtraBold.
// Pure SVG strings built from code; colours are parameters.
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname);
const W = JSON.parse(fs.readFileSync(path.join(here, "wordmark.json"), "utf8"));

export const COLORS = { ink: "#200B00", paper: "#F1EFEB", orange: "#FE6200" };

/*
 * Mark, in a 60x48 box: a round head (r 24), a beak pointing right, one eye.
 * head = head colour, beak = beak colour, eye = eye colour (usually the background).
 */
export const MARK = { w: 60, h: 48 };
export function markPaths({ head = COLORS.ink, beak = COLORS.orange, eye = COLORS.paper } = {}) {
  return `<circle cx="24" cy="24" r="24" fill="${head}"/>` +
    `<path d="M43 16.5 L60 24 L43 31.5 Z" fill="${beak}"/>` +
    `<circle cx="31" cy="16.5" r="3.8" fill="${eye}"/>`;
}
export function markSvg(opts = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MARK.w} ${MARK.h}" width="${MARK.w}" height="${MARK.h}" role="img" aria-label="FossNoobs"><title>FossNoobs</title>${markPaths(opts)}</svg>`;
}

/* Lockup geometry: mark 48 high, wordmark ascender 30 high, baseline at 37. */
const ASC = 30;
const k = ASC / W.ascender;
const BASE = 37;
const TEXT_X = MARK.w + 12;
export const LOGO = { w: Math.ceil(TEXT_X + W.width * k + 1), h: 48 };

export function wordmarkPaths({ foss = COLORS.ink, noobs = COLORS.orange } = {}) {
  const t = `translate(${TEXT_X} ${BASE}) scale(${k.toFixed(6)})`;
  return `<path transform="${t}" d="${W.foss.d}" fill="${foss}"/><path transform="${t}" d="${W.noobs.d}" fill="${noobs}"/>`;
}

/** Full lockup. theme "light" = for light backgrounds, "dark" = for dark backgrounds. */
export function logoSvg({ theme = "light", title = true } = {}) {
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
