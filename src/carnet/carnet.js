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
      curve: "A curve you shape yourself, like a French curve you can bend. Drag a point to move it, or hold it to pull out its handles and bend the curve there. A stroke that starts near either edge runs along it.",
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

    // The curve, as in Carnet's GuideCurve (GuideGeometry.swift): points
    // joined by cubic Béziers. Each point has a stem toward the point before
    // it and one toward the point after, ending at the Bézier's controls.
    // Until a point's stems are turned by hand they follow the points around
    // it (a centripetal Catmull-Rom spline). Holding a point picks it and
    // shows its stems; dragging a stem's knob turns and stretches both
    // together, and holding the knob first frees that stem from the other.
    const START = [[86, 262], [222, 128], [338, 204], [470, 270], [566, 122]];
    let pts = START.map((at) => ({ at: at.slice(), back: null, ahead: null }));
    let picked = null, touched = false, stemOut = 1;
    const BAND = 20, MAX = 8, LEAD = 40, REJOIN = 24, HOLD = 420;
    const other = (side) => (side === "back" ? "ahead" : "back");
    const has = (side, i) => (side === "back" ? i > 0 : i < pts.length - 1);
    const automatic = (side, i) => {
      const p = pts[i].at, n = pts.length;
      const prev = i > 0 ? pts[i - 1].at : [2 * p[0] - pts[i + 1].at[0], 2 * p[1] - pts[i + 1].at[1]];
      const next = i < n - 1 ? pts[i + 1].at : [2 * p[0] - prev[0], 2 * p[1] - prev[1]];
      const a = Math.max(Math.sqrt(Math.hypot(p[0] - prev[0], p[1] - prev[1])), 1e-3);
      const b = Math.max(Math.sqrt(Math.hypot(next[0] - p[0], next[1] - p[1])), 1e-3);
      const t = [a * a * (next[0] - p[0]) + b * b * (p[0] - prev[0]), a * a * (next[1] - p[1]) + b * b * (p[1] - prev[1])];
      const k = side === "ahead" ? 1 / (3 * a * (a + b)) : -1 / (3 * b * (a + b));
      return { a: Math.atan2(t[1] * k, t[0] * k), l: Math.hypot(t[0] * k, t[1] * k), freed: null };
    };
    const stem = (side, i) => (has(side, i) ? pts[i][side] || automatic(side, i) : null);
    const end = (st) => [Math.cos(st.a) * st.l, Math.sin(st.a) * st.l];
    const isLoose = (side, i) => has(side, i) && has(other(side), i) && pts[i][side] && pts[i][side].freed != null;
    const keep = (i) => { for (const side of ["back", "ahead"]) if (!pts[i][side] && has(side, i)) pts[i][side] = automatic(side, i); };
    const turn = (side, i, angle, length) => {
      if (!has(side, i)) return;
      keep(i);
      pts[i][side].a = angle;
      pts[i][side].l = Math.max(length, 0);
      const o = other(side);
      if (has(o, i) && !isLoose(side, i) && !isLoose(o, i)) pts[i][o].a = angle + Math.PI;
    };
    const loosen = (side, i) => {
      if (!has(side, i) || !has(other(side), i) || isLoose(side, i)) return;
      keep(i);
      pts[i][side].freed = pts[i][side].l;
    };
    const rejoin = (side, i) => {
      if (!isLoose(side, i)) return;
      const o = stem(other(side), i);
      pts[i][side] = { a: o.a + Math.PI, l: pts[i][side].freed, freed: null };
      pts[i][other(side)].freed = null;
    };
    const knobAt = (side, i, k = 1) => {
      const st = stem(side, i), p = pts[i].at, l = (st.l + LEAD) * k;
      return [p[0] + Math.cos(st.a) * l, p[1] + Math.sin(st.a) * l];
    };
    const curveD = () => {
      let d = `M${pts[0].at[0]} ${pts[0].at[1]}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i].at, q = pts[i + 1].at, e1 = end(stem("ahead", i)), e2 = end(stem("back", i + 1));
        d += `C${(p[0] + e1[0]).toFixed(1)} ${(p[1] + e1[1]).toFixed(1)} ${(q[0] + e2[0]).toFixed(1)} ${(q[1] + e2[1]).toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
      }
      return d;
    };
    const toSvg = (e) => {
      const p = svg.createSVGPoint();
      p.x = e.clientX; p.y = e.clientY;
      const q = p.matrixTransform(svg.getScreenCTM().inverse());
      return [Math.min(Math.max(q.x, 24), 616), Math.min(Math.max(q.y, 24), 356)];
    };

    // The stage's own listeners, set once; each curve drawn hands them its own.
    const handlers = { down: () => {}, move: () => {}, up: () => {} };
    svg.addEventListener("pointerdown", (e) => handlers.down(e));
    svg.addEventListener("pointermove", (e) => handlers.move(e));
    svg.addEventListener("pointerup", (e) => handlers.up(e));
    svg.addEventListener("pointercancel", (e) => handlers.up(e, true));
    let stopIntro = () => {};
    let watch = null;

    function curve(animate) {
      const edgeP = el("path", { class: "guide-band-edge" }, art);
      const band = el("path", { class: "guide-band", "data-kind": "band" }, art);
      const ink = el("path", { class: "ink-line" }, art);
      const stems = el("path", { class: "guide-stems" }, art);
      const dots = el("g", {}, art);
      const knobs = el("g", {}, art);
      const finger = el("g", { class: "finger" }, art);
      el("circle", { r: 20, class: "finger-pad" }, finger);
      const ring = el("circle", { r: 26, class: "finger-ring", pathLength: 1 }, finger);

      const redraw = () => {
        const d = curveD();
        edgeP.setAttribute("d", d);
        band.setAttribute("d", d);
        // The ink runs along the band's upper edge: the centre line moved out
        // along its normal by half the band.
        const len = band.getTotalLength(), n = Math.max(40, Math.round(len / 7)), line = [];
        for (let i = 0; i <= n; i++) {
          const t = (i / n) * len;
          const p = band.getPointAtLength(t), q = band.getPointAtLength(Math.min(t + 1, len)), o = band.getPointAtLength(Math.max(t - 1, 0));
          const dx = q.x - o.x, dy = q.y - o.y, m = Math.hypot(dx, dy) || 1;
          line.push(`${(p.x + (dy / m) * (BAND + 1.5)).toFixed(1)} ${(p.y - (dx / m) * (BAND + 1.5)).toFixed(1)}`);
        }
        ink.setAttribute("d", "M" + line.join("L"));
        dots.textContent = "";
        knobs.textContent = "";
        let sd = "";
        if (picked != null) {
          const p = pts[picked].at;
          for (const side of ["back", "ahead"]) {
            if (!has(side, picked)) continue;
            const k = knobAt(side, picked, stemOut);
            sd += `M${p[0]} ${p[1]}L${k[0].toFixed(1)} ${k[1].toFixed(1)}`;
            el("circle", { class: "guide-knob" + (isLoose(side, picked) ? " loose" : ""), cx: k[0], cy: k[1], r: 8, "data-kind": "knob", "data-side": side,
              role: "button", tabindex: -1, "aria-label": `Handle ${side === "back" ? "before" : "after"} the point: drag to bend the curve, hold to move it by itself` }, knobs);
            if (isLoose(side, picked)) {
              const st = stem(side, picked), r = [p[0] + Math.cos(st.a) * REJOIN, p[1] + Math.sin(st.a) * REJOIN];
              const g = el("g", { class: "guide-rejoin", "data-kind": "rejoin", "data-side": side, role: "button", "aria-label": "Put this handle back in line" }, knobs);
              el("circle", { cx: r[0], cy: r[1], r: 8, "data-kind": "rejoin", "data-side": side }, g);
              el("path", { d: `M${r[0] - 3.5} ${r[1] - 2}a4 4 0 1 1 0.5 4.5m-0.5-4.5v-3m0 3h3`, "data-kind": "rejoin", "data-side": side }, g);
            }
          }
        }
        stems.setAttribute("d", sd);
        pts.forEach((pt, i) => {
          const c = el("circle", { class: "guide-point" + (i === picked ? " picked" : "") + (touched || i !== 1 ? "" : " pulse"), cx: pt.at[0], cy: pt.at[1], r: 9,
            "data-kind": "point", "data-i": i, role: "button", tabindex: 0,
            "aria-label": `Curve point ${i + 1} of ${pts.length}: drag, or use the arrow keys, to move it; hold it to show its handles` }, dots);
          if (i === picked) c.setAttribute("aria-pressed", "true");
        });
      };
      const pick = (i) => {
        picked = i;
        stemOut = 0;
        const t0 = performance.now();
        const grow = (now) => {
          stemOut = Math.min(1, (now - t0) / 220);
          redraw();
          if (stemOut < 1) requestAnimationFrame(grow);
        };
        requestAnimationFrame(grow);
      };
      const still = () => { ink.style.transition = "none"; ink.style.strokeDasharray = "none"; };
      redraw();
      if (animate) draw(ink);

      // Touches -----------------------------------------------------------
      let g = null, lastTap = { i: -1, t: 0 };
      handlers.down = (e) => {
        const t = e.target.dataset || {};
        const kind = t.kind || "stage";
        stopIntro();
        touched = true;
        g = { id: e.pointerId, kind, i: +t.i, side: t.side, from: toSvg(e), moved: false, held: false, timer: 0 };
        if (kind === "point") {
          e.preventDefault();
          const now = performance.now();
          if (lastTap.i === g.i && now - lastTap.t < 350 && pts.length > 2) {
            pts.splice(g.i, 1);
            if (picked === g.i) picked = null; else if (picked > g.i) picked--;
            lastTap = { i: -1, t: 0 };
            g = null;
            still(); redraw();
            return;
          }
          lastTap = { i: g.i, t: now };
          g.anchor = pts[g.i].at.slice();
          g.timer = setTimeout(() => { if (g && !g.moved) { g.held = true; pick(g.i); } }, HOLD);
        } else if (kind === "knob" && picked != null) {
          e.preventDefault();
          g.anchor = knobAt(g.side, picked);
          g.timer = setTimeout(() => { if (g && !g.moved) { g.held = true; loosen(g.side, picked); redraw(); } }, HOLD);
        }
        svg.setPointerCapture(e.pointerId);
        still(); redraw();
      };
      handlers.move = (e) => {
        if (!g || e.pointerId !== g.id) return;
        const at = toSvg(e), dx = at[0] - g.from[0], dy = at[1] - g.from[1];
        if (!g.moved && Math.hypot(dx, dy) > 5) { g.moved = true; clearTimeout(g.timer); }
        if (!g.moved) return;
        if (g.kind === "point") {
          pts[g.i].at = [g.anchor[0] + dx, g.anchor[1] + dy];
          redraw();
        } else if (g.kind === "knob" && picked != null) {
          const p = pts[picked].at, to = [g.anchor[0] + dx, g.anchor[1] + dy];
          const out = [to[0] - p[0], to[1] - p[1]], l = Math.hypot(out[0], out[1]);
          if (l > 4) turn(g.side, picked, Math.atan2(out[1], out[0]), l - LEAD);
          redraw();
        }
      };
      handlers.up = (e, cancelled) => {
        if (!g || e.pointerId !== g.id) return;
        clearTimeout(g.timer);
        if (!g.moved && !g.held && !cancelled) {
          if (g.kind === "rejoin" && picked != null) rejoin(g.side, picked);
          else if (g.kind === "band" && picked == null && pts.length < MAX) {
            const [x, y] = g.from;
            let best = 0, bd = Infinity;
            for (let i = 0; i < pts.length - 1; i++) {
              const [ax, ay] = pts[i].at, [bx, by] = pts[i + 1].at;
              const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
              const dd = Math.hypot(ax + vx * t - x, ay + vy * t - y);
              if (dd < bd) { bd = dd; best = i; }
            }
            pts.splice(best + 1, 0, { at: [x, y], back: null, ahead: null });
          } else if ((g.kind === "band" || g.kind === "stage") && picked != null) picked = null;
          redraw();
        }
        g = null;
      };
      dots.addEventListener("keydown", (e) => {
        const i = +e.target.dataset.i;
        const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
        if (Number.isNaN(i)) return;
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); picked = picked === i ? null : i; redraw(); dots.querySelector(`[data-i="${i}"]`).focus(); return; }
        if (!d) return;
        e.preventDefault();
        stopIntro();
        touched = true;
        pts[i].at = [Math.min(Math.max(pts[i].at[0] + d[0], 24), 616), Math.min(Math.max(pts[i].at[1] + d[1], 24), 356)];
        still(); redraw();
        dots.querySelector(`[data-i="${i}"]`).focus();
      });

      // The first look: a finger holds the second point, its handles come
      // out, and the finger turns one to bend the curve. Once, unless
      // someone has already touched it; "Show me" plays it again.
      const intro = () => {
        let raf = 0, stopped = false;
        stopIntro = () => { stopped = true; cancelAnimationFrame(raf); finger.style.opacity = 0; stopIntro = () => {}; };
        pts = START.map((at) => ({ at: at.slice(), back: null, ahead: null }));
        picked = null;
        redraw();
        const P = pts[1].at, st = stem("ahead", 1), a0 = st.a, l0 = st.l;
        const K0 = knobAt("ahead", 1);
        const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
        const setFinger = (x, y, o, press) => {
          finger.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
          finger.style.opacity = o;
          ring.style.strokeDashoffset = 1 - press;
        };
        const t0 = performance.now();
        const step = (now) => {
          if (stopped) return;
          const t = (now - t0) / 1000;
          if (t < 0.5) setFinger(P[0] + 40 * (1 - ease(t / 0.5)), P[1] + 60 * (1 - ease(t / 0.5)), ease(t / 0.4), 0);
          else if (t < 1.1) setFinger(P[0], P[1], 1, ease((t - 0.5) / 0.5));
          else if (t < 1.15) { if (picked == null) pick(1); setFinger(P[0], P[1], 1, 1); }
          else if (t < 1.7) { const k = ease((t - 1.15) / 0.5); const K = knobAt("ahead", 1); setFinger(P[0] + (K0[0] - P[0]) * k, P[1] + (K0[1] - P[1]) * k, 1, 0); }
          else if (t < 3.0) {
            const k = ease((t - 1.7) / 1.3);
            turn("ahead", 1, a0 - 0.95 * k, l0 * (1 + 0.45 * k));
            redraw();
            const K = knobAt("ahead", 1);
            setFinger(K[0], K[1], 1, 0);
          } else if (t < 3.5) { const K = knobAt("ahead", 1); setFinger(K[0], K[1], 1 - ease((t - 3.0) / 0.5), 0); }
          else { finger.style.opacity = 0; stopIntro = () => {}; return; }
          raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      };
      replay.onclick = () => { touched = false; intro(); };
      if (!touched && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        let wait = 0;
        watch = new IntersectionObserver((entries) => {
          if (entries.some((en) => en.isIntersecting) && guide.dataset.guide === "curve" && !touched) {
            watch.disconnect();
            wait = setTimeout(intro, 900);
            stopIntro = () => { clearTimeout(wait); stopIntro = () => {}; };
          }
        }, { threshold: 0.6 });
        watch.observe(svg);
      }
    }
    const replay = guide.querySelector(".curve-replay");

    const show = (kind) => {
      stopIntro();
      if (watch) watch.disconnect();
      handlers.down = handlers.move = handlers.up = () => {};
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
