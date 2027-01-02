// Carnet page: the two demos in "Cut it up, line it up".
// Each row of buttons picks a state; the SVG beside it shows it.
(() => {
  const SVG = "http://www.w3.org/2000/svg";
  const el = (name, attrs, parent) => {
    const e = document.createElementNS(SVG, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  // Wires a row of radio buttons to `show(value)`, with arrow keys.
  function radios(group, key, show) {
    const buttons = [...group.querySelectorAll("button")];
    const pick = (b) => {
      buttons.forEach((x) => x.setAttribute("aria-checked", String(x === b)));
      show(b.dataset[key]);
    };
    buttons.forEach((b, i) => {
      b.addEventListener("click", () => pick(b));
      b.addEventListener("keydown", (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        const n = buttons[(i + d + buttons.length) % buttons.length];
        n.focus();
        pick(n);
      });
    });
    show(buttons[0].dataset[key]);
  }

  // Scissors ---------------------------------------------------------------
  const cut = document.querySelector(".cut-demo");
  if (cut) {
    const row = cut.closest(".demo-row");
    const caption = row.querySelector(".demo-caption");
    const copies = cut.querySelector(".copies");
    const edge = cut.querySelector(".grid-edge");
    const W = 112, H = 79, COLS = 4, ROWS = 3, SX = 128, SY = 96;
    const X0 = 320 - ((COLS - 1) * SX) / 2, Y0 = 190 - ((ROWS - 1) * SY) / 2;
    // A fixed shuffle, so "Turn and tint" looks the same each time.
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const items = [];
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const g = el("g", { class: "copy" }, copies);
        const inner = el("g", {}, g);
        el("image", { href: "/carnet/swatches/piece.png", x: -W / 2, y: -H / 2, width: W, height: H }, inner);
        const dot = el("circle", { class: "copy-dot", r: 5 }, g);
        items.push({ r, c, g, inner, dot, turn: rnd() * 60 - 30, size: 0.72 + rnd() * 0.42, tint: Math.floor(rnd() * 4) });
      }
    const CAPTIONS = {
      cut: "Draw a closed outline round the marks and they lift off the page in a frame, to drag, turn with the knob, or scale from a corner.",
      repeat: "Drag a repeat handle out past a corner and copies follow in a grid, one more for each step. Once placed, the copies are marks like any others.",
      skew: "In Skew, drag any copy's blue dot and the whole grid leans and spreads so that copy goes where you put it.",
      distort: "In Distort, each copy you drag stays put and the grid bends smoothly between them.",
      shuffle: "Switch on Rotate, Scale or Tint and each copy is turned, sized or tinted at random, from tints you pick on a wheel.",
    };
    const place = (mode, it) => {
      const { r, c } = it;
      let x = X0 + c * SX, y = Y0 + r * SY, rot = 0, s = 1;
      if (mode === "cut") {
        const on = r === 1 && c === 1;
        return { x: 328, y: 180, rot: 0, s: 1.55, show: on, dot: false };
      }
      if (mode === "skew") { x += (r - 1) * 40; y += (c - 1.5) * -12; }
      if (mode === "distort") {
        x += Math.sin((r + 0.4) * 1.9) * 26 * (c === 0 || c === COLS - 1 ? 0.3 : 1);
        y += Math.sin((c + 0.6) * 1.5) * 20 * (r === 0 || r === ROWS - 1 ? 0.4 : 1);
      }
      if (mode === "shuffle") { rot = it.turn; s = it.size; }
      return { x, y, rot, s, show: true, dot: mode !== "shuffle" && !(r === 0 && c === 0) };
    };
    const show = (mode) => {
      cut.dataset.cut = mode;
      caption.textContent = CAPTIONS[mode];
      const corners = [];
      for (const it of items) {
        const p = place(mode, it);
        it.g.style.transform = `translate(${p.x}px, ${p.y}px)`;
        it.inner.style.transform = `rotate(${p.rot}deg) scale(${p.s})`;
        it.g.style.opacity = p.show ? 1 : 0;
        it.dot.style.opacity = p.dot ? 1 : 0;
        it.inner.setAttribute("filter", mode === "shuffle" && it.tint ? `url(#tint-${it.tint})` : "");
        corners.push(p);
      }
      // The copies' outer edge, dashed, round the grid.
      if (mode === "cut" || mode === "shuffle") edge.setAttribute("d", "");
      else {
        const at = (r, c) => corners[r * COLS + c];
        const ring = [];
        const l = (p) => p.x - W / 2 - 6, rr = (p) => p.x + W / 2 + 6, t = (p) => p.y - H / 2 - 6, bt = (p) => p.y + H / 2 + 6;
        for (let c = 0; c < COLS; c++) { const p = at(0, c); ring.push([l(p), t(p)], [rr(p), t(p)]); }
        for (let r = 0; r < ROWS; r++) { const p = at(r, COLS - 1); ring.push([rr(p), t(p)], [rr(p), bt(p)]); }
        for (let c = COLS - 1; c >= 0; c--) { const p = at(ROWS - 1, c); ring.push([rr(p), bt(p)], [l(p), bt(p)]); }
        for (let r = ROWS - 1; r >= 0; r--) { const p = at(r, 0); ring.push([l(p), bt(p)], [l(p), t(p)]); }
        edge.setAttribute("d", "M" + ring.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L") + "Z");
      }
    };
    radios(row.querySelector(".modes"), "cut", show);
  }

  // Curve, ruler and stencils ----------------------------------------------
  const guide = document.querySelector(".guide-demo");
  if (guide) {
    const row = guide.closest(".demo-row");
    const caption = row.querySelector(".demo-caption");
    const svg = guide.querySelector("svg");
    let art = guide.querySelector(".guide-art");
    const CAPTIONS = {
      curve: "A curve you shape yourself, like a French curve you can bend. Drag its points, add one with a tap on the band, take one away with a double tap. A stroke that starts near either edge runs along it.",
      ruler: "Start a stroke on or near its edge and it runs straight along it, however your hand wanders. Slide the markings with a finger; its inches are true to your iPad's screen.",
      circle: "Start on the rim for a clean circle. Start inside the hole and your marks stay inside it, like a real stencil. Drag the rim to size it.",
      square: "The same with a square hole, stretched into an oblong from any side or corner. Strokes follow its edge round the corners.",
    };
    const draw = (path) => {
      const len = path.getTotalLength();
      path.style.transition = "none";
      path.style.strokeDasharray = len;
      path.style.strokeDashoffset = len;
      path.getBoundingClientRect();
      path.style.transition = "stroke-dashoffset 1.1s ease-in-out 0.25s";
      path.style.strokeDashoffset = 0;
    };
    const hatch = (clip, x0, x1, y0, y1) => {
      const g = el("g", { "clip-path": `url(#${clip})` }, art);
      let d = "";
      for (let x = x0; x < x1; x += 13) d += `M${x} ${y1}L${x + (y1 - y0) * 0.5} ${y0}`;
      return el("path", { class: "ink-line thin", d }, g);
    };

    // The curve's points, kept between visits to it.
    let pts = [[86, 262], [222, 128], [338, 204], [470, 270], [566, 122]];
    let touched = false;
    const BAND = 20, MAX = 8;
    // The stage's own listeners, set once; each curve drawn hands them its own.
    const handlers = { move: () => {}, end: () => {} };
    svg.addEventListener("pointermove", (e) => handlers.move(e));
    svg.addEventListener("pointerup", (e) => handlers.end(e));
    svg.addEventListener("pointercancel", (e) => handlers.end(e));
    const toSvg = (e) => {
      const p = svg.createSVGPoint();
      p.x = e.clientX; p.y = e.clientY;
      const q = p.matrixTransform(svg.getScreenCTM().inverse());
      return [Math.min(Math.max(q.x, 24), 616), Math.min(Math.max(q.y, 24), 356)];
    };
    // A Catmull-Rom curve through the points, as cubic Béziers.
    const curveD = () => {
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
      }
      return d;
    };
    function curve(animate) {
      const c = curveD();
      const edge = el("path", { class: "guide-band-edge", d: c }, art);
      const band = el("path", { class: "guide-band", d: c }, art);
      const ink = el("path", { class: "ink-line" }, art);
      const dots = el("g", {}, art);
      const redraw = () => {
        const d = curveD();
        edge.setAttribute("d", d);
        band.setAttribute("d", d);
        // The ink runs along the band's upper edge: the centre line moved out
        // along its normal by half the band.
        const len = band.getTotalLength(), n = Math.max(40, Math.round(len / 8)), line = [];
        for (let i = 0; i <= n; i++) {
          const t = (i / n) * len;
          const p = band.getPointAtLength(t), q = band.getPointAtLength(Math.min(t + 1, len)), o = band.getPointAtLength(Math.max(t - 1, 0));
          const dx = q.x - o.x, dy = q.y - o.y, m = Math.hypot(dx, dy) || 1;
          line.push(`${(p.x + (dy / m) * (BAND + 1.5)).toFixed(1)} ${(p.y - (dx / m) * (BAND + 1.5)).toFixed(1)}`);
        }
        ink.setAttribute("d", "M" + line.join("L"));
        dots.textContent = "";
        pts.forEach((p, i) => {
          const dot = el("circle", { class: "guide-point" + (touched ? "" : " pulse"), cx: p[0], cy: p[1], r: 9, "data-i": i,
            role: "button", tabindex: 0, "aria-label": `Curve point ${i + 1} of ${pts.length}: drag, or use the arrow keys, to move it` }, dots);
          dot.style.animationDelay = `${i * 0.18}s`;
        });
      };
      redraw();
      if (animate) draw(ink);

      // Dragging a point; a double tap on one takes it away.
      let drag = null, last = { i: -1, t: 0 };
      dots.addEventListener("pointerdown", (e) => {
        const i = +e.target.dataset.i;
        if (Number.isNaN(i)) return;
        e.preventDefault();
        const now = performance.now();
        if (last.i === i && now - last.t < 350 && pts.length > 2) {
          pts.splice(i, 1);
          last = { i: -1, t: 0 };
          touched = true;
          ink.style.strokeDasharray = "none";
          redraw();
          return;
        }
        last = { i, t: now };
        drag = { i, id: e.pointerId };
        svg.setPointerCapture(e.pointerId);
        touched = true;
        ink.style.transition = "none";
        ink.style.strokeDasharray = "none";
        redraw();
      });
      handlers.move = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        pts[drag.i] = toSvg(e);
        redraw();
      };
      handlers.end = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
      // A tap on the band adds a point there, between its neighbours.
      band.addEventListener("click", (e) => {
        if (pts.length >= MAX) return;
        const [x, y] = toSvg(e);
        let best = 0, bd = Infinity;
        for (let i = 0; i < pts.length - 1; i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
          const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
          const dd = Math.hypot(ax + vx * t - x, ay + vy * t - y);
          if (dd < bd) { bd = dd; best = i; }
        }
        pts.splice(best + 1, 0, [x, y]);
        touched = true;
        ink.style.strokeDasharray = "none";
        redraw();
      });
      band.addEventListener("dblclick", (e) => e.preventDefault());
      dots.addEventListener("keydown", (e) => {
        const i = +e.target.dataset.i;
        const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
        if (Number.isNaN(i) || !d) return;
        e.preventDefault();
        pts[i] = [Math.min(Math.max(pts[i][0] + d[0], 24), 616), Math.min(Math.max(pts[i][1] + d[1], 24), 356)];
        touched = true;
        ink.style.transition = "none";
        ink.style.strokeDasharray = "none";
        redraw();
        dots.querySelector(`[data-i="${i}"]`).focus();
      });
    }

    const show = (kind) => {
      guide.dataset.guide = kind;
      caption.textContent = CAPTIONS[kind];
      // A fresh copy of the picture, so old listeners go with the old one.
      const fresh = art.cloneNode(false);
      art.replaceWith(fresh);
      art = fresh;
      const defs = el("defs", {}, art);
      const inks = [];
      if (kind === "curve") return curve(true);
      if (kind === "ruler") {
        const g = el("g", { transform: "rotate(-7 320 200)" }, art);
        el("rect", { class: "guide-fill", x: 30, y: 190, width: 580, height: 62, rx: 3 }, g);
        let d = "";
        const inch = 128, step = inch / 16;
        for (let i = 0; i * step <= 560; i++) {
          const len = i % 16 === 0 ? 20 : i % 8 === 0 ? 14 : i % 4 === 0 ? 10 : i % 2 === 0 ? 7 : 4;
          const x = 46 + i * step;
          d += `M${x} 190v${len}M${x} 252v${-len}`;
          if (i % 16 === 0) el("text", { class: "guide-num", x: x + 3, y: 227 }, g).textContent = i / 16;
        }
        el("path", { class: "guide-tick", d }, g);
        inks.push(el("path", { class: "ink-line", d: "M70 188L570 188" }, g));
      } else {
        const hole = kind === "circle" ? "M320 100a90 90 0 1 0 0.01 0Z" : "M228 102h184v168h-184Z";
        el("path", { class: "guide-fill", "fill-rule": "evenodd", d: "M150 56h340a16 16 0 0 1 16 16v228a16 16 0 0 1-16 16h-340a16 16 0 0 1-16-16v-228a16 16 0 0 1 16-16Z" + hole }, art);
        el("path", { class: "guide-edge", d: hole }, art);
        const cp = el("clipPath", { id: "hole-" + kind }, defs);
        el("path", { d: hole }, cp);
        inks.push(hatch("hole-" + kind, 190, 430, 70, 300));
        inks.push(el("path", { class: "ink-line", d: kind === "circle" ? "M320 102.5a87.5 87.5 0 1 0 0.01 0" : "M230.5 104.5h179v163h-179Z" }, art));
      }
      inks.forEach(draw);
    };
    radios(row.querySelector(".modes"), "guide", show);
  }
})();
