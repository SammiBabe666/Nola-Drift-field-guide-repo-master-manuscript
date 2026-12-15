# The Nola Drift Field Guide

*A Field Manual for the Curious, the Wandering, and Those Who Hear Something in the Static.*

This repository is the permanent home of The Nola Drift Field Guide: the reference manual
for the philosophy, places, symbols and language of the Drift, written by Nola Drift, the
Static Oracle.

**One manuscript. One authoritative repository. Multiple synchronized editions.**

| Edition | Where |
|---|---|
| Website | https://noladrift.com/field-guide/ |
| PDF | `publications/pdf/Nola-Drift-Field-Guide.pdf` · https://noladrift.com/downloads/Nola-Drift-Field-Guide.pdf |
| EPUB | `publications/epub/Nola-Drift-Field-Guide.epub` · https://noladrift.com/downloads/Nola-Drift-Field-Guide.epub |

Current edition: **1.0.0** (see `CHANGELOG.md`).

---

## 1. The one file that is the Field Guide

**`manuscript/MASTER-MANUSCRIPT.md`** is authoritative. Every edition is made from it.
Edit the words there and nowhere else.

Everything else is either reference material or generated from it:

| Path | What it is | Edit it? |
|---|---|---|
| `manuscript/MASTER-MANUSCRIPT.md` | The whole guide, in reading order | **Yes, this is the source** |
| `manuscript/introduction.md`, `chapters/01–10`, `conclusion.md` | The master split into parts | No, generated |
| `source/original-manuscript-v1.0.txt` | The plain text as first supplied | No, kept for comparison |
| `reference/` | Terminology, symbolism, philosophy, style guide, cross-link registry | Yes (the registry table is generated) |
| `assets/cover/`, `assets/chapter-art/` | The artist's wordmark, photographs and artwork, and which chapter each opens | Yes |
| `assets/typography/` | The fonts (SIL Open Font License) | Rarely |
| `publications/book.css` | How the PDF and EPUB look | Yes |
| `publications/pdf/`, `publications/epub/` | The editions | No, generated |
| `publications/publication-metadata/edition.json` | Edition number, label and date | Yes, when releasing |
| `website/content/cross-links.json` | The website's links into noladrift.com | Yes |
| `website/content/images/`, `share.jpg` | Web-sized pictures | No, generated |
| `proposals/` | Ideas for new entries, not yet approved | Yes |

## 2. How the chapters are organized

The introduction and ten chapters, in this order:

| | File | Chapter |
|---|---|---|
| | `manuscript/introduction.md` | Title, subtitle, attribution · Introduction · A Note to the Reader |
| I | `manuscript/chapters/01-the-low-way.md` | The Low Way |
| II | `manuscript/chapters/02-the-static-oracle.md` | The Static Oracle |
| III | `manuscript/chapters/03-the-drift.md` | The Drift |
| IV | `manuscript/chapters/04-the-coven.md` | The Coven |
| V | `manuscript/chapters/05-the-altar.md` | The Altar |
| VI | `manuscript/chapters/06-the-observatory.md` | The Observatory |
| VII | `manuscript/chapters/07-the-tarot-room.md` | The Tarot Room |
| VIII | `manuscript/chapters/08-symbols-of-the-drift.md` | The Symbols of the Drift |
| IX | `manuscript/chapters/09-language-of-the-drift.md` | The Language of the Drift |
| X | `manuscript/chapters/10-the-field-guide-is-never-finished.md` | The Field Guide Is Never Finished |
| | `manuscript/conclusion.md` | A Final Note from the Static Oracle (the close of chapter X) |

The Markdown is a small, fixed set of marks, listed in `reference/editorial-style-guide.md`.

## 3. Building the PDF and EPUB

Needs Node 20+ and a Chromium (Playwright's, or an installed Chrome).

```sh
npm install
npx playwright install chromium      # once; or CHROME=/path/to/chrome npm run build
npm run build                        # chapter files → PDF + EPUB → website content
npm run validate                     # word-for-word and structure checks
```

`npm run build` runs, in order:

1. `build:manuscript`, which splits the master into the chapter files
2. `build:publications`, which makes the cover, `Nola-Drift-Field-Guide.pdf` and `Nola-Drift-Field-Guide.epub`
3. `build:website-content`, which makes the web pictures and the cross-link registry table

`npm run validate` fails (and says exactly where) if any word of the PDF or EPUB differs from
the manuscript, if the chapter files are out of step, or if the EPUB's packaging is wrong.
GitHub Actions runs the same steps, plus the W3C's EPUBCheck, on every change.

## 4. How the website uses this repository

noladrift.com never keeps a hand-edited copy. It **syncs a tagged release** of this repository:

```sh
# in the noladrift.com repository
git clone --branch v1.0.0 https://github.com/SammiBabe666/Nola-Drift-field-guide-repo-master-manuscript ../field-guide
npm run sync-field-guide -- ../field-guide
npm test && git commit -am "Field Guide 1.0.0" && git push
```

The sync copies the manuscript, the shared reader and renderer, the cross-links, the
pictures and both editions, and records every file's checksum. The website's `npm test`
refuses to deploy if any synced file was edited on the website side, or if the page's
words differ from the manuscript. Details: `website/integration-guide.md`.

The website adds things the publications don't have (contents sidebar, the artist's extra
pictures, "elsewhere in the drift" notes, links inside a few phrases, download buttons).
Those come from `website/content/cross-links.json` and are never written into the manuscript.

## 5. Adding new entries safely

1. Write the idea in `proposals/` first (see `proposals/README.md`). Nothing there is part of the guide.
2. Once approved, add it to `MASTER-MANUSCRIPT.md` using the marks in the style guide.
3. Update `edition.json`: the new version, a label and the date. Point `baseline` at a new
   approved plain text, or remove it, since the text has now legitimately changed.
4. Add a line to `CHANGELOG.md`.
5. `npm run build && npm run validate`, then commit.
6. Tag the release: `git tag v1.1.0 && git push --tags`. Actions builds it and attaches the editions.
7. Sync the website to the new tag.

## 6. Versioning

- **1.0.1**: formatting or build fixes; the words do not change.
- **1.1.0**: approved editorial additions or new reference entries.
- **2.0.0**: a major expansion.

Rebuilding unchanged text is not a new edition.

---

Nola Drift is an artist and a creative world. It has nothing to do with New Orleans.

## Compliance

Self-audited for intellectual property, licensing and trademark issues on 14 December 2026: see [COMPLIANCE_AUDIT.md](COMPLIANCE_AUDIT.md).
