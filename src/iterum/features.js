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

  // Phones: a red dot on the screen for each feature, sitting on the middle
  // of its outline's top edge (or at data-dot-y, a percentage of the
  // picture's height, where dots would crowd). Tapping one shows the feature's name and line in a
  // bubble above it, with the outline round the control; tapping it again,
  // or anywhere else, closes it. The dots and bubble are hidden on wider
  // screens by style.css, so this only matters at 900px or less.
  const frame = section.querySelector(".mockup-frame");
  if (!frame) return;
  const area = document.createElement("div");
  area.className = "mockup-area";
  area.setAttribute("aria-hidden", "true");
  const tip = document.createElement("div");
  tip.className = "mockup-tip";
  tip.setAttribute("aria-live", "polite");
  frame.append(area);
  let open = null;

  const dots = items.map((li) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "mockup-dot";
    const x = parseFloat(li.dataset.x), y = parseFloat(li.dataset.y);
    const h = parseFloat(li.dataset.h || 0);
    dot.style.left = x + "%";
    dot.style.top = (li.dataset.dotY ? parseFloat(li.dataset.dotY) : y - h / 2) + "%";
    dot.setAttribute("aria-label", (li.querySelector("strong") || li).textContent.trim());
    dot.setAttribute("aria-expanded", "false");
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      if (open && open.dot === dot) close(); else openDot(dot, li);
    });
    frame.append(dot);
    return dot;
  });
  frame.append(tip);

  function place() {
    if (!open) return;
    const fw = frame.clientWidth;
    const f = frame.getBoundingClientRect(), d = open.dot.getBoundingClientRect();
    const dx = d.left + d.width / 2 - f.left;
    const tw = tip.offsetWidth;
    const left = Math.max(0, Math.min(fw - tw, dx - tw / 2));
    tip.style.left = left + "px";
    tip.style.top = (d.top - f.top - 10 - tip.offsetHeight) + "px";
    tip.style.setProperty("--arrow-x", (dx - left) + "px");
    const w = parseFloat(open.li.dataset.w || 0), h = parseFloat(open.li.dataset.h || 0);
    area.style.borderRadius = Math.min(w * fw, h * frame.clientHeight) / 200 + "px";
  }

  function openDot(dot, li) {
    if (open) open.dot.setAttribute("aria-expanded", "false");
    open = { dot, li };
    dot.setAttribute("aria-expanded", "true");
    for (const d of dots) d.classList.toggle("on", d === dot);
    section.classList.add("toured"); // the dots stop pulsing once one is tapped
    tip.innerHTML = li.innerHTML;
    const w = parseFloat(li.dataset.w || 0), h = parseFloat(li.dataset.h || 0);
    Object.assign(area.style, {
      left: (parseFloat(li.dataset.x) - w / 2) + "%", top: (parseFloat(li.dataset.y) - h / 2) + "%",
      width: w + "%", height: h + "%",
    });
    frame.classList.add("tip-on");
    place();
  }

  function close() {
    if (!open) return;
    open.dot.setAttribute("aria-expanded", "false");
    open.dot.classList.remove("on");
    open = null;
    frame.classList.remove("tip-on");
  }

  document.addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  window.addEventListener("resize", () => {
    if (open && !frame.querySelector(".mockup-dot").offsetParent) close(); // went wide
    else place();
  });
})();
