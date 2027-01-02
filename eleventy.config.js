export default function (eleventyConfig) {
  // Files copied to the site as they are.
  for (const path of ["src/site.css", "src/mark.png", "src/icons", "src/favicon.ico",
    "src/favicon.png", "src/apple-touch-icon.png", "CNAME",
    "src/assets", "src/carnet/notebook/*.{jpg,jpeg,png,webp}",
    "src/carnet/*.{css,js,png,jpg,webp}", "src/carnet/videos", "src/carnet/posters",
    "src/carnet/tools", "src/carnet/swatches", "src/carnet/mess",
    "src/iterum/*.{css,js,png,webp}",
    "src/floodfill/*.{css,js,png,webp}", "src/floodfill/tools"]) {
    eleventyConfig.addPassthroughCopy(path);
  }

  // A note with `draft: true` shows while you preview locally,
  // and is left out of the published site.
  eleventyConfig.addPreprocessor("drafts", "*", (data) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === "build") return false;
  });

  // "24 Dec 2026"
  eleventyConfig.addFilter("day", (date) =>
    new Date(date).toLocaleDateString("en-GB", {
      day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
    }));
  // "2026-12-24", for <time datetime>
  eleventyConfig.addFilter("isoDay", (date) => new Date(date).toISOString().slice(0, 10));

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
