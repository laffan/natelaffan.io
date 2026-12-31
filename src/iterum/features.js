// Iterum: the features beside the phone. Hovering one, focusing it or
// tapping it draws a line from it to a red outline round where it is on the
// screen. data-x / data-y are the outline's middle and data-w / data-h its
// size, as percentages of the picture.
(function () {
  const section = document.querySelector(".mockup");
  if (!section) return;
  const phone = section.querySelector(".mockup-phone");
  const svg = section.querySelector(".mockup-pointer");
  const line = svg.querySelector("line");
  const from = svg.querySelector(".from");
  const to = svg.querySelector(".to");
  const items = [...section.querySelectorAll(".mockup-features li")];
  let active = null;

  function draw() {
    if (!active) return;
    const box = section.getBoundingClientRect();
    const img = phone.getBoundingClientRect();
    const li = active.getBoundingClientRect();
    const label = (active.querySelector("strong") || active).getBoundingClientRect();
    const tx = img.left + img.width * parseFloat(active.dataset.x) / 100;
    const ty = img.top + img.height * parseFloat(active.dataset.y) / 100;
    let sx, sy;
    const gap = 12;
    if (li.right <= img.left) { sx = li.right + gap; sy = label.top + label.height / 2; }
    else if (li.left >= img.right) { sx = li.left - gap; sy = label.top + label.height / 2; }
    else { sx = label.left + Math.min(label.width, 60) / 2; sy = li.bottom + 4; }
    const set = (el, attrs) => { for (const k in attrs) el.setAttribute(k, attrs[k]); };
    // The outline round the area, and the line stopping at its edge.
    const w = img.width * parseFloat(active.dataset.w || 0) / 100;
    const h = img.height * parseFloat(active.dataset.h || 0) / 100;
    const dx = sx - tx, dy = sy - ty;
    const t = Math.min(dx ? (w / 2) / Math.abs(dx) : Infinity, dy ? (h / 2) / Math.abs(dy) : Infinity, 1);
    const ex = tx + dx * t, ey = ty + dy * t;
    set(line, { x1: sx - box.left, y1: sy - box.top, x2: ex - box.left, y2: ey - box.top });
    set(to, { x: tx - w / 2 - box.left, y: ty - h / 2 - box.top, width: w, height: h,
      rx: Math.min(w, h) / 2, ry: Math.min(w, h) / 2 });
    set(from, { cx: sx - box.left, cy: sy - box.top });
  }

  function show(li) {
    if (active) active.classList.remove("on");
    active = li;
    li.classList.add("on");
    draw();
    svg.classList.add("on");
  }

  function hide(li) {
    if (active !== li) return;
    li.classList.remove("on");
    active = null;
    svg.classList.remove("on");
  }

  for (const li of items) {
    li.addEventListener("mouseenter", () => show(li));
    li.addEventListener("mouseleave", () => { if (document.activeElement !== li) hide(li); });
    li.addEventListener("focus", () => show(li));
    li.addEventListener("blur", () => hide(li));
  }
  window.addEventListener("resize", draw);
  phone.addEventListener("load", draw);
})();
