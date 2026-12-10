// Prepare what the website needs from this repository:
//   website/content/images/   web-sized .webp + .jpg of every chapter picture and the cover
//   website/content/share.jpg a 1200×630 sharing image (the cover wordmark on charcoal)
//   reference/cross-link-registry.md   written from website/content/cross-links.json
//
//   npm run build:website-content
//
// The website copies these, with the manuscript and both editions, through its own
// `npm run sync-field-guide` (see website/integration-guide.md).

import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { parseManuscript, CHAPTER_IDS } from './lib/manuscript.mjs';
import { titleCase } from './lib/render.mjs';

const root = new URL('..', import.meta.url).pathname;
const out = join(root, 'website/content/images');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const art = JSON.parse(readFileSync(join(root, 'assets/chapter-art/art.json'), 'utf8'));

const sizes = {};
const web = async (src, name, pixelated) => {
  const img = sharp(src);
  const m = await img.metadata();
  const w = Math.min(1100, m.width);
  const opts = { width: w, kernel: pixelated ? 'nearest' : 'lanczos3' };
  const j = await sharp(src).resize(opts).jpeg({ quality: 80, mozjpeg: true }).toFile(join(out, name + '.jpg'));
  await sharp(src).resize(opts).webp({ quality: 78 }).toFile(join(out, name + '.webp'));
  sizes[name] = [j.width, j.height];
};
await web(join(root, art.cover.file), 'cover-wordmark', false);
for (const a of Object.values(art.chapters)) for (const p of [a.book, ...(a.more || [])]) await web(join(root, 'assets/chapter-art', p.file), p.file.replace(/\.jpg$/, ''), p.pixelated);
writeFileSync(join(out, 'sizes.json'), JSON.stringify(sizes, null, 2) + '\n');

// Sharing image: the wordmark square on the left, charcoal on the right (no text added).
const sq = await sharp(join(root, art.cover.file)).resize(630, 630).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#121015' } })
  .composite([{ input: sq, left: 285, top: 0 }])
  .jpeg({ quality: 84, mozjpeg: true }).toFile(join(root, 'website/content/share.jpg'));

// The human-readable registry, from the machine-readable one.
const reg = JSON.parse(readFileSync(join(root, 'website/content/cross-links.json'), 'utf8'));
const book = parseManuscript(readFileSync(join(root, 'manuscript/MASTER-MANUSCRIPT.md'), 'utf8'));
const chapterName = (id) => { const c = book.chapters.find((x) => x.id === id); return c.roman ? `${c.roman}. ${titleCase(c.title)}` : titleCase(c.title); };
const heading = (c, a) => (a ? book.chapters.find((x) => x.id === c).blocks.find((b) => b.id === `${c}--${a}`)?.text || `⚠ unknown ${a}` : 'whole chapter');
const full = (h) => (/^https?:/.test(h) ? h : 'https://noladrift.com' + h);
const rows = reg.links.map((l) => `| ${chapterName(l.chapter)} | ${heading(l.chapter, l.anchor)} | ${l.kind === 'phrase' ? `“${l.phrase}” (in the text)` : l.label} | ${l.why || l.title} | ${full(l.href)} | ${/^https?:/.test(l.href) ? 'checked by hand' : 'checked on every website build'} | ${reg.verified} |`);
writeFileSync(join(root, 'reference/cross-link-registry.md'), `# Cross-link registry

The links the **website edition** adds to the Field Guide. They live only in
\`website/content/cross-links.json\` (this table is written from it by
\`npm run build:website-content\`): never in the manuscript, the PDF or the EPUB.

- **see** links appear in a small "elsewhere in the drift" note at the end of the section named.
- **phrase** links wrap words that are already in the text, without changing them.
- Only destinations that exist are listed. Internal links are re-checked by noladrift.com's
  \`npm test\` on every build; a broken one stops the deploy. External ones were opened by hand.

## Not linked, because the destination doesn't exist yet

| Chapter | Wanted | Status |
|---|---|---|
| IV. The Coven | Discord or another community space | No public community space exists on the site. Add a link here when one does. |
| VI. The Observatory | An Observatory page | The site has no Observatory page; the chapter links to Other Works, the Daily Drift and the Archive instead. |
| VIII. Symbols | Moths, Flowers, The Observatory, The Void, The Candle | No page is about these yet. |

## Links

| Chapter | Section | Link | Why it's relevant | URL | Status | Verified |
|---|---|---|---|---|---|---|
${rows.join('\n')}
`);
console.log(`website content: ${Object.keys(sizes).length} images, share.jpg, ${reg.links.length} cross-links registered`);
if (rows.some((r) => r.includes('⚠'))) { console.error('a cross-link names a heading that does not exist'); process.exit(1); }
void CHAPTER_IDS;
