// Iterum: the features beside the phone. Hovering one, focusing it or
// tapping it draws a line from it to where it is on the screen. Each
// feature's place is its data-x / data-y, a percentage of the picture.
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
    // The line stops at the ring's edge, so it doesn't cross the icon.
    const r = parseFloat(to.getAttribute("r")) || 0;
    const len = Math.hypot(tx - sx, ty - sy) || 1;
    const ex = tx - (tx - sx) * r / len, ey = ty - (ty - sy) * r / len;
    set(line, { x1: sx - box.left, y1: sy - box.top, x2: ex - box.left, y2: ey - box.top });
    set(from, { cx: sx - box.left, cy: sy - box.top });
    set(to, { cx: tx - box.left, cy: ty - box.top });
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
