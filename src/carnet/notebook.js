// The notebook on the Carnet page: one of Carnet's own notebook covers,
// which opens to spreads of pages that turn like paper.
//
// The pages are the pictures in src/carnet/notebook/ (see the README
// there); the page is built with their list in data-pages and the
// width-over-height of a page in data-aspect. Until there are pictures,
// it shows blank dot-paper pages.
(() => {
  const nb = document.querySelector(".nb");
  if (!nb) return;

  // Carnet's notebook pictures (art/prepare_notebooks.py in the Carnet
  // repository): the picture's size, the cover's body within it, and the
  // nine-slice caps that hold the spine, ribbon, band and corners.
  const ART = {
    portrait:  { size: [785, 1260], body: [2, 10, 781, 1153], caps: [87, 182, 174, 116] },
    square:    { size: [935, 1114], body: [2, 10, 931, 1010], caps: [87, 205, 171, 116] },
    landscape: { size: [1184, 957], body: [2, 12, 1180, 842], caps: [81, 202, 172, 159] },
  };
  const BLANK_PAGES = 8;
  const TURN_MS = 900;

  const aspect = parseFloat(nb.dataset.aspect) || 0.7;
  const pictures = JSON.parse(nb.dataset.pages || "[]");
  const shape = aspect < 0.85 ? "portrait" : aspect > 1.15 ? "landscape" : "square";
  const art = ART[shape];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Pages in pairs: each leaf has a right-hand page on its front and the
  // next left-hand page on its back. An odd last page leaves a blank back.
  const pages = pictures.length ? pictures : Array.from({ length: BLANK_PAGES }, () => null);
  const leafCount = Math.ceil(pages.length / 2);

  const el = (tag, cls, parent) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  };

  const stage = el("div", "nb-stage", nb);
  const book = el("div", "nb-book", stage);
  const backBoard = el("div", "nb-board nb-back-board", book);
  el("div", "nb-endpaper", backBoard);
  const edgeLeft = el("div", "nb-edge nb-edge-left", book);
  const edgeRight = el("div", "nb-edge nb-edge-right", book);

  function pageFace(face, index) {
    const src = pages[index];
    face.classList.add("nb-page");
    if (src) {
      const img = el("img", "", face);
      img.src = src;
      img.alt = `Page ${index + 1}`;
      img.decoding = "async";
      if (index > 5) img.loading = "lazy";
    } else if (index < pages.length) {
      face.classList.add("nb-blank");
      el("span", "nb-number", face).textContent = index + 1;
    } else {
      face.classList.add("nb-blank");
    }
    el("div", "nb-shade", face);
  }

  // Leaf 0 is the front cover; leaves 1..leafCount are the pages.
  const leaves = [];
  const cover = el("div", "nb-leaf nb-cover-leaf", book);
  const coverFront = el("div", "nb-face nb-front", cover);
  const coverArt = el("div", "nb-cover", coverFront);
  el("div", "nb-shade", coverFront);
  const coverBack = el("div", "nb-face nb-back nb-board", cover);
  el("div", "nb-endpaper", coverBack);
  el("div", "nb-shade", coverBack);
  leaves.push(cover);
  for (let i = 0; i < leafCount; i++) {
    const leaf = el("div", "nb-leaf nb-page-leaf", book);
    pageFace(el("div", "nb-face nb-front", leaf), i * 2);
    pageFace(el("div", "nb-face nb-back", leaf), i * 2 + 1);
    leaves.push(leaf);
  }

  const controls = el("div", "nb-controls", nb);
  const prevButton = el("button", "nb-prev", controls);
  prevButton.type = "button";
  prevButton.setAttribute("aria-label", "Previous page");
  prevButton.textContent = "‹";
  const label = el("span", "nb-label", controls);
  label.setAttribute("aria-live", "polite");
  const nextButton = el("button", "nb-next", controls);
  nextButton.type = "button";
  nextButton.setAttribute("aria-label", "Next page");
  nextButton.textContent = "›";

  // How many leaves lie turned to the left.
  let turned = 0;
  let lift = 100;

  function layout() {
    const width = nb.clientWidth;
    const maxH = Math.min(window.innerHeight * 0.7, 720);
    let ph = maxH / 1.08;
    if (ph * (2 * aspect + 0.08) > width) ph = width / (2 * aspect + 0.08);
    const pw = ph * aspect;
    const m = ph * 0.04;
    const bw = pw + m, bh = ph + 2 * m;
    const s = nb.style;
    s.setProperty("--pw", `${pw}px`);
    s.setProperty("--ph", `${ph}px`);
    s.setProperty("--m", `${m}px`);
    s.setProperty("--bw", `${bw}px`);
    s.setProperty("--bh", `${bh}px`);

    // The cover, nine-sliced so its body is exactly the board.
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
    // Room for the band above and the ribbon below.
    s.setProperty("--above", `${art.body[1] * k}px`);
    s.setProperty("--below", `${(art.size[1] - art.body[1] - bodyH) * k}px`);
    nb.querySelectorAll(".nb-board").forEach((e) => {
      e.style.backgroundImage = `url(/assets/notebook/notebook-${shape}.png)`;
    });
  }

  function update() {
    const open = turned > 0;
    const atEnd = turned === leaves.length;
    book.classList.toggle("is-open", open);
    book.classList.toggle("at-end", atEnd);
    leaves.forEach((leaf, i) => {
      const isTurned = i < turned;
      leaf.classList.toggle("is-turned", isTurned);
      if (!leaf.classList.contains("is-turning")) {
        leaf.style.zIndex = isTurned ? i + 1 : leaves.length - i + 1;
      }
    });
    // The thickness of the pages still to turn, and of those turned.
    const left = Math.max(0, turned - 1), right = leafCount - left;
    edgeLeft.style.setProperty("--n", Math.min(left, 12));
    edgeRight.style.setProperty("--n", Math.min(right, 12));
    edgeLeft.hidden = !open || left === 0;
    edgeRight.hidden = !open || right === 0;

    if (!open) label.textContent = "Cover";
    else if (atEnd) label.textContent = "Back cover";
    else {
      const leftPage = (turned - 1) * 2, rightPage = leftPage + 1;
      const a = turned === 1 ? null : leftPage;
      const b = rightPage <= pages.length ? rightPage : null;
      label.textContent = a && b ? `Pages ${a}–${b} of ${pages.length}` : `Page ${a || b} of ${pages.length}`;
    }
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

  // From the back cover, every leaf turns back, last first, and it closes.
  function close() {
    const n = turned;
    for (let j = 0; j < n; j++) {
      setTimeout(() => { if (turned > 0) prev(); }, reduced ? 0 : j * 70);
    }
  }

  nb.addEventListener("click", (e) => {
    if (e.target.closest(".nb-controls")) return;
    if (swiped) { swiped = false; return; }
    const r = stage.getBoundingClientRect();
    const spine = r.left + r.width / 2;
    if (turned === 0 || e.clientX >= spine) next(); else prev();
  });
  prevButton.addEventListener("click", prev);
  nextButton.addEventListener("click", next);
  nb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { next(); e.preventDefault(); }
    if (e.key === "ArrowLeft") { prev(); e.preventDefault(); }
  });

  // A swipe turns a page too: to the left for the next, right for the last.
  let startX = null, startY = null, swiped = false;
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
  addEventListener("resize", layout);
})();
