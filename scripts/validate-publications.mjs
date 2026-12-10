// Check that every edition says exactly what the manuscript says.
//
//   npm run validate
//
// 1. MASTER-MANUSCRIPT.md parses into the introduction and ten chapters, with every
//    expected section, symbol and glossary entry.
// 2. Its words match the approved plain text (edition.json → baseline), word for word.
// 3. The chapter files in manuscript/ are in step with MASTER-MANUSCRIPT.md.
// 4. The PDF's text, front and back matter and page numbers set aside, is the manuscript.
// 5. The EPUB is soundly packaged (mimetype, container, manifest, spine, navigation,
//    well-formed XHTML) and its text, contents and colophon set aside, is the manuscript.
// 6. Neither edition contains a website link or any interactive element.
//
// Formatting is ignored; a changed, missing, added or moved word is reported.
// Exits 1 on any problem, so a CI run fails instead of publishing a wrong edition.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import JSZip from 'jszip';
import { chromium } from 'playwright';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { parseManuscript, bookText, words, compareWords, originalWords } from './lib/manuscript.mjs';
import { splitManuscript } from './build-manuscript.mjs';

const root = new URL('..', import.meta.url).pathname;
const problems = [];
const report = [];
const fail = (area, list) => { for (const p of list.slice(0, 25)) problems.push(`${area}: ${p}`); if (list.length > 25) problems.push(`${area}: …and ${list.length - 25} more`); };
const edition = JSON.parse(readFileSync(join(root, 'publications/publication-metadata/edition.json'), 'utf8'));
const masterMd = readFileSync(join(root, 'manuscript/MASTER-MANUSCRIPT.md'), 'utf8');

// 1. Structure
const book = parseManuscript(masterMd);
const expected = words(bookText(book));
{
  const want = {
    chapters: ['THE LOW WAY', 'THE STATIC ORACLE', 'THE DRIFT', 'THE COVEN', 'THE ALTAR', 'THE OBSERVATORY', 'THE TAROT ROOM', 'THE SYMBOLS OF THE DRIFT', 'THE LANGUAGE OF THE DRIFT', 'THE FIELD GUIDE IS NEVER FINISHED'],
    symbols: ['Static and Interference', 'Moths', 'Mirrors', 'Flowers', 'The Bell Tower', 'The Altar', 'The Observatory', 'The Void', 'The Mask', 'The Candle'],
    glossary: ['The Drift:', 'The Low Way:', 'The Static Oracle:', 'The Coven:', 'The Altar:', 'The Observatory:', 'The Tarot Room:', 'An Offering:', 'An Experiment:', 'A Transmission:', 'An Archive:', 'The Static:', 'A Field Note:'],
  };
  const got = book.chapters.slice(1).map((c) => c.title);
  if (JSON.stringify(got) !== JSON.stringify(want.chapters)) problems.push(`structure: chapters are ${JSON.stringify(got)}`);
  const sym = book.chapters[8].blocks.filter((b) => b.type === 'h4').map((b) => b.text);
  if (JSON.stringify(sym) !== JSON.stringify(want.symbols)) problems.push(`structure: symbols are ${JSON.stringify(sym)}`);
  const gl = book.chapters[9].blocks.filter((b) => b.type === 'term').map((b) => b.term);
  if (JSON.stringify(gl) !== JSON.stringify(want.glossary)) problems.push(`structure: glossary terms are ${JSON.stringify(gl)}`);
  const last = book.chapters[10].blocks;
  if (!last.some((b) => b.type === 'h3' && /FINAL NOTE/.test(b.text)) || last[last.length - 1].type !== 'sig') problems.push('structure: the final note from the Static Oracle is missing or incomplete');
  // no paragraph may appear twice
  const paras = book.chapters.flatMap((c) => c.blocks.filter((b) => b.type === 'p').map((b) => b.text));
  const dup = paras.filter((p, i) => paras.indexOf(p) !== i && p.split(' ').length > 6);
  if (dup.length) problems.push(`structure: repeated paragraphs: ${dup.join(' | ')}`);
  report.push(`manuscript: introduction + ${got.length} chapters, ${want.symbols.length} symbols, ${gl.length} glossary entries, ${expected.length} words`);
}

// 2. Against the approved plain text
if (edition.baseline) {
  const base = originalWords(readFileSync(join(root, edition.baseline), 'utf8'));
  const d = compareWords(base, expected);
  if (d.length) fail(`manuscript vs ${edition.baseline}`, d); else report.push(`manuscript = ${edition.baseline}: identical (${base.length} words)`);
}

// 3. Chapter files in step
{
  const out = [];
  for (const [file, text] of Object.entries(splitManuscript(masterMd))) {
    const p = join(root, 'manuscript', file);
    if (!existsSync(p)) out.push(`${file} is missing`);
    else if (readFileSync(p, 'utf8') !== text) out.push(`${file} differs from MASTER-MANUSCRIPT.md (run npm run build:manuscript)`);
  }
  if (out.length) fail('chapter files', out); else report.push('chapter files: all 12 in step with MASTER-MANUSCRIPT.md');
}

const matter = JSON.parse(readFileSync(join(root, 'publications/publication-metadata/front-back-matter.json'), 'utf8'));
// Remove each front/back-matter line once, as a run of words, from an edition's words.
const setAside = (ws, lines) => {
  const out = ws.slice();
  for (const line of lines) {
    const seq = words(line);
    for (let i = 0; i <= out.length - seq.length; i++) if (seq.every((w, k) => out[i + k] === w)) { out.splice(i, seq.length); break; }
  }
  return out;
};

// 4. PDF
{
  const file = join(root, 'publications/pdf/Nola-Drift-Field-Guide.pdf');
  const pdf = await getDocument({ data: new Uint8Array(readFileSync(file)), verbosity: 0 }).promise;
  const pages = [];
  let links = 0, forms = 0;
  for (let n = 1; n <= pdf.numPages; n++) {
    const pg = await pdf.getPage(n);
    const tc = await pg.getTextContent();
    // Rebuild each line from where the glyphs sit, not from the reader's own guesses at
    // spaces: letter-spaced small capitals otherwise come out as "Co mpiled" in some
    // Chromium builds. A gap wider than a fifth of the type size is a space.
    let s = '';
    let prev = null;
    for (const it of tc.items) {
      if (!it.str) { if (it.hasEOL) { s += '\n'; prev = null; } continue; }
      const [, , , d, x, y] = it.transform;
      const size = Math.abs(d) || 10;
      if (!it.str.trim()) { continue; }
      if (prev) {
        const sameLine = Math.abs(y - prev.y) < size * 0.5;
        const gap = x - prev.end;
        s += !sameLine ? '\n' : gap > size * 0.2 ? ' ' : '';
      }
      s += it.str;
      prev = { y, end: x + it.width };
      if (it.hasEOL) { s += '\n'; prev = null; }
    }
    pages.push(s);
    for (const a of await pg.getAnnotations()) { if (a.subtype === 'Link' && a.url) links++; if (a.subtype === 'Widget') forms++; }
  }
  // Page numbers: a page's last line when it is only digits.
  const text = pages.join('\n');
  const got = setAside(setAside(words(text), matter.contents), matter.colophon);
  // Page numbers are bare numerals; numbers in the prose always carry their full stop ("1.").
  let d = compareWords(expected, got, { allowExtra: (w) => /^\d+$/.test(w) && +w <= pdf.numPages });
  if (!d.length) report.push(`PDF: ${pdf.numPages} pages, text identical to the manuscript (page numbers set aside)`);
  else {
    // Some Chromium builds store letter-spaced small capitals as separate pieces, so the
    // text reader splits words ("Co mpiled"). Compare letter by letter with the spaces
    // left out: any changed, missing or added letter or punctuation mark still fails.
    if (expected.some((w) => /^\d+$/.test(w))) throw new Error('the manuscript has a bare number; the page-number rule needs revisiting');
    const flat = (ws) => ws.join('');
    const a = flat(expected);
    // The contents and colophon are split the same way, so set them aside here too:
    // the contents lines in order from the start, the colophon lines in order from the end.
    let b = flat(words(text).filter((w) => !/^\d+$/.test(w)));
    let at = 0;
    for (const line of matter.contents) { const f = flat(words(line)); const i = b.indexOf(f, at); if (i >= 0) { b = b.slice(0, i) + b.slice(i + f.length); at = i; } }
    const tail = matter.colophon.map((l) => flat(words(l).filter((w) => !/^\d+$/.test(w)))).join('');
    if (b.endsWith(tail)) b = b.slice(0, -tail.length);
    if (a === b) report.push(`PDF: ${pdf.numPages} pages, text identical to the manuscript letter for letter (this Chromium splits spaced capitals, so spaces were set aside)`);
    else {
      let i = 0; while (i < a.length && a[i] === b[i]) i++;
      d = [`first difference at letter ${i}: manuscript …${a.slice(Math.max(0, i - 30), i + 30)}… / PDF …${b.slice(Math.max(0, i - 30), i + 30)}…`];
      fail('PDF text', d);
    }
  }
  if (links) problems.push(`PDF: ${links} web link(s) found; the PDF must not link to the website`);
  if (forms) problems.push(`PDF: ${forms} form field(s) found`);
  const outline = await pdf.getOutline();
  const titles = (outline || []).flatMap(function f(o) { return [o.title, ...(o.items || []).flatMap(f)]; });
  const missing = book.chapters.filter((c) => !titles.some((t) => t.replace(/\s+/g, ' ').includes(c.title)));
  if (!outline || missing.length) problems.push(`PDF: bookmarks missing for ${missing.map((c) => c.title).join(', ') || 'everything'}`);
  else report.push(`PDF: ${titles.length} bookmarks, every chapter present`);
  const meta = await pdf.getMetadata();
  if (meta.info.Title !== 'The Nola Drift Field Guide' || meta.info.Author !== 'Nola Drift') problems.push(`PDF: title/author metadata is ${meta.info.Title} / ${meta.info.Author}`);
}

// 5. EPUB
{
  const file = join(root, 'publications/epub/Nola-Drift-Field-Guide.epub');
  const buf = readFileSync(file);
  const zip = await JSZip.loadAsync(buf);
  const out = [];
  // mimetype must be the first entry, stored uncompressed, with no extra field
  if (buf.toString('latin1', 30, 38) !== 'mimetype' || buf.readUInt16LE(8) !== 0 || buf.readUInt16LE(28) !== 0) out.push('mimetype is not the first, uncompressed entry');
  if ((await zip.file('mimetype')?.async('string')) !== 'application/epub+zip') out.push('mimetype content is wrong');
  const container = await zip.file('META-INF/container.xml')?.async('string');
  const opfPath = (container || '').match(/full-path="([^"]+)"/)?.[1];
  if (!opfPath || !zip.file(opfPath)) out.push('container.xml does not point at a package document');
  const opf = await zip.file(opfPath).async('string');
  const dir = opfPath.replace(/[^/]+$/, '');
  const items = [...opf.matchAll(/<item\s+([^>]+?)\/>/g)].map((m) => Object.fromEntries([...m[1].matchAll(/([\w:-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]])));
  for (const it of items) if (!zip.file(dir + it.href)) out.push(`manifest item ${it.href} is not in the archive`);
  const listed = new Set(items.map((i) => dir + i.href));
  zip.forEach((p, f) => { if (!f.dir && p.startsWith(dir) && !listed.has(p) && p !== opfPath) out.push(`${p} is in the archive but not the manifest`); });
  const spine = [...opf.matchAll(/<itemref idref="([^"]+)"/g)].map((m) => m[1]);
  for (const id of spine) if (!items.some((i) => i.id === id)) out.push(`spine refers to unknown item ${id}`);
  if (!items.some((i) => /\bnav\b/.test(i.properties || ''))) out.push('no navigation document');
  if (!items.some((i) => /cover-image/.test(i.properties || ''))) out.push('no cover image');
  for (const k of ['dc:identifier', 'dc:title', 'dc:language', 'dc:creator']) if (!opf.includes(`<${k}`)) out.push(`metadata lacks ${k}`);
  if (!/<dc:title>The Nola Drift Field Guide<\/dc:title>/.test(opf) || !/<dc:creator[^>]*>Nola Drift<\/dc:creator>/.test(opf)) out.push('title or author metadata is wrong');
  if (!/property="dcterms:modified">\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z</.test(opf)) out.push('dcterms:modified missing or malformed');
  // XHTML: well-formed, internal links resolve, no web links or interactive elements; collect text
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await browser.newPage();
  const docs = items.filter((i) => i['media-type'] === 'application/xhtml+xml');
  const ids = {};
  const texts = {};
  for (const it of docs) {
    const src = await zip.file(dir + it.href).async('string');
    const r = await page.evaluate((s) => {
      const d = new DOMParser().parseFromString(s, 'application/xhtml+xml');
      const err = d.getElementsByTagName('parsererror')[0];
      if (err) return { err: err.textContent.slice(0, 200) };
      const body = d.getElementsByTagName('body')[0];
      return {
        ids: [...d.querySelectorAll('[id]')].map((e) => e.id),
        hrefs: [...d.getElementsByTagName('a')].map((a) => a.getAttribute('href')),
        srcs: [...d.querySelectorAll('img, link')].map((e) => e.getAttribute('src') || e.getAttribute('href')),
        interactive: d.querySelectorAll('script, form, input, button, iframe, video, audio').length,
        text: [...body.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,dt,dd')].filter((e) => !e.querySelector('p,li,dt,dd') ).map((e) => e.textContent).join('\n'),
      };
    }, src);
    if (r.err) { out.push(`${it.href} is not well-formed XHTML: ${r.err}`); continue; }
    ids[it.href] = r.ids;
    texts[it.href] = r.text;
    if (r.interactive) out.push(`${it.href} contains scripts or interactive elements`);
    for (const h of r.hrefs) {
      if (/^https?:/.test(h)) out.push(`${it.href} links to the web: ${h}`);
      else { const [f, frag] = h.split('#'); const target = f || it.href; if (!docs.some((d) => d.href === target)) out.push(`${it.href} links to missing ${h}`); else if (frag && ids[target] && !ids[target].includes(frag)) out.push(`${it.href} links to missing anchor ${h}`); }
    }
    for (const s of r.srcs) if (s && !zip.file(dir + s)) out.push(`${it.href} uses missing ${s}`);
  }
  await browser.close();
  const bodyDocs = spine.map((id) => items.find((i) => i.id === id)).filter((i) => !['cover', 'nav', 'colophon'].includes(i.id));
  const got = words(bodyDocs.map((i) => texts[i.href]).join('\n'));
  const d = compareWords(expected, got);
  if (d.length) fail('EPUB text', d);
  else report.push(`EPUB: ${bodyDocs.length} reading documents in the spine, text identical to the manuscript (${got.length} words)`);
  if (out.length) fail('EPUB structure', out); else report.push(`EPUB: package, manifest (${items.length} items), spine, navigation, cover and XHTML all valid`);
}

console.log(report.map((r) => '✓ ' + r).join('\n'));
if (problems.length) {
  console.error('\n' + problems.map((p) => '✗ ' + p).join('\n'));
  console.error(`\n${problems.length} problem(s). Nothing should be published until they are fixed.`);
  process.exit(1);
}
console.log('\nAll editions match the manuscript word for word.');
