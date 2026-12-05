// Print the numbering format of every list item in a .docx so the converter
// can tell bullets from numbers.
//
//   node tools/inspect-lists.mjs "C:\path\bi zip.zip" "unit 2.docx"
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDocxFromZip } from './docx-reader.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const zipPath = path.resolve(process.argv[2]);
const entryName = process.argv[3];

const { blocks } = readDocxFromZip(fs.readFileSync(zipPath), entryName);
const formats = new Map();

blocks.forEach((block, index) => {
  if (block.type !== 'p' || !block.list) return;
  const key = `numId=${block.list.id} ilvl=${block.list.ilvl} format=${block.list.format}`;
  formats.set(key, (formats.get(key) || 0) + 1);
  if (index < 400 && formats.get(key) <= 3) {
    console.log(`${String(index).padStart(4)} ${key.padEnd(32)} ${block.text.replace(/\s+/g, ' ').slice(0, 60)}`);
  }
});

console.log('\nformat counts:');
for (const [key, count] of formats) console.log(`  ${key.padEnd(32)} ${count}`);
