// Carnet page: the paper demo. Two rows of buttons pick a tool and a paper;
// the sheet shows that stroke, from src/carnet/swatches/paper-<paper>-<tool>.webp.
(() => {
  const demo = document.querySelector(".paper-demo");
  if (!demo) return;
  const img = demo.querySelector(".paper-sheet img");
  const cap = demo.querySelector(".paper-sheet figcaption");
  const name = (attr) => demo.querySelector(`[data-${attr}][aria-checked="true"]`).textContent;

  // Fetch every stroke up front, so a change shows at once.
  for (const p of ["smooth", "graph", "coldpress"])
    for (const t of ["pencil", "ink", "ink50", "ink100"]) new Image().src = `/carnet/swatches/paper-${p}-${t}.webp`;

  function show() {
    const { tool, paper } = demo.dataset;
    img.src = `/carnet/swatches/paper-${paper}-${tool}.webp`;
    img.alt = `A stroke of ${name("tool").toLowerCase()} on ${name("paper").toLowerCase()} paper`;
    cap.textContent = `${name("tool")} on ${name("paper").toLowerCase()}`;
  }

  demo.querySelectorAll(".modes").forEach((group) => {
    const buttons = [...group.querySelectorAll("button")];
    const key = buttons[0].dataset.tool ? "tool" : "paper";
    const pick = (b) => {
      buttons.forEach((x) => x.setAttribute("aria-checked", String(x === b)));
      demo.dataset[key] = b.dataset[key];
      show();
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
  });
  show();
})();
