# Website integration

How noladrift.com presents the Field Guide, and how a new edition reaches it.

## What the site shows

- **Address:** https://noladrift.com/field-guide/
- **Menu:** *Explore the Drift → The Field Guide* (first item). The group is a disclosure
  button (`<details>`), so it opens by click, tap, Enter or Space, needs no hover, works
  without JavaScript and is announced as expandable.
- **The page:** the wordmark cover, the title block, a contents list (a sticky sidebar on wide
  screens, a folded strip on phones), the introduction and ten chapters with the artist's
  pictures, "elsewhere in the drift" notes, a few in-text links, and a download card for
  the PDF and EPUB.
- **Downloads:** `/downloads/Nola-Drift-Field-Guide.pdf` and `/downloads/Nola-Drift-Field-Guide.epub`,
  hosted on the site itself (GitHub Pages serves them as `application/pdf` and `application/epub+zip`).

## Where things live in the website repository

| noladrift.com path | Comes from (this repository) |
|---|---|
| `src/content/field-guide/MASTER-MANUSCRIPT.md` | `manuscript/MASTER-MANUSCRIPT.md` |
| `src/field-guide/manuscript.mjs`, `render.mjs` | `scripts/lib/` |
| `src/content/field-guide/cross-links.json` | `website/content/cross-links.json` |
| `src/content/field-guide/art.json`, `image-sizes.json`, `edition.json` | `assets/chapter-art/art.json`, `website/content/images/sizes.json`, `publications/publication-metadata/edition.json` |
| `public/images/field-guide/` | `website/content/images/`, `website/content/share.jpg` |
| `public/downloads/Nola-Drift-Field-Guide.*` | `publications/pdf/`, `publications/epub/` |
| `src/content/field-guide/SOURCE.json` | written by the sync: edition, tag, commit, checksums |
| `src/field-guide.mjs` | the website's own page layout (not synced) |

## Publishing a new edition to the website

Use a **tagged release**, never an unpinned branch:

```sh
# 1. in this repository, after the edition is approved and validated
git tag v1.1.0 && git push --tags        # Actions builds, validates, attaches the editions

# 2. in the noladrift.com repository
git clone --branch v1.1.0 https://github.com/SammiBabe666/Nola-Drift-field-guide-repo-master-manuscript ../field-guide
npm run sync-field-guide -- ../field-guide
npm test                                  # checksums + word-for-word page check + links
git add -A && git commit -m "Field Guide 1.1.0" && git push   # the site deploys itself
```

Nothing is published automatically: syncing is a deliberate step, so an unfinished
manuscript can never reach the live site by accident. No credentials are shared between
the two repositories.

## What the website's `npm test` checks

- every synced file still matches the checksum recorded at sync (no edits on the website side);
- the page's text, with the website-only parts set aside, is the manuscript word for word;
- all ten chapters and the introduction are on the page and in its contents;
- every cross-link leads to an existing page, and its `#anchor` exists there;
- both downloads exist and are a real PDF and a real EPUB.
