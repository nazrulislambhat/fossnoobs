#!/usr/bin/env python3
"""Outline the FossNoobs wordmark as SVG paths: "foss" + "noobs" in Inter ExtraBold (800),
tracked -0.04em, baseline at y=0, font size 1000 units.

Writes scripts/brand/wordmark.json: {"foss": {"d", "width"}, "noobs": {"d", "x", "width"},
"width", "ascender", "xHeight"}. Used by scripts/brand/logo.mjs.
"""
import json, pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

root = pathlib.Path(__file__).resolve().parents[2]
src = root / "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"
font = instantiateVariableFont(TTFont(str(src)), {"wght": 800})
gs = font.getGlyphSet()
cmap = font.getBestCmap()
upm = font["head"].unitsPerEm
scale = 1000 / upm
TRACK = -0.04 * upm  # tight, like the site's headings


def outline(text, x0):
    pen = SVGPathPen(gs)
    x = x0
    for i, ch in enumerate(text):
        name = cmap[ord(ch)]
        gs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x * scale, 0)))
        x += gs[name].width + TRACK
    return pen.getCommands(), x


foss_d, x = outline("foss", 0)
noobs_start = x
noobs_d, x = outline("noobs", noobs_start)
end = x - TRACK

bp = BoundsPen(gs)
gs[cmap[ord("b")]].draw(bp)
asc = bp.bounds[3] * scale
os2 = font["OS/2"]
out = {
    "foss": {"d": foss_d},
    "noobs": {"d": noobs_d, "x": noobs_start * scale},
    "width": end * scale,
    "ascender": asc,
    "xHeight": os2.sxHeight * scale,
}
(root / "scripts/brand/wordmark.json").write_text(json.dumps(out))
print({"width": round(out["width"]), "ascender": round(asc), "xHeight": round(out["xHeight"])})
