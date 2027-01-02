#!/usr/bin/env python3
"""Builds the Carnet page's tool pictures and swatches from a clone of the
Carnet repository (github.com/laffan/carnet), so they stay the app's own.

    python3 tools/carnet-page-art.py /path/to/carnet

Writes src/carnet/tools/*.png (the sidebar's tool art, tips tinted in the
icon's paints, roughly as ToolSidebar.swift tints them) and
src/carnet/swatches/*.webp (crops of the engine's test renders in
docs/harness/, with their label bars cut off)."""
import os
import sys
from PIL import Image

carnet = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
out_tools = os.path.join(here, "..", "src", "carnet", "tools")
out_sw = os.path.join(here, "..", "src", "carnet", "swatches")
os.makedirs(out_tools, exist_ok=True)
os.makedirs(out_sw, exist_ok=True)
assets = os.path.join(carnet, "Carnet", "Assets.xcassets", "Tools")
harness = os.path.join(carnet, "docs", "harness")

PAINT = {
    "blue": (47, 85, 196),
    "magenta": (196, 42, 114),
    "yellow": (240, 185, 30),
    "violet": (106, 58, 166),
}


def luma(r, g, b):
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255


def tool(name, out, color=None):
    base = Image.open(os.path.join(assets, f"{name}.imageset", f"{name}.png")).convert("RGBA")
    if color:
        tip = Image.open(os.path.join(assets, f"{name}-tip.imageset", f"{name}-tip.png")).convert("L")
        px, mk = base.load(), tip.load()
        w, h = base.size
        tot = wt = 0.0
        for y in range(h):
            for x in range(w):
                m = mk[x, y] / 255
                if m > 0 and px[x, y][3] > 0:
                    tot += luma(*px[x, y][:3]) * m
                    wt += m
        ref = max(tot / wt, 0.05) if wt else 0.5
        for y in range(h):
            for x in range(w):
                m = mk[x, y] / 255
                if m <= 0:
                    continue
                r, g, b, a = px[x, y]
                l = luma(r, g, b)
                k = min(l / ref, 1.0)
                lift = max(0.0, (l - ref) / max(1 - ref, 1e-6))
                c = [cc / 255 * k for cc in color]
                c = [cc + (1 - cc) * lift for cc in c]
                nr, ng, nb = (int(round(255 * cc)) for cc in c)
                px[x, y] = (
                    int(r + (nr - r) * m),
                    int(g + (ng - g) * m),
                    int(b + (nb - b) * m),
                    a,
                )
    base.save(os.path.join(out_tools, out + ".png"), optimize=True)


def swatch(src, box, out, width=720):
    im = Image.open(os.path.join(harness, src)).convert("RGB").crop(box)
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(os.path.join(out_sw, out + ".webp"), quality=82, method=6)


tool("tool-ink-6", "ink", PAINT["blue"])
tool("tool-pencil-2", "pencil", PAINT["magenta"])
tool("tool-oil-4", "oil", PAINT["yellow"])
tool("tool-marker-0", "marker", PAINT["violet"])
tool("tool-sponge-2", "sponge")
tool("tool-stamp", "stamp")
tool("tool-cut", "cut")

# One swatch for most tools: where each crop comes from is in its name here.
swatch("ink-water-blend.jpg", (0, 17, 960, 421), "ink")          # water brush through wet ink
swatch("soluble-pencil.png", (0, 0, 960, 520), "pencil")         # ordinary and water-soluble
swatch("oil.jpg", (0, 29, 700, 477), "oil")                      # blue through yellow
swatch("sponge.jpg", (767, 465, 1386, 724), "marker")            # marker under a wash
swatch("sponge.jpg", (0, 23, 620, 441), "sponge")                # dabbed, then pressed four times

# The paper demo: one stroke per tool on three papers (pencil-ink-swatches.jpg).
cols = {"smooth": 111, "graph": 717, "coldpress": 1323}
rows = {"pencil": 23, "ink": 209, "ink50": 395, "ink100": 581}
for p, x in cols.items():
    for t, y in rows.items():
        swatch("pencil-ink-swatches.jpg", (x, y, x + 598, y + 178), f"paper-{p}-{t}", width=598)

# One drawing with its paper switched afterwards (paper-switch-export.jpg).
for name, box in {
    "switch-flat": (0, 23, 600, 252),
    "switch-graph": (606, 23, 1206, 252),
    "switch-coldpress": (0, 275, 600, 504),
    "switch-png": (606, 275, 1206, 504),
}.items():
    swatch("paper-switch-export.jpg", box, name, width=600)
print("done")
