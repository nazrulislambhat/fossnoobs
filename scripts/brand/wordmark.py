#!/usr/bin/env python3
"""Outline the FossNoobs wordmark ("fossnoobs" in Geist Mono SemiBold) as SVG path data.

Writes scripts/brand/wordmark.json: {"d": <path>, "width": <advance>, "xHeight": .., "ascender": ..}
in font units scaled so the font size is 1000 units. Used by scripts/brand/render-brand.mjs.
"""
import json, pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

root = pathlib.Path(__file__).resolve().parents[2]
src = root / "node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2"
font = TTFont(str(src))
font = instantiateVariableFont(font, {"wght": 600})
gs = font.getGlyphSet()
cmap = font.getBestCmap()
upm = font["head"].unitsPerEm
scale = 1000 / upm
text = "fossnoobs"
TRACK = -0.035  # tighten the monospace slightly (fraction of the em)
pen = SVGPathPen(gs)
x = 0
for ch in text:
    name = cmap[ord(ch)]
    # flip y (font y-up -> svg y-down), baseline at y=0
    tp = TransformPen(pen, (scale, 0, 0, -scale, x * scale, 0))
    gs[name].draw(tp)
    x += gs[name].width + TRACK * upm
os2 = font["OS/2"]
out = {"d": pen.getCommands(), "width": (x - TRACK * upm) * scale, "xHeight": os2.sxHeight * scale, "ascender": os2.sCapHeight * scale, "advance": gs[cmap[ord('o')]].width * scale}
(root / "scripts/brand/wordmark.json").write_text(json.dumps(out))
print({k: (round(v, 1) if isinstance(v, float) else len(v)) for k, v in out.items()})
