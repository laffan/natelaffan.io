// Floodfill page: the separations demo (film modes, and a film picked to
// show its screen on the print) and the pattern-repeat demo.
(() => {
  // Segmented buttons: set data-<key> on the container to the pressed value.
  function segmented(root, key, onChange) {
    const buttons = [...root.querySelectorAll(`.modes button[data-${key}]`)];
    function pick(btn, focus) {
      buttons.forEach((b) => {
        const on = b === btn;
        b.setAttribute("aria-checked", on);
        b.tabIndex = on ? 0 : -1;
      });
      root.dataset[key] = btn.dataset[key];
      if (focus) btn.focus();
      if (onChange) onChange(btn.dataset[key]);
    }
    buttons.forEach((b, i) => {
      b.addEventListener("click", () => pick(b));
      b.addEventListener("keydown", (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        pick(buttons[(i + step + buttons.length) % buttons.length], true);
      });
    });
    const first = buttons.find((b) => b.getAttribute("aria-checked") === "true") || buttons[0];
    if (first) pick(first);
  }

  // Separations ----------------------------------------------------------
  const seps = document.querySelector(".seps");
  if (seps) {
    segmented(seps, "mode");
    const films = [...seps.querySelectorAll(".film")];
    let pinned = null; // a film tapped stays picked until tapped again
    const show = (n) => {
      if (n) seps.dataset.focus = n; else delete seps.dataset.focus;
      films.forEach((f) => f.classList.toggle("on", f.dataset.screen === n));
    };
    films.forEach((f) => {
      f.setAttribute("aria-pressed", "false");
      f.addEventListener("mouseenter", () => { if (!pinned) show(f.dataset.screen); });
      f.addEventListener("mouseleave", () => { if (!pinned) show(null); });
      f.addEventListener("click", () => {
        pinned = pinned === f ? null : f;
        films.forEach((g) => g.setAttribute("aria-pressed", g === pinned));
        show(pinned ? pinned.dataset.screen : null);
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && pinned) { pinned = null; films.forEach((g) => g.setAttribute("aria-pressed", false)); show(null); }
    });
  }

  // Repeats --------------------------------------------------------------
  const repeat = document.querySelector(".repeat");
  if (repeat) {
    const NS = "http://www.w3.org/2000/svg";
    const W = 600, H = 360, T = 80;
    const copies = repeat.querySelector(".copies");
    const frame = repeat.querySelector(".tile-frame");
    const caption = repeat.querySelector(".repeat-caption");
    const captions = {
      grid: "Grid: side by side, in rows and columns.",
      brick: "Brick: each row offset by half a tile.",
      half: "Half Drop: each column offset by half a tile.",
      mirror: "Mirror: each copy the mirror image of its neighbours.",
      radial: "Radial: copies turned about the page's middle, 2 to 24 of them. Here, 12.",
    };
    const add = (transform) => {
      const u = document.createElementNS(NS, "use");
      u.setAttribute("href", "#ff-motif");
      u.setAttribute("transform", transform);
      copies.appendChild(u);
    };
    // The tile drawn in, outlined as the app outlines it.
    const tileX = 2 * T, tileY = 2 * T; // an even row and column, so no mode shifts it

    function draw(mode) {
      copies.replaceChildren();
      frame.removeAttribute("transform");
      if (mode === "radial") {
        const n = 12, cx = W / 2, cy = H / 2;
        for (let k = 0; k < n; k++) {
          add(`rotate(${(360 / n) * k} ${cx} ${cy}) translate(${cx - T / 2} ${cy - T - 46})`);
        }
        frame.setAttribute("x", cx - T / 2);
        frame.setAttribute("y", cy - T - 46);
      } else {
        for (let i = -1; i <= W / T + 1; i++) {
          for (let j = -1; j <= H / T + 1; j++) {
            let x = i * T, y = j * T;
            if (mode === "brick" && (j & 1)) x += T / 2;
            if (mode === "half" && (i & 1)) y += T / 2;
            let t = `translate(${x} ${y})`;
            if (mode === "mirror") {
              const sx = (i & 1) ? -1 : 1, sy = (j & 1) ? -1 : 1;
              t += ` translate(${T / 2} ${T / 2}) scale(${sx} ${sy}) translate(${-T / 2} ${-T / 2})`;
            }
            add(t);
          }
        }
        frame.setAttribute("x", tileX);
        frame.setAttribute("y", tileY);
      }
      if (caption) caption.textContent = captions[mode] || "";
    }
    segmented(repeat, "repeat", draw);
  }
})();
