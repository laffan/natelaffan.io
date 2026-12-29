// Feature switcher for app pages: a list of feature buttons beside one
// video. Each button carries data-clip (the clip's file name without
// extension) and data-caption. Clips live in videos/<clip>.mp4 and their
// first frames in posters/<clip>.jpg, next to the page.
(() => {
  const tabs = [...document.querySelectorAll(".feature-list button")];
  const video = document.getElementById("feature-video");
  const caption = document.getElementById("feature-caption");
  if (!tabs.length || !video) return;
  // While a clip isn't there yet, its frame says so.
  const frame = video.closest(".frame");
  video.addEventListener("error", () => frame && frame.classList.add("missing"));
  video.addEventListener("loadeddata", () => frame && frame.classList.remove("missing"));

  function show(tab, { focus = false, scroll = false } = {}) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
    });
    const clip = tab.dataset.clip;
    video.poster = `posters/${clip}.jpg`;
    video.src = `videos/${clip}.mp4`;
    video.play().catch(() => {}); // autoplay can be refused; the poster stays
    if (caption) caption.textContent = tab.dataset.caption || "";
    if (focus) tab.focus();
    if (focus || scroll) tab.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => show(tab, { scroll: true }));
    tab.addEventListener("keydown", (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      show(tabs[(i + step + tabs.length) % tabs.length], { focus: true });
    });
  });

  show(tabs[0]);
})();
