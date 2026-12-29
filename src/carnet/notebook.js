// The notebook on the Carnet page: one of Carnet's own notebook covers,
// which opens to the notebook's spreads as Carnet shows them, and turns
// like paper.
//
// Open, it looks as a notebook does in Carnet: the spread with its corners
// rounded, a soft grey fold down the middle, and the black leather of the
// cover showing round it, drawn with the app's own recipe (coverLip in
// Carnet/Shaders/CarnetCore.h): grain, a rim rubbed pale, the pages'
// shadow on it, and the two hinges either side of the spine.
//
// The spreads are the pictures in src/carnet/notebook/ (see the README
// there), one picture to a spread, as Carnet exports a notebook's page.
// The page is built with their list in data-pages and the width over
// height of one page (half a spread) in data-aspect. Until there are
// pictures, it shows blank dot-paper spreads.
(() => {
  const nb = document.querySelector(".nb");
  if (!nb) return;

  // Carnet's closed notebook pictures (art/prepare_notebooks.py in the
  // Carnet repository): the picture's size, the cover's body within it, and
  // the nine-slice caps that hold the spine, ribbon, band and corners.
  const ART = {
    portrait:  { size: [785, 1260], body: [2, 10, 781, 1153], caps: [87, 182, 174, 116] },
    square:    { size: [935, 1114], body: [2, 10, 931, 1010], caps: [87, 205, 171, 116] },
    landscape: { size: [1184, 957], body: [2, 12, 1180, 842], caps: [81, 202, 172, 159] },
  };
  // In Carnet an open notebook's spread is about this many points tall on an
  // iPad, its corners round by 12 points and 10 points of cover show
  // round it (pageCornerRadius and coverLip in CanvasViewController.swift).
  // Here they keep the same proportion to the page.
  const APP_PAGE_HEIGHT = 800, APP_RADIUS = 12, APP_LIP = 10;
  const BLANK_SPREADS = 4;
  const TURN_MS = 900;

  const aspect = parseFloat(nb.dataset.aspect) || 0.7;
  const pictures = JSON.parse(nb.dataset.pages || "[]");
  const spreads = pictures.length ? pictures : Array.from({ length: BLANK_SPREADS }, () => null);
  const shape = aspect < 0.85 ? "portrait" : aspect > 1.15 ? "landscape" : "square";
  const art = ART[shape];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = (tag, cls, parent) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  };

  // One page: the left or right half of spread k.
  function page(parent, k, side) {
    const face = el("div", `nb-page nb-${side}`, parent);
    const src = spreads[k];
    if (src) {
      const img = el("img", "", face);
      img.src = src;
      img.alt = side === "left" ? `Spread ${k + 1}` : "";
      img.decoding = "async";
      if (k > 2) img.loading = "lazy";
    } else {
      face.classList.add("nb-blank");
    }
    el("div", "nb-shade", face);
    return face;
  }

  const stage = el("div", "nb-stage", nb);
  const book = el("div", "nb-book", stage);

  // Under everything on the right: the back board, its leather drawn on
  // a canvas, and the last spread's right page.
  const backBoard = el("div", "nb-board nb-back-board", book);
  page(backBoard, spreads.length - 1, "right");

  // Leaf 0 is the front cover: Carnet's cover outside, and inside the left
  // board with the first spread's left page on it. Each later leaf carries
  // one spread's right page and the next spread's left page.
  const leaves = [];
  const cover = el("div", "nb-leaf nb-cover-leaf", book);
  const coverFront = el("div", "nb-face nb-front", cover);
  const coverArt = el("div", "nb-cover", coverFront);
  el("div", "nb-shade", coverFront);
  const coverBack = el("div", "nb-face nb-back nb-board nb-front-board", cover);
  page(coverBack, 0, "left");
  leaves.push(cover);
  for (let k = 0; k < spreads.length - 1; k++) {
    const leaf = el("div", "nb-leaf nb-page-leaf", book);
    page(el("div", "nb-face nb-front", leaf), k, "right");
    page(el("div", "nb-face nb-back", leaf), k + 1, "left");
    leaves.push(leaf);
  }

  const controls = el("div", "nb-controls", nb);
  const prevButton = el("button", "nb-prev", controls);
  prevButton.type = "button";
  prevButton.setAttribute("aria-label", "Previous spread");
  prevButton.textContent = "‹";
  const label = el("span", "nb-label", controls);
  label.setAttribute("aria-live", "polite");
  const nextButton = el("button", "nb-next", controls);
  nextButton.type = "button";
  nextButton.setAttribute("aria-label", "Next spread");
  nextButton.textContent = "›";

  // ------------------------------------------------ the cover's leather
  // Carnet's hashing and gradient noise (CarnetCore.h), in 32-bit integers.
  const hashU = (x) => {
    x = (x ^ (x >>> 16)) >>> 0; x = Math.imul(x, 0x7feb352d) >>> 0;
    x = (x ^ (x >>> 15)) >>> 0; x = Math.imul(x, 0x846ca68b) >>> 0;
    return (x ^ (x >>> 16)) >>> 0;
  };
  const hash2i = (x, y, seed) =>
    hashU((Math.imul(x >>> 0, 0x8da6b343) + hashU((Math.imul(y >>> 0, 0xd8163841) + Math.imul(seed, 0xcb1ab31f)) >>> 0)) >>> 0);
  const h01 = (h) => (h >>> 8) / 16777216;
  const gradDot = (x, y, seed, dx, dy) => {
    const a = h01(hash2i(x, y, seed)) * 6.2831853;
    return Math.cos(a) * dx + Math.sin(a) * dy;
  };
  const mix = (a, b, t) => a + (b - a) * t;
  const gnoise = (px, py, seed) => {
    const ix = Math.floor(px), iy = Math.floor(py), fx = px - ix, fy = py - iy;
    const a = gradDot(ix, iy, seed, fx, fy);
    const b = gradDot(ix + 1, iy, seed, fx - 1, fy);
    const c = gradDot(ix, iy + 1, seed, fx, fy - 1);
    const d = gradDot(ix + 1, iy + 1, seed, fx - 1, fy - 1);
    const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    return mix(mix(a, b, ux), mix(c, d, ux), uy);
  };
  const sat = (v) => Math.min(Math.max(v, 0), 1);
  const smooth = (e0, e1, x) => { const t = sat((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  const roundedRectDistance = (px, py, hx, hy, r) => {
    const qx = Math.abs(px) - (hx - r), qy = Math.abs(py) - (hy - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  };
  // coverLip: the leather `d` pixels outside the pages, `lip` wide.
  const LEATHER = 0.150, WORN = 0.200, SHADE = 0.60;
  function coverLip(px, py, d, lip, pageWidth, out) {
    const t = sat(d / lip);
    const grain = 0.030 * gnoise(px * 0.45, py * 0.45, 71) + 0.022 * gnoise(px * 0.16, py * 0.16, 73);
    let v = LEATHER + grain;
    const rub = 0.75 + 0.5 * gnoise(px * 0.035, py * 0.035, 79) + 0.35 * gnoise(px * 0.3, py * 0.3, 83);
    let worn = WORN * rub * smooth(0.52, 0.74, t) * (1 - smooth(0.80, 1.0, t));
    v = mix(v, 0.75 * LEATHER, smooth(0.84, 1.0, t));
    const spine = Math.min(Math.max(0.028 * pageWidth, 1.5 * lip), 4 * lip);
    const h = (Math.abs(px) - spine) / (0.22 * lip);
    const groove = Math.exp(-h * h);
    const ridge = Math.exp(-(h - 1.8) * (h - 1.8));
    v = v * (1 - 0.65 * groove) + 0.07 * ridge;
    worn *= 1 - 0.8 * groove;
    const shade = 1 - SHADE * Math.exp(-Math.max(d, 0) / (0.22 * lip));
    out[0] = Math.max((v + worn) * shade, 0);
    out[1] = Math.max((v + worn * 0.95) * shade, 0);
    out[2] = Math.max((v + worn * 0.90) * shade, 0);
    out[3] = sat(lip - d + 0.5);
  }

  // The leather round the whole open spread, in device pixels, as an image
  // for the two boards (each shows its half).
  function drawLeather(pw, ph, lip, radius) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.round(2 * (pw + lip) * dpr), H = Math.round((ph + 2 * lip) * dpr);
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(W, H);
    const px = img.data, out = [0, 0, 0, 0];
    const hx = pw * dpr, hy = 0.5 * ph * dpr, r = radius * dpr, L = lip * dpr, pageW = pw * dpr;
    const inner = hx - r - 2;
    for (let y = 0; y < H; y++) {
      const py = y + 0.5 - H / 2;
      const middleRow = Math.abs(py) < hy - r - 2;
      for (let x = 0; x < W; x++) {
        const qx = x + 0.5 - W / 2;
        // Inside the pages, well clear of their edge: skip to the far side.
        if (middleRow && Math.abs(qx) < inner) { x = Math.ceil(W / 2 + inner) - 1; continue; }
        const d = roundedRectDistance(qx, py, hx, hy, r);
        if (d > L + 0.5 || d < -1) continue;
        coverLip(qx, py, d, L, pageW, out);
        const i = (y * W + x) * 4;
        px[i] = out[0] * 255; px[i + 1] = out[1] * 255; px[i + 2] = out[2] * 255; px[i + 3] = out[3] * 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL();
  }

  // ------------------------------------------------------------- layout
  let turned = 0;
  let lift = 100;
  let leatherKey = "";

  function layout() {
    const width = nb.clientWidth;
    const maxH = Math.min(window.innerHeight * 0.7, 720);
    const lipOf = (ph) => Math.max(4, ph * APP_LIP / APP_PAGE_HEIGHT);
    let ph = maxH - 2 * lipOf(maxH);
    if (2 * (ph * aspect + lipOf(ph)) > width) ph = (width - 8) / (2 * aspect + 2 * APP_LIP / APP_PAGE_HEIGHT);
    ph = Math.floor(ph);
    const pw = Math.floor(ph * aspect);
    const lip = Math.round(lipOf(ph) * 2) / 2;
    const radius = Math.max(5, ph * APP_RADIUS / APP_PAGE_HEIGHT);
    const bw = pw + lip, bh = ph + 2 * lip;
    const s = nb.style;
    s.setProperty("--pw", `${pw}px`);
    s.setProperty("--ph", `${ph}px`);
    s.setProperty("--lip", `${lip}px`);
    s.setProperty("--r", `${radius}px`);
    s.setProperty("--bw", `${bw}px`);
    s.setProperty("--bh", `${bh}px`);

    // The closed cover, nine-sliced so its body is exactly one board.
    const [, , bodyW, bodyH] = art.body;
    const k = Math.min(bw / bodyW, bh / bodyH);
    const extraW = bw - bodyW * k, extraH = bh - bodyH * k;
    const [t, r, b, l] = art.caps;
    const c = coverArt.style;
    c.width = `${art.size[0] * k + extraW}px`;
    c.height = `${art.size[1] * k + extraH}px`;
    c.left = `${-art.body[0] * k}px`;
    c.top = `${-art.body[1] * k}px`;
    c.borderWidth = `${t * k}px ${r * k}px ${b * k}px ${l * k}px`;
    c.borderImageSource = `url(/assets/notebook/notebook-${shape}.png)`;
    c.borderImageSlice = `${t} ${r} ${b} ${l} fill`;
    s.setProperty("--above", `${art.body[1] * k}px`);
    s.setProperty("--below", `${(art.size[1] - art.body[1] - bodyH) * k}px`);

    const key = [pw, ph, lip, radius, window.devicePixelRatio].join();
    if (key !== leatherKey) {
      leatherKey = key;
      s.setProperty("--leather", `url(${drawLeather(pw, ph, lip, radius)})`);
    }
  }

  function update() {
    const open = turned > 0;
    book.classList.toggle("is-open", open);
    leaves.forEach((leaf, i) => {
      const isTurned = i < turned;
      leaf.classList.toggle("is-turned", isTurned);
      if (!leaf.classList.contains("is-turning")) {
        leaf.style.zIndex = isTurned ? i + 1 : leaves.length - i + 1;
      }
    });
    label.textContent = open ? `Spread ${turned} of ${spreads.length}` : "Cover";
    prevButton.disabled = !open;
  }

  function animate(leaf, forward) {
    leaf.classList.remove("turning-forward", "turning-back");
    void leaf.offsetWidth; // restart the shading animation
    leaf.classList.add("is-turning", forward ? "turning-forward" : "turning-back");
    leaf.style.zIndex = ++lift;
    clearTimeout(leaf._done);
    leaf._done = setTimeout(() => {
      leaf.classList.remove("is-turning", "turning-forward", "turning-back");
      update();
    }, reduced ? 150 : TURN_MS);
  }

  function next() {
    if (turned === leaves.length) return close();
    animate(leaves[turned], true);
    turned++;
    update();
  }

  function prev() {
    if (turned === 0) return;
    turned--;
    animate(leaves[turned], false);
    update();
  }

  // From the last spread, every leaf turns back, last first, and it closes.
  function close() {
    const n = turned;
    for (let j = 0; j < n; j++) {
      setTimeout(() => { if (turned > 0) prev(); }, reduced ? 0 : j * 70);
    }
  }

  let startX = null, startY = null, swiped = false;
  nb.addEventListener("click", (e) => {
    if (e.target.closest(".nb-controls")) return;
    if (swiped) { swiped = false; return; }
    const r = stage.getBoundingClientRect();
    if (turned === 0 || e.clientX >= r.left + r.width / 2) next(); else prev();
  });
  prevButton.addEventListener("click", prev);
  nextButton.addEventListener("click", next);
  nb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { next(); e.preventDefault(); }
    if (e.key === "ArrowLeft") { prev(); e.preventDefault(); }
  });
  // A swipe turns too: to the left for the next spread, right for the last.
  stage.addEventListener("pointerdown", (e) => { startX = e.clientX; startY = e.clientY; });
  stage.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      swiped = true;
      dx < 0 ? next() : prev();
    }
  });

  layout();
  update();
  let resizing;
  addEventListener("resize", () => { clearTimeout(resizing); resizing = setTimeout(layout, 120); });
})();
