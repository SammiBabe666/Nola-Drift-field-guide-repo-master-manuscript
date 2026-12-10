# Editorial style guide

## Content preservation (the first rule)

The manuscript is Nola Drift's writing. Its words are not edited for style, length,
modern usage or consistency. Formatting may change; wording may not, except by the author's
own approval, recorded as a new edition in `CHANGELOG.md`. `npm run validate` compares
every edition with the manuscript word for word, and the manuscript with the approved
plain text (`edition.json` → `baseline`).

Things that count as wording: every word, number, apostrophe (’), dash (— and –), comma,
full stop and capital letter. Things that count as formatting: headings, bold, italics,
lists, spacing, page breaks, line length.

## The voice

Gothic but welcoming. Mystical but understandable. Poetic without becoming obscure.
Philosophical without becoming preachy. Dark without being hopeless. Personal without
excluding visitors. Mysterious without sacrificing clarity.

- Short declarative lines carry weight; a single-sentence paragraph is a beat, not a mistake.
- Second person ("you") for invitations; never commands that demand belief.
- No generic occult-encyclopedia content, no invented doctrine, no supernatural claims as fact.
- Nola Drift is not New Orleans.

## The Markdown in MASTER-MANUSCRIPT.md

The reader (`scripts/lib/manuscript.mjs`) understands exactly these marks, and refuses anything else:

| Mark | Meaning | Example |
|---|---|---|
| `# …` | The book's title (first line only) | `# THE NOLA DRIFT FIELD GUIDE` |
| `*…*` right after `#` or `##` | Subtitle | `*The Philosophy of the Drift*` |
| a plain line after the subtitle at the top | Attribution | `Compiled within the Drift. …` |
| `## INTRODUCTION`, `## I. …` to `## X. …` | Chapter (Roman numeral, full stop, capitals) | `## V. THE ALTAR` |
| `**Classification:** …` / `**Domain:** …` first in a chapter | The chapter's specimen label | |
| `### …` | Section | `### The Ritual of Creation` |
| `#### …` | Entry or tenet | `#### 1. Darkness Is Not the Enemy` |
| `##### …` | Sub-entry | `##### Cups — The Element of Water` |
| `**Term:** text` | A term and its meaning (glossary, elements, readings) | `**An Offering:** Something shared…` |
| `* …` | List item | |
| `> **Field Note:** …` | The chapter's field note | |
| `— Name` | A signature | `— Nola Drift, The Static Oracle` |
| `---` | Divider between chapters (⸻ in the original) | |

Chapter X ends with `### A FINAL NOTE FROM THE STATIC ORACLE`; everything after it is
the closing note (generated as `conclusion.md`).

## Layout across editions

- Chapter headings keep the manuscript's capitals. Navigation (contents, bookmarks) may show
  them in title case; that is labelling, not the text.
- Every chapter opens with its number, title, subtitle and (where present) Classification and Domain.
- Field notes are set apart; the final note is set as a letter, signed.
- Pictures are the artist's own (`assets/chapter-art/art.json`), with full alt text and no captions,
  so the manuscript stays the only text.
- The PDF and EPUB carry no website links, navigation or buttons. The website's additions
  (contents, notes, links, downloads) are marked `data-web` and come from `website/content/`.

## Typography

IM Fell for reading text, IM Fell SC for headings and labels, Grenze Gotisch only where the
blackletter wordmark is meant (never for body text). Charcoal and near-black, muted silver,
aged parchment (#e4d9c2) for headings on dark, muted violet (#5b4a78 on paper, #9d8cc0 on dark)
for the apparatus.
