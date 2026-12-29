// Abstract thumbnail art for FossNoobs (after the Webflow engineering blog's headers):
// one flat background colour, one bold geometric motif, thin connector lines with small
// node circles. No text, no logo. Pure SVG, deterministic from a seed.
//
//   import { artSvg, PALETTES, MOTIFS, SECTION_MOTIFS } from "./thumbnail-art.mjs";
//   artSvg({ width: 1920, height: 1080, palette: "coffee", motif: "globe", seed: "my-slug" })

// Colours come from the FossNoobs palette and thumbnail themes. No blue, on purpose.
// main: the motif; accent: highlights and node centres; line: thin connectors.
export const PALETTES = {
  coffee:  { bg: "#200b00", main: "#fe6200", accent: "#ffd5ba", line: "#ffd5ba" },
  orange:  { bg: "#fe6200", main: "#200b00", accent: "#ffffff", line: "#200b00" },
  peach:   { bg: "#ffd5ba", main: "#200b00", accent: "#fe6200", line: "#200b00" },
  paper:   { bg: "#f1efeb", main: "#200b00", accent: "#fe6200", line: "#200b00" },
  forest:  { bg: "#17392a", main: "#f1efeb", accent: "#fe6200", line: "#f1efeb" },
  mustard: { bg: "#f4c542", main: "#200b00", accent: "#ffffff", line: "#200b00" },
  plum:    { bg: "#3a1730", main: "#ff9a6b", accent: "#fbf3ee", line: "#fbf3ee" },
  sage:    { bg: "#dfe5d3", main: "#1b2a1f", accent: "#fe6200", line: "#1b2a1f" },
  // Bold (blog redesign, Dec 2026): white, black, orange and lime only.
  "bold-orange": { bg: "#fe6200", main: "#0a0a0a", accent: "#ffffff", line: "#0a0a0a" },
  "bold-black":  { bg: "#0a0a0a", main: "#fe6200", accent: "#d2d55a", line: "#ffffff" },
  "bold-lime":   { bg: "#d2d55a", main: "#0a0a0a", accent: "#fe6200", line: "#0a0a0a" },
  "bold-white":  { bg: "#ffffff", main: "#0a0a0a", accent: "#fe6200", line: "#0a0a0a" },
};

export const BOLD_PALETTES = ["bold-orange", "bold-black", "bold-lime", "bold-white"];

export const MOTIFS = ["pills", "globe", "cubes", "dots", "pixels", "bars", "rings", "diamonds"];

// Motifs that suit each section (picked at random from the set).
export const SECTION_MOTIFS = {
  news: ["globe", "rings", "dots", "pills"],
  guides: ["bars", "pills", "diamonds", "rings"],
  distros: ["cubes", "diamonds", "pixels", "globe"],
  apps: ["pills", "cubes", "diamonds", "bars"],
  "deep-dives": ["dots", "pixels", "rings", "globe"],
  "start-here": ["pills", "rings", "bars", "dots"],
};

export function rng(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;

export function artSvg({ width: w, height: h, palette = "coffee", motif = "pills", seed = "fossnoobs" }) {
  const P = PALETTES[palette] ?? PALETTES.coffee;
  const R = rng(`${seed}:${motif}`);
  const s = Math.min(w, h) / 1080; // stroke and size scale
  const between = (a, b) => a + R() * (b - a);
  const pick = (arr) => arr[Math.floor(R() * arr.length)];
  const portrait = h > w;

  // Node: ring in the line colour on the background, with an accent centre.
  const node = (x, y, r = 26 * s, fill = P.bg) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${P.line}" stroke-width="${f(4 * s)}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.36)}" fill="${P.accent}"/>`;
  const line = (pts, width = 2.5) =>
    `<polyline points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(" ")}" fill="none" stroke="${P.line}" stroke-width="${f(width * s)}" stroke-opacity="0.85" stroke-linejoin="round"/>`;

  let body = "";

  switch (motif) {
    case "pills": {
      // Thick rounded bars on a diagonal, with a circuit line running through them.
      const angle = -32;
      const T = 150 * s;
      const gap = 250 * s;
      const n = Math.ceil(Math.hypot(w, h) / gap) + 2;
      const cx = w / 2, cy = h / 2;
      let g = "";
      const nodes = [];
      for (let i = 0; i < n; i++) {
        const y = cy + (i - n / 2) * gap;
        const segs = R() < 0.5 ? 1 : 2;
        let x = cx - Math.hypot(w, h) / 2 + between(-200, 600) * s;
        for (let k = 0; k < segs; k++) {
          const len = between(0.35, 0.8) * Math.hypot(w, h) / segs;
          const colour = R() < 0.16 ? P.accent : P.main;
          g += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + len)}" y2="${f(y)}" stroke="${colour}" stroke-width="${f(T)}" stroke-linecap="round"/>`;
          if (R() < 0.7) nodes.push([x + len * between(0.2, 0.8), y + (R() < 0.5 ? -1 : 1) * (T / 2 + 70 * s)]);
          x += len + between(180, 420) * s;
        }
      }
      // Circuit: steps between the bars.
      const pts = [];
      let x = cx - 700 * s, y = cy - gap * 1.5 - T / 2 - 60 * s;
      for (let i = 0; i < 6; i++) {
        pts.push([x, y]);
        if (i % 2 === 0) x += between(260, 480) * s; else y += gap;
      }
      g += line(pts);
      for (const p of pts.filter((_, i) => i % 2 === 1)) g += node(p[0], p[1]);
      for (const [nx, ny] of nodes.slice(0, 4)) g += node(nx, ny, 14 * s);
      body = `<g transform="rotate(${angle} ${cx} ${cy})">${g}</g>`;
      break;
    }

    case "globe": {
      // Wireframe sphere with meridians and parallels; nodes on the crossings.
      const Rg = (portrait ? 0.62 : 0.58) * Math.min(w, h) * (portrait ? 1 : 1.15);
      const cx = portrait ? w * 0.58 : w * 0.64, cy = portrait ? h * 0.56 : h * 0.55;
      const sw = 3.2 * s;
      let g = `<circle cx="${cx}" cy="${cy}" r="${f(Rg)}" fill="none" stroke="${P.main}" stroke-width="${f(sw * 1.6)}"/>`;
      const meridians = [15, 35, 55, 75];
      for (const m of meridians) g += `<ellipse cx="${cx}" cy="${cy}" rx="${f(Rg * Math.sin((m * Math.PI) / 180))}" ry="${f(Rg)}" fill="none" stroke="${P.main}" stroke-width="${f(sw)}"/>`;
      g += `<line x1="${cx}" y1="${f(cy - Rg)}" x2="${cx}" y2="${f(cy + Rg)}" stroke="${P.main}" stroke-width="${f(sw)}"/>`;
      const lats = [-60, -35, -12, 12, 35, 60];
      for (const l of lats) {
        const rad = (l * Math.PI) / 180;
        const yy = cy - Rg * Math.sin(rad), rx = Rg * Math.cos(rad);
        g += `<ellipse cx="${cx}" cy="${f(yy)}" rx="${f(rx)}" ry="${f(rx * 0.16)}" fill="none" stroke="${P.main}" stroke-width="${f(sw)}"/>`;
      }
      // Big accent arc around the globe.
      g += `<circle cx="${cx}" cy="${cy}" r="${f(Rg * 1.18)}" fill="none" stroke="${P.accent}" stroke-width="${f(14 * s)}" stroke-dasharray="${f(Rg * 1.2)} ${f(Rg * 6)}" stroke-linecap="round" transform="rotate(${f(between(150, 230))} ${cx} ${cy})"/>`;
      const used = [];
      for (let i = 0; i < 6; i++) {
        const m = (pick([0, ...meridians]) * Math.PI) / 180 * (R() < 0.5 ? -1 : 1);
        const l = (pick(lats) * Math.PI) / 180;
        const nx = cx + Rg * Math.sin(m) * Math.cos(l), ny = cy - Rg * Math.sin(l);
        if (used.some(([ux, uy]) => Math.hypot(ux - nx, uy - ny) < 120 * s)) continue;
        used.push([nx, ny]);
        g += node(nx, ny, 26 * s, i === 0 ? P.accent : P.bg);
      }
      // Connector from the edge to the first node.
      if (used[0]) g = line([[0, used[0][1] + 140 * s], [used[0][0] - 220 * s, used[0][1] + 140 * s], [used[0][0], used[0][1]]]) + g;
      body = `<g transform="rotate(-16 ${cx} ${cy})">${g}</g>`;
      break;
    }

    case "cubes": {
      // Isometric cubes: one large wireframe cube with nodes, solid cubes around it.
      const iso = (x, y, a) => {
        const c = Math.cos(Math.PI / 6) * a, hh = a / 2;
        return {
          top: `${f(x)},${f(y - a)} ${f(x + c)},${f(y - a + hh)} ${f(x)},${f(y)} ${f(x - c)},${f(y - a + hh)}`,
          left: `${f(x - c)},${f(y - a + hh)} ${f(x)},${f(y)} ${f(x)},${f(y + a)} ${f(x - c)},${f(y + hh)}`,
          right: `${f(x + c)},${f(y - a + hh)} ${f(x)},${f(y)} ${f(x)},${f(y + a)} ${f(x + c)},${f(y + hh)}`,
          verts: [[x, y - a], [x + c, y - a + hh], [x + c, y + hh], [x, y + a], [x - c, y + hh], [x - c, y - a + hh], [x, y]],
        };
      };
      const solid = (x, y, a) => {
        const q = iso(x, y, a);
        return `<polygon points="${q.top}" fill="${P.main}" fill-opacity="0.55"/><polygon points="${q.left}" fill="${P.main}"/><polygon points="${q.right}" fill="${P.main}" fill-opacity="0.8"/>`;
      };
      const a = 110 * s;
      const c = Math.cos(Math.PI / 6) * a;
      let g = "";
      // Lattice of solid cubes, thinned out at random.
      for (let row = -2; row < h / (a * 1.5) + 2; row++) {
        for (let col = -2; col < w / (c * 2) + 2; col++) {
          const x = col * c * 2 + (row % 2 ? c : 0), y = row * a * 1.5;
          if (R() < 0.38) g += solid(x, y, a);
        }
      }
      // Big wireframe cube.
      const bx = portrait ? w * 0.5 : w * 0.6, by = h * 0.52, A = (portrait ? 330 : 300) * s;
      const B = iso(bx, by, A);
      g += `<polygon points="${B.top}" fill="${P.bg}"/><polygon points="${B.left}" fill="${P.bg}"/><polygon points="${B.right}" fill="${P.bg}"/>`;
      for (const pts of [B.top, B.left, B.right]) g += `<polygon points="${pts}" fill="none" stroke="${P.line}" stroke-width="${f(4 * s)}" stroke-linejoin="round"/>`;
      g += solid(bx, by + A * 0.15, A * 0.42).replaceAll(P.main, P.accent);
      for (const [vx, vy] of B.verts.slice(0, 6)) g += node(vx, vy, 18 * s);
      g = line([[B.verts[1][0], B.verts[1][1]], [B.verts[1][0] + 260 * s, B.verts[1][1]], [B.verts[1][0] + 260 * s, B.verts[1][1] - 240 * s]]) + g + node(B.verts[1][0] + 260 * s, B.verts[1][1] - 240 * s, 22 * s, P.accent);
      body = g;
      break;
    }

    case "dots": {
      // Dot matrix with sizes from a smooth field; a few accent dots.
      const gstep = 54 * s;
      const ph1 = between(0, 6), ph2 = between(0, 6);
      let g = "";
      for (let y = gstep / 2; y < h + gstep; y += gstep) {
        for (let x = gstep / 2; x < w + gstep; x += gstep) {
          const v = 0.5 + 0.5 * Math.sin(x / (260 * s) + ph1) * Math.cos(y / (210 * s) + ph2);
          const q = Math.round(v * 5) / 5; // quantised sizes
          if (q < 0.15 || R() < 0.12) {
            g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2.4 * s)}" fill="${P.main}" fill-opacity="0.45"/>`;
            continue;
          }
          const r = q * gstep * 0.46;
          const colour = R() < 0.08 && q > 0.5 ? P.accent : P.main;
          g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${colour}"/>`;
        }
      }
      body = g;
      break;
    }

    case "pixels": {
      // Mosaic that dissolves from one side to the other.
      const cell = 60 * s;
      const fromRight = R() < 0.5;
      let g = "";
      for (let y = 0; y < h; y += cell) {
        for (let x = 0; x < w; x += cell) {
          const t = fromRight ? x / w : 1 - x / w;
          const p = Math.pow(t, 1.6) * 1.15 + 0.08 * Math.sin(y / (90 * s));
          if (R() > p) continue;
          const roll = R();
          const colour = roll < 0.12 ? P.accent : P.main;
          const op = roll < 0.12 ? 1 : pick([1, 1, 0.7, 0.45, 0.25]);
          const big = R() < 0.06 && t > 0.5;
          const size = big ? cell * 2 : cell;
          g += `<rect x="${f(x)}" y="${f(y)}" width="${f(size)}" height="${f(size)}" fill="${colour}" fill-opacity="${op}"/>`;
        }
      }
      // A thin frame and node pair over the dense side.
      const fx = fromRight ? w * 0.56 : w * 0.12, fy = h * 0.28, fw = w * 0.32, fh = h * 0.44;
      g += `<rect x="${f(fx)}" y="${f(fy)}" width="${f(fw)}" height="${f(fh)}" fill="none" stroke="${P.line}" stroke-width="${f(4 * s)}"/>`;
      g += node(fx, fy, 20 * s, P.accent) + node(fx + fw, fy + fh, 20 * s);
      body = g;
      break;
    }

    case "bars": {
      // Code-like rows of bars at a few indent levels (no window, no text).
      const rh = 46 * s, gap = 30 * s;
      const left = w * (portrait ? 0.08 : 0.06);
      const unit = 70 * s;
      let g = "";
      let indent = 0;
      for (let y = gap; y < h; y += rh + gap) {
        if (R() < 0.12) continue; // blank line
        indent = Math.max(0, Math.min(4, indent + pick([-1, 0, 0, 1])));
        let x = left + indent * unit;
        const n = 1 + Math.floor(R() * 3);
        for (let k = 0; k < n; k++) {
          const len = between(90, k === n - 1 ? 760 : 320) * s;
          const colour = R() < 0.14 ? P.accent : P.main;
          const op = R() < 0.25 ? 0.5 : 1;
          g += `<rect x="${f(x)}" y="${f(y)}" width="${f(len)}" height="${f(rh)}" fill="${colour}" fill-opacity="${op}"/>`;
          x += len + 24 * s;
        }
      }
      body = g;
      break;
    }

    case "rings": {
      // Concentric rings off one edge, thick accent arcs, nodes on the rings.
      const cx = portrait ? w * 0.82 : w * 0.78, cy = portrait ? h * 0.62 : h * 0.62;
      const step = 64 * s;
      let g = "";
      const radii = [];
      for (let r = step; r < Math.hypot(w, h); r += step) {
        radii.push(r);
        g += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${P.line}" stroke-opacity="0.55" stroke-width="${f(2.4 * s)}"/>`;
      }
      for (let i = 0; i < 4; i++) {
        const r = radii[2 + Math.floor(R() * 8)];
        const len = between(0.18, 0.45) * Math.PI * 2 * r;
        const colour = i === 0 ? P.accent : P.main;
        g += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${colour}" stroke-width="${f(48 * s)}" stroke-dasharray="${f(len)} ${f(Math.PI * 2 * r)}" stroke-linecap="round" transform="rotate(${f(between(150, 280))} ${f(cx)} ${f(cy)})"/>`;
      }
      g += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(step * 0.7)}" fill="${P.main}"/>`;
      for (let i = 0; i < 5; i++) {
        const r = radii[1 + Math.floor(R() * 10)], th = between(160, 290) * (Math.PI / 180);
        g += node(cx + r * Math.cos(th), cy + r * Math.sin(th), 18 * s, i === 0 ? P.accent : P.bg);
      }
      body = g;
      break;
    }

    case "diamonds":
    default: {
      // Lattice of rotated squares, some solid, some outlined, linked by thin lines.
      const d = 120 * s;
      const step = d * 2.2;
      let g = "";
      const centres = [];
      for (let y = -step / 2, row = 0; y < h + step; y += step / 2, row++) {
        for (let x = (row % 2 ? step / 2 : 0) - step / 2; x < w + step; x += step) {
          const roll = R();
          if (roll < 0.22) continue;
          centres.push([x, y]);
          const half = d / Math.SQRT2 * 1.1;
          const pts = `${f(x)},${f(y - half)} ${f(x + half)},${f(y)} ${f(x)},${f(y + half)} ${f(x - half)},${f(y)}`;
          if (roll < 0.75) g += `<polygon points="${pts}" fill="${roll < 0.3 ? P.accent : P.main}"/>`;
          else g += `<polygon points="${pts}" fill="none" stroke="${P.main}" stroke-width="${f(4 * s)}"/>`;
        }
      }
      // A few connector runs between diamond centres.
      for (let i = 0; i < 3; i++) {
        const a = pick(centres), b = [a[0] + step * pick([1, 2]), a[1]];
        g += line([a, [a[0], a[1] + step / 4], [b[0], a[1] + step / 4], b], 3);
        g += node(a[0], a[1] + step / 4, 16 * s) + node(b[0], a[1] + step / 4, 16 * s, P.accent);
      }
      body = g;
      break;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${P.bg}"/><g>${body}</g></svg>`;
}

/** Bold blog thumbnail (blog.jpg) for one post: ground and motif picked from the slug. */
export function boldArt(slug, section) {
  const R = rng(`bold:${slug}`);
  const motifs = SECTION_MOTIFS[section] ?? MOTIFS;
  return { palette: BOLD_PALETTES[Math.floor(R() * BOLD_PALETTES.length)], motif: motifs[Math.floor(R() * motifs.length)], seed: slug };
}
