import math, random, sys, os
out = sys.argv[1]

def blob(cx, cy, r, n, rough, rnd, spikes=0):
    pts = []
    phase = [rnd.uniform(0, 6.28) for _ in range(4)]
    for i in range(n):
        a = 2 * math.pi * i / n
        rr = r * (1 + rough * (0.5 * math.sin(3 * a + phase[0]) + 0.3 * math.sin(5 * a + phase[1]) + 0.2 * math.sin(9 * a + phase[2])) + rnd.uniform(-rough, rough) * 0.35)
        if spikes and rnd.random() < spikes:
            rr *= rnd.uniform(1.25, 1.8)
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    # smooth closed path through points (Catmull-Rom to Bezier)
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"
    m = len(pts)
    for i in range(m):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
    return d + "Z"

def splat(seed, name):
    rnd = random.Random(seed)
    parts = [blob(100, 100, 46, 48, 0.28, rnd, spikes=0.18)]
    for _ in range(rnd.randint(14, 22)):
        a = rnd.uniform(0, 6.28); dist = rnd.uniform(58, 96); r = rnd.uniform(1.5, 7) * (1.2 - dist / 120)
        parts.append(blob(100 + dist * math.cos(a), 100 + dist * math.sin(a), max(r, 1.2), 10, 0.25, rnd))
    for _ in range(rnd.randint(3, 5)):  # streaks thrown off the blob
        a = rnd.uniform(0, 6.28); l = rnd.uniform(18, 34); w = rnd.uniform(3, 6)
        x0, y0 = 100 + 40 * math.cos(a), 100 + 40 * math.sin(a)
        x1, y1 = 100 + (40 + l) * math.cos(a), 100 + (40 + l) * math.sin(a)
        nx, ny = -math.sin(a) * w / 2, math.cos(a) * w / 2
        parts.append(f"M{x0+nx:.1f} {y0+ny:.1f}L{x1:.1f} {y1:.1f}L{x0-nx:.1f} {y0-ny:.1f}Z")
        parts.append(blob(x1, y1, w * 0.7, 10, 0.2, rnd))
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><path d="{"".join(parts)}"/></svg>\n'
    open(os.path.join(out, name), "w").write(svg)

for i, s in enumerate((7, 21, 42), 1):
    splat(s, f"splat-{i}.svg")

# A torn paper edge, 400 wide and 18 tall, tiling sideways: paper below the line.
rnd = random.Random(5)
y = 9; pts = [(0, 9)]
x = 0
while x < 400:
    x += rnd.uniform(3, 9)
    y = min(15, max(3, y + rnd.uniform(-3.2, 3.2)))
    pts.append((min(x, 400), y))
pts[-1] = (400, 9)
d = "M0 18L" + "L".join(f"{a:.1f} {b:.1f}" for a, b in pts) + "L400 18Z"
open(os.path.join(out, "torn.svg"), "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 18" preserveAspectRatio="none"><path d="{d}"/></svg>\n')

# A marker swipe for headings: a wobbly band with ragged ends.
rnd = random.Random(11)
top = []; bot = []
for i in range(41):
    x = 4 + i * 292 / 40
    top.append((x, 8 + rnd.uniform(-2, 2) + 3 * math.sin(i / 7)))
    bot.append((x + rnd.uniform(-2, 2), 30 + rnd.uniform(-2, 2) + 2 * math.sin(i / 5)))
d = "M" + "L".join(f"{a:.1f} {b:.1f}" for a, b in top) + f"L298 {rnd.uniform(14,22):.1f}" + "L" + "L".join(f"{a:.1f} {b:.1f}" for a, b in reversed(bot)) + f"L1 {rnd.uniform(16,22):.1f}Z"
open(os.path.join(out, "swipe.svg"), "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 38" preserveAspectRatio="none"><path d="{d}"/></svg>\n')
print("ok")
