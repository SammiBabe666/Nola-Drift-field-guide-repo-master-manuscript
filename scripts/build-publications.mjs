// Build the two reading editions from manuscript/MASTER-MANUSCRIPT.md:
//   publications/pdf/Nola-Drift-Field-Guide.pdf
//   publications/epub/Nola-Drift-Field-Guide.epub
//   assets/cover/field-guide-cover.jpg   (typographic cover, used by both)
//
//   npm run build:publications
//
// Needs the dev dependencies (npm ci) and a Chromium: `npx playwright install chromium`
// once, or point CHROME at an installed Chrome. The editions are plain reading
// editions: no website navigation, no website cross-links, no buttons.

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import JSZip from 'jszip';
import { chromium } from 'playwright';
import { PDFDocument, PDFName, PDFHexString } from 'pdf-lib';
import { parseManuscript } from './lib/manuscript.mjs';
import { renderChapter, renderTitleBlock, renderArt, contents, titleCase, esc } from './lib/render.mjs';

const root = new URL('..', import.meta.url).pathname;
const edition = JSON.parse(readFileSync(join(root, 'publications/publication-metadata/edition.json'), 'utf8'));
const book = parseManuscript(readFileSync(join(root, 'manuscript/MASTER-MANUSCRIPT.md'), 'utf8'));
const work = join(root, '.build');
for (const d of ['pdf', 'epub', 'publication-metadata'].map((x) => join(root, 'publications', x)).concat([join(work, 'fonts'), join(root, 'assets/cover')])) mkdirSync(d, { recursive: true });

const TITLE = 'The Nola Drift Field Guide';
const ART = JSON.parse(readFileSync(join(root, 'assets/chapter-art/art.json'), 'utf8'));
const artFor = (id) => ART.chapters[id]?.book;
for (const a of Object.values(ART.chapters)) copyFileSync(join(root, 'assets/chapter-art', a.book.file), join(work, a.book.file));
copyFileSync(join(root, ART.cover.file), join(work, 'wordmark.jpg'));
const AUTHOR = 'Nola Drift';
const YEAR = edition.date.slice(0, 4);
const FONTS = ['grenze-gotisch.woff', 'fell-roman.woff', 'fell-italic.woff', 'fell-sc.woff'];
for (const f of FONTS) copyFileSync(join(root, 'assets/typography', f), join(work, 'fonts', f));
copyFileSync(join(root, 'publications/book.css'), join(work, 'book.css'));

// Front and back matter: the only words in the editions that are not the manuscript.
// Written to publication-metadata so the integrity check can set them aside.
const toc = contents(book);
const tocLabel = (c) => (c.roman ? `${c.roman}. ${titleCase(c.title)}` : titleCase(c.title));
const colophonLines = [
  `${TITLE}.`,
  `Edition ${edition.version}, ${edition.label}.`,
  `© ${YEAR} Nola Drift · noladrift.com`,
  'Set in IM Fell, with Grenze Gotisch on the cover; both under the SIL Open Font License.',
];
const contentsHtml = (href) => `<nav class="contents" aria-labelledby="contents-h"><h2 id="contents-h">Contents</h2><ol class="toc-list">${toc.map((c) => `<li><a href="${href(c)}">${c.roman ? `<span class="r">${c.roman}.</span>` : '<span class="r"></span>'}${esc(titleCase(c.title))}</a></li>`).join('')}</ol></nav>`;
const colophonHtml = `<section class="colophon" aria-label="Colophon"><h2>Colophon</h2>${colophonLines.map((l) => `<p>${esc(l)}</p>`).join('')}</section>`;
writeFileSync(join(root, 'publications/publication-metadata/front-back-matter.json'), JSON.stringify({ contents: ['Contents', ...toc.map((c) => (c.roman ? `${c.roman}. ` : '') + titleCase(c.title))], colophon: ['Colophon', ...colophonLines] }, null, 2) + '\n');

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage();

// ── Cover: type only, on charcoal ─────────────────────────────
const coverJpg = join(root, 'assets/cover/field-guide-cover.jpg');
{
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: "IM Fell SC"; src: url("fonts/fell-sc.woff"); }
  @font-face { font-family: "IM Fell"; font-style: italic; src: url("fonts/fell-italic.woff"); }
  html, body { margin: 0; width: 1600px; height: 2400px; background: #121015; overflow: hidden; }
  img { display: block; width: 1600px; height: 1600px; }
  .t { height: 800px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; color: #e9dfc9; border-top: 6px solid #3a2b56; }
  h1 { font-family: "IM Fell SC"; font-weight: normal; font-size: 150px; letter-spacing: .08em; line-height: 1; margin: 0; }
  .sub { font-family: "IM Fell"; font-style: italic; font-size: 52px; line-height: 1.35; color: #cfccd8; max-width: 1240px; margin: 50px auto 0; }
  </style></head><body><img src="wordmark.jpg" alt=""><div class="t"><h1>The Field Guide</h1><p class="sub">A Field Manual for the Curious, the Wandering, and Those Who Hear Something in the Static.</p></div></body></html>`;
  writeFileSync(join(work, 'cover.html'), html);
  await page.setViewportSize({ width: 1600, height: 2400 });
  await page.goto(pathToFileURL(join(work, 'cover.html')).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: coverJpg, type: 'jpeg', quality: 88 });
}
copyFileSync(coverJpg, join(work, 'cover.jpg'));

// ── PDF (A5) ──────────────────────────────────────────────────
const pdfFile = join(root, 'publications/pdf/Nola-Drift-Field-Guide.pdf');
{
  const css = `
  @page { size: A5; margin: 18mm 16mm 20mm; @bottom-center { content: counter(page); font-family: "IM Fell", Georgia, serif; font-size: 9pt; color: #6d6878; } }
  @page cover { margin: 0; @bottom-center { content: none; } }
  @page front { @bottom-center { content: none; } }
  body { font-size: 10.5pt; }
  .cover { page: cover; width: 148mm; height: 210mm; }
  .cover img { width: 148mm; height: 210mm; object-fit: cover; display: block; }
  .fg-titleblock, .contents, .colophon { page: front; }
  .fg-titleblock { break-before: page; padding-top: 45mm; }
  .contents, .fg-chapter, .colophon { break-before: page; }
  .colophon { padding-top: 60mm; }
  a { color: inherit; text-decoration: none; }
  .fg-art { margin: 0 0 7mm; text-align: center; break-inside: avoid; }
  .fg-art img { max-width: 100%; max-height: 80mm; }`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${TITLE}</title><link rel="stylesheet" href="book.css"><style>${css}</style></head><body>
<section class="cover"><img src="cover.jpg" alt="${TITLE}, by Nola Drift"></section>
${renderTitleBlock(book)}
${contentsHtml((c) => '#' + c.id)}
${book.chapters.map((c) => renderChapter(c, { headingLevel: 2, art: renderArt(artFor(c.id), artFor(c.id)?.file) })).join('\n')}
${colophonHtml}
</body></html>`;
  writeFileSync(join(work, 'book.html'), html);
  await page.goto(pathToFileURL(join(work, 'book.html')).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: pdfFile, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
  const pdf = await PDFDocument.load(readFileSync(pdfFile));
  // Chrome builds bookmarks from the headings but runs wrapped lines together
  // ("FIELDGUIDE") and repeats styled parts. Put back each heading's own text,
  // in document order (the outline follows the same order).
  const headingTexts = [...html.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => m[2].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim());
  {
    const ctx = pdf.context;
    const outlines = pdf.catalog.lookup(PDFName.of('Outlines'));
    let k = 0;
    const walk = (ref) => {
      while (ref) {
        const item = ctx.lookup(ref);
        if (k >= headingTexts.length) throw new Error('more bookmarks than headings');
        item.set(PDFName.of('Title'), PDFHexString.fromText(headingTexts[k++]));
        const first = item.get(PDFName.of('First'));
        if (first) walk(first);
        ref = item.get(PDFName.of('Next'));
      }
    };
    if (outlines) walk(outlines.get(PDFName.of('First')));
    if (k !== headingTexts.length) throw new Error(`bookmarks (${k}) and headings (${headingTexts.length}) differ`);
  }
  const when = new Date(edition.date + 'T12:00:00Z');
  pdf.setTitle(TITLE);
  pdf.setAuthor(AUTHOR);
  pdf.setSubject(book.subtitle);
  pdf.setKeywords(['Nola Drift', 'The Static Oracle', 'The Low Way', 'The Drift', 'field guide']);
  pdf.setCreator(AUTHOR);
  pdf.setProducer(`${AUTHOR} · noladrift.com`);
  pdf.setLanguage('en');
  pdf.setCreationDate(when);
  pdf.setModificationDate(when);
  writeFileSync(pdfFile, await pdf.save());
}
await browser.close();

// ── EPUB 3 ────────────────────────────────────────────────────
const epubFile = join(root, 'publications/epub/Nola-Drift-Field-Guide.epub');
{
  const xhtml = (s) => s.replace(/<(img|hr|br)((?:[^>"]|"[^"]*")*?)\s*\/?>/g, '<$1$2/>');
  const doc = (title, inner, type = '') => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en"><head><meta charset="UTF-8"/><title>${esc(title)}</title><link rel="stylesheet" type="text/css" href="book.css"/></head><body${type ? ` epub:type="${type}"` : ''}>${xhtml(inner)}</body></html>`;
  const files = [
    { id: 'cover', href: 'cover.xhtml', linear: 'no', html: doc(TITLE, `<section epub:type="cover" style="text-align:center;margin:0;padding:0"><img src="cover.jpg" alt="${TITLE}, by Nola Drift" style="max-width:100%;max-height:100vh"/></section>`) },
    { id: 'titlepage', href: 'title.xhtml', html: doc(TITLE, renderTitleBlock(book).replace('<header class="fg-titleblock">', '<header class="fg-titleblock" style="margin-top:20%">'), 'frontmatter') },
    ...book.chapters.map((c) => ({ id: c.id, href: `${c.id}.xhtml`, html: doc(c.roman ? `${c.roman}. ${titleCase(c.title)}` : titleCase(c.title), renderChapter(c, { headingLevel: 1, art: renderArt(artFor(c.id), artFor(c.id)?.file) }), 'bodymatter') })),
    { id: 'colophon', href: 'colophon.xhtml', html: doc('Colophon', colophonHtml, 'backmatter') },
  ];
  const nav = doc('Contents', `<nav epub:type="toc" id="toc">${contentsHtml((c) => `${c.id}.xhtml`).replace(/^<nav[^>]*>|<\/nav>$/g, '')}</nav>
<nav epub:type="landmarks" hidden=""><h2>Guide</h2><ol><li><a epub:type="cover" href="cover.xhtml">Cover</a></li><li><a epub:type="toc" href="nav.xhtml">Contents</a></li><li><a epub:type="bodymatter" href="introduction.xhtml">Introduction</a></li></ol></nav>`);
  const zip = new JSZip();
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
  zip.file('META-INF/container.xml', `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`);
  // Apple Books: use the embedded fonts.
  zip.file('META-INF/com.apple.ibooks.display-options.xml', `<?xml version="1.0" encoding="UTF-8"?>
<display_options><platform name="*"><option name="specified-fonts">true</option></platform></display_options>`);
  for (const f of files) zip.file(`OEBPS/${f.href}`, f.html);
  zip.file('OEBPS/nav.xhtml', nav);
  zip.file('OEBPS/book.css', readFileSync(join(root, 'publications/book.css')));
  zip.file('OEBPS/cover.jpg', readFileSync(coverJpg));
  const arts = Object.values(ART.chapters).map((a) => a.book.file);
  for (const f of arts) zip.file(`OEBPS/${f}`, readFileSync(join(root, 'assets/chapter-art', f)));
  for (const f of FONTS) zip.file(`OEBPS/fonts/${f}`, readFileSync(join(root, 'assets/typography', f)));
  zip.file('OEBPS/content.opf', `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="en" prefix="ibooks: http://vocabulary.itunes.apple.com/rdf/ibooks/vocabulary-extensions-1.0/">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="uid">urn:noladrift:field-guide</dc:identifier>
<dc:title>${TITLE}</dc:title>
<dc:creator id="author">${AUTHOR}</dc:creator>
<meta refines="#author" property="role" scheme="marc:relators">aut</meta>
<meta refines="#author" property="file-as">Drift, Nola</meta>
<dc:publisher>${AUTHOR}</dc:publisher>
<dc:language>en</dc:language>
<dc:description>${esc(book.subtitle)}</dc:description>
<dc:rights>© ${YEAR} Nola Drift</dc:rights>
<dc:source>https://noladrift.com/field-guide/</dc:source>
<meta property="dcterms:modified">${edition.date}T12:00:00Z</meta>
<meta property="schema:accessMode">textual</meta>
<meta property="schema:accessMode">visual</meta>
<meta property="schema:accessibilityFeature">alternativeText</meta>
<meta property="schema:accessModeSufficient">textual</meta>
<meta property="schema:accessibilityFeature">structuralNavigation</meta>
<meta property="schema:accessibilityFeature">tableOfContents</meta>
<meta property="schema:accessibilityFeature">readingOrder</meta>
<meta property="schema:accessibilityHazard">none</meta>
<meta property="schema:accessibilitySummary">A reflowable text edition with semantic headings, a navigable table of contents and photographs by the artist at the opening of five chapters, each with a text description.</meta>
<meta property="ibooks:specified-fonts">true</meta>
<meta name="cover" content="cover-image"/>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="css" href="book.css" media-type="text/css"/>
<item id="cover-image" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>
${FONTS.map((f, i) => `<item id="font${i}" href="fonts/${f}" media-type="font/woff"/>`).join('\n')}
${Object.values(ART.chapters).map((a, i) => `<item id="art${i}" href="${a.book.file}" media-type="image/jpeg"/>`).join('\n')}
${files.map((f) => `<item id="${f.id}" href="${f.href}" media-type="application/xhtml+xml"/>`).join('\n')}
</manifest>
<spine>
${files.map((f) => `<itemref idref="${f.id}"${f.linear ? ` linear="${f.linear}"` : ''}/>`).join('\n').replace('<itemref idref="titlepage"/>', '<itemref idref="titlepage"/>\n<itemref idref="nav"/>')}
</spine>
</package>`);
  // Fixed timestamps inside the zip, so an unchanged manuscript gives an identical file.
  const fixed = new Date(edition.date + 'T12:00:00Z');
  zip.forEach((_, f) => { f.date = fixed; });
  writeFileSync(epubFile, await zip.generateAsync({ type: 'nodebuffer', mimeType: 'application/epub+zip', compression: 'DEFLATE' }));
}

// ── Checksums, for the website's synced copy ──────────────────
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
writeFileSync(join(root, 'publications/publication-metadata/checksums.json'), JSON.stringify({
  edition: edition.version,
  'manuscript/MASTER-MANUSCRIPT.md': sha(join(root, 'manuscript/MASTER-MANUSCRIPT.md')),
  'publications/pdf/Nola-Drift-Field-Guide.pdf': sha(pdfFile),
  'publications/epub/Nola-Drift-Field-Guide.epub': sha(epubFile),
  'assets/cover/field-guide-cover.jpg': sha(coverJpg),
}, null, 2) + '\n');
console.log(`built edition ${edition.version}: ${book.chapters.length - 1} chapters + introduction → PDF, EPUB, cover`);
if (!existsSync(pdfFile) || !existsSync(epubFile)) process.exit(1);
