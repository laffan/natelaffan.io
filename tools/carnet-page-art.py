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
tool("tool-ruler", "ruler")

# One swatch for most tools: where each crop comes from is in its name here.
swatch("ink-water-blend.jpg", (0, 17, 960, 421), "ink")          # water brush through wet ink
swatch("soluble-pencil.png", (0, 0, 960, 520), "pencil")         # ordinary and water-soluble
swatch("oil.jpg", (0, 29, 700, 477), "oil")                      # blue through yellow
swatch("sponge.jpg", (767, 465, 1386, 724), "marker")            # marker under a wash
swatch("sponge.jpg", (0, 23, 620, 441), "sponge")                # dabbed, then pressed four times

# The scissors demo's piece: the wet blue-through-yellow twist from oil.jpg,
# its paper keyed out so the copies can overlap.
def piece(src, box, out, paper=(249, 249, 247), lo=16, hi=70):
    im = Image.open(os.path.join(harness, src)).convert("RGB").crop(box)
    w, h = im.size
    px = im.load()
    res = Image.new("RGBA", (w, h))
    rp = res.load()
    for y in range(h):
        for x in range(w):
            c = px[x, y]
            d = max(abs(c[i] - paper[i]) for i in range(3))
            a = min(max((d - lo) / (hi - lo), 0.0), 1.0)
            if a <= 0:
                rp[x, y] = (0, 0, 0, 0)
                continue
            col = tuple(int(min(max((c[i] - (1 - a) * paper[i]) / a, 0), 255)) for i in range(3))
            rp[x, y] = col + (int(a * 255),)
    res.save(os.path.join(out_sw, out + ".png"), optimize=True)


piece("oil.jpg", (440, 140, 680, 310), "piece")
print("done")
