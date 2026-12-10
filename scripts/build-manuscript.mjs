// Write the chapter files from manuscript/MASTER-MANUSCRIPT.md.
//
//   npm run build:manuscript
//
// MASTER-MANUSCRIPT.md is the one file to edit. This splits it, unchanged, into
//   manuscript/introduction.md            title block + Introduction
//   manuscript/chapters/01-…10-….md       the ten chapters
//   manuscript/conclusion.md              A Final Note from the Static Oracle (end of chapter X)
// `npm run validate` fails if these files ever drift from the master.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CHAPTER_IDS } from './lib/manuscript.mjs';

const FILES = ['introduction.md', ...CHAPTER_IDS.slice(1).map((id, i) => `chapters/${String(i + 1).padStart(2, '0')}-${id}.md`), 'conclusion.md'];
const note = (f) => `<!-- Generated from MASTER-MANUSCRIPT.md by scripts/build-manuscript.mjs. Edit the master, not this file. (${f}) -->\n\n`;

export function splitManuscript(md) {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const starts = [];
  lines.forEach((l, i) => { if (/^## /.test(l)) starts.push(i); });
  const finalNote = lines.findIndex((l) => /^### A FINAL NOTE FROM THE STATIC ORACLE$/.test(l));
  if (starts.length !== 11 || finalNote < 0) throw new Error('MASTER-MANUSCRIPT.md must have ## INTRODUCTION, ## I. … ## X. and the final note');
  const seg = (a, b) => lines.slice(a, b).join('\n').replace(/\n+---\n*$/, '').replace(/\s+$/, '') + '\n';
  const parts = [seg(0, starts[1])];
  for (let k = 1; k < 11; k++) parts.push(seg(starts[k], k === 10 ? finalNote : starts[k + 1]));
  parts.push(seg(finalNote, lines.length));
  return Object.fromEntries(FILES.map((f, i) => [f, note(f) + parts[i]]));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = new URL('..', import.meta.url).pathname;
  const files = splitManuscript(readFileSync(join(root, 'manuscript/MASTER-MANUSCRIPT.md'), 'utf8'));
  mkdirSync(join(root, 'manuscript/chapters'), { recursive: true });
  for (const [f, t] of Object.entries(files)) writeFileSync(join(root, 'manuscript', f), t);
  console.log(`wrote ${Object.keys(files).length} files from MASTER-MANUSCRIPT.md`);
}
