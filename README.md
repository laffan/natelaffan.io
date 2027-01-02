# natelaffan.io

The site is built with [11ty](https://www.11ty.dev/) from `src/`, and every push to `main` builds and deploys it to GitHub Pages.

## Add a note

Make a Markdown file in `src/notes/`, named with the date first:

```
src/notes/2026-12-24-my-note.md
```

```
---
title: My note
---
The note, in Markdown.
```

The date in the file name is the note's date, and the rest of the name is its address: `natelaffan.io/notes/my-note/`. Add `draft: true` under the title to keep a note off the live site; drafts still show when you preview locally.

## Preview locally

```
npm install
npm start
```

Then open http://localhost:8080.

## The Carnet page

The Carnet page is `src/carnet/index.njk`, at `natelaffan.io/carnet/`. It uses the app-page styles from the apps site (`src/assets/app-page/`).

- **Feature clips:** the list of features beside the video is in `src/carnet/index.njk`; each button names its clip with `data-clip`. Save the clips as `src/carnet/videos/<clip>.mp4` and their first frames as `src/carnet/posters/<clip>.jpg` (for example `videos/mixable-ink.mp4` and `posters/mixable-ink.jpg`). A feature without its clip shows "Clip to come".
- **Notebook spreads:** put the notebook's spreads in `src/carnet/notebook/`, one picture to a spread with both pages side by side, as Carnet exports an open notebook page. Name them so they sort in reading order: `01.jpg`, `02.jpg`, `03.jpg` and so on (JPEG, PNG or WebP, all one size). Open, the notebook looks as it does in Carnet: rounded corners, the fold, and the cover's leather round the spread, drawn with Carnet's own recipe. The first spread sets its shape and which of Carnet's covers it wears. Until there are spreads, it shows blank dot paper.
- **Tools, swatches and demos:** the tool pictures in `src/carnet/tools/` are the app's own sidebar art (`Carnet/Assets.xcassets/Tools` in the carnet repo), with the tips tinted in the icon's paints. The swatches in `src/carnet/swatches/` are crops of the engine's test renders in the carnet repo's `docs/harness/`; `piece.png` is the wet paint the scissors demo copies. `python3 tools/carnet-page-art.py /path/to/carnet` makes them all again from a clone of the carnet repo. The scissors and guides demos are drawn by `src/carnet/carnet.js`.
- **The sketchbook mess:** the page's paper, tape, torn edges, splats and handwritten notes are in `src/carnet/sketchbook.css`. The splats, the torn edge and the heading swipe are SVG shapes in `src/carnet/mess/`, made by `tools/carnet-page-mess.py`; run it again for new ones. The notebook's arrows are `mess/arrow.svg`, drawn by hand.

## The Floodfill page

The Floodfill page is `src/floodfill/index.njk`, at `natelaffan.io/floodfill/`, on the same app-page styles, restyled for screen printers in `src/floodfill/style.css`.

- **Separations demo:** the poster's four color groups are the `<g id="ff-g1">` … `<g id="ff-g4">` shapes near the top of the page, in print order; their names and colors are in the page's front matter (`screens`). The films for each export mode are drawn from the same shapes.
- **Tool pictures:** `src/floodfill/tools/` holds the app's own tool art from the floodfill repo (`Floodfill/Assets.xcassets/Tools`), with the tips tinted in the page's inks.
- **Repeats demo:** `src/floodfill/floodfill.js` draws the tile `#ff-motif` in each repeat.

## Propose content changes (Static Tweaker)

On a preview (any `*.vercel.app` address) or at http://localhost:8080, every page has [Static Tweaker](https://github.com/laffan/static-tweaker)'s box in the corner. It does nothing on natelaffan.io itself.

1. Press **Edit** (or Alt+E), click any text and change it. Cmd/Ctrl+B, I and U format it, and list items can be dragged into a new order.
2. Changes are kept in the browser and logged in the box, for every page. Press **Copy** to copy the log.
3. Paste the log into a file, or straight into a chat with Claude, and apply it to the sources:

```
python3 tools/apply-tweaks.py edits.txt --dry-run
python3 tools/apply-tweaks.py edits.txt
```

`tools/apply-tweaks.py` finds each page's 11ty source (and the layouts in `src/_includes`, where the header lives) and writes the edits there with Static Tweaker's own `apply.py`. Review `git diff`, then commit to the branch. The script is `src/assets/dev/static-tweaker.js`; the script tag is in `src/_includes/base.njk`, `src/carnet/index.njk`, `src/iterum/index.njk`, `src/floodfill/index.njk` and the two privacy pages.

## Preview a branch

The repository is also connected to Vercel (project `natelaffan-io`). Every branch you push, other than `main`, gets its own preview at:

```
https://natelaffan-io-git-BRANCH-nates-projects-1540293e.vercel.app
```

with `BRANCH` replaced by the branch name. Each push to that branch updates it. Previews are only visible while you're signed in to Vercel. The live site at natelaffan.io is still built and served by GitHub Pages from `main`; merge a branch into `main` to publish it.
