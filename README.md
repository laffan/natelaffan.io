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
