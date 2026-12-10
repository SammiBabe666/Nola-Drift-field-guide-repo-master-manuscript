# Contributing to the Field Guide

The Field Guide is Nola Drift's writing. These rules keep its language intact as it grows.

## The words

- Edit only `manuscript/MASTER-MANUSCRIPT.md`. The chapter files are generated from it.
- Never paraphrase, shorten, modernize or "tidy" existing passages. A layout change is fine;
  a word change needs the author's approval and a new edition.
- New ideas start in `proposals/`, clearly separate from the canon, until approved.
- Symbolic meanings are artistic associations, not claims about the supernatural. Don't
  present them as fact, and don't add doctrine.
- Keep new entries consistent with `reference/terminology.md` and `reference/symbolism.md`:
  add meanings, don't contradict the existing ones.

## Before you commit

```sh
npm run build
npm run validate
```

Both must pass. Commit the regenerated chapter files and registry with your change.

## Commits

One change per commit, with a message that says what changed in the guide
("Add The Lantern to the symbols", "Fix chapter heading spacing in the PDF").

## Website links

Website-only links go in `website/content/cross-links.json`, never in the manuscript.
Only link pages that exist. The website's build checks every internal link.
