# Scripts

| Script | What it does |
|---|---|
| `build-manuscript.mjs` | Splits `manuscript/MASTER-MANUSCRIPT.md`, unchanged, into `introduction.md`, the ten chapter files and `conclusion.md`. |
| `build-publications.mjs` | Builds the typographic cover, the PDF and the EPUB from the master manuscript (the PDF and EPUB are made together so they always come from the same text). |
| `build-website-content.mjs` | Web-sized pictures, the sharing image, and `reference/cross-link-registry.md` from `website/content/cross-links.json`. |
| `validate-publications.mjs` | The integrity check: manuscript vs the approved text, chapter files vs master, PDF and EPUB text vs manuscript word for word, EPUB packaging. |
| `lib/manuscript.mjs` | Reads the manuscript's Markdown into chapters and blocks. Shared with the website. |
| `lib/render.mjs` | Lays the manuscript out as HTML. Shared by the PDF, the EPUB and the website. |
