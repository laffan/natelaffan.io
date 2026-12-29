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

- **Feature clips:** the list of features beside the video is in `src/carnet/index.njk`; each button names its clip with `data-clip`. Save the clips as `src/carnet/videos/<clip>.mp4` and their first frames as `src/carnet/posters/<clip>.jpg` (for example `videos/wet-ink.mp4` and `posters/wet-ink.jpg`). A feature without its clip shows "Clip to come".
- **Notebook pages:** put the pages in `src/carnet/notebook/`, named so they sort in reading order: `01.jpg`, `02.jpg`, `03.jpg` and so on (JPEG, PNG or WebP, all one size). `01` is the first right-hand page, then `02` and `03` face each other. The notebook takes its shape, and which of Carnet's covers it wears, from the first page. Until there are pages, it shows blank dot paper.

## Preview a branch

The repository is also connected to Vercel (project `natelaffan-io`). Every branch you push, other than `main`, gets its own preview at:

```
https://natelaffan-io-git-BRANCH-nates-projects-1540293e.vercel.app
```

with `BRANCH` replaced by the branch name. Each push to that branch updates it. Previews are only visible while you're signed in to Vercel. The live site at natelaffan.io is still built and served by GitHub Pages from `main`; merge a branch into `main` to publish it.
