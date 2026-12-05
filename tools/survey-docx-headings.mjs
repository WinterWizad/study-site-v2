// List the bold paragraphs in every unit .docx that the converter does not
// already recognise as a part, section or question heading. This is how the
// converter's heading rules get checked against the real documents.
//
//   node tools/survey-docx-headings.mjs "C:\path\bi zip.zip"
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDocxFromZip, readZip } from './docx-reader.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const zipPath = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'bi zip.zip'));

const outer = readZip(fs.readFileSync(zipPath));
const entries = [...outer.keys()].filter(name => name.toLowerCase().endsWith('.docx'));

const PART_RE = /^(part|section)\s+[A-D]\b/i;
const QUESTION_RE = /^Q(?:uestion)?\s*\.?\s*(\d+)?\s*[.)]\s+/i;
const UNIT_SECTION_RE = /^unit\s+\d+\s*[-–—:]/i;
const MARKS_RE = /^(\d+\s*(?:x|×)\s*\d+\s*=\s*\d+\s*marks?|\d+\s*questions?\s*(?:x|×)\s*\d+\s*marks?|\d+\s*marks?\s+each)\s*$/i;
const ADVICE_RE = /^(for\s+\d+\s+marks?,|these\s+answers?\s+(are|is)\b|the\s+answers?\s+(are|is)\b|exam\s+preparation\s+advice\b)/i;

for (const entry of entries) {
  const { blocks } = readDocxFromZip(fs.readFileSync(zipPath), entry);
  const boldTexts = [];
  blocks.forEach((block, index) => {
    if (block.type !== 'p' || block.list || !block.text) return;
    const isBold = block.runs.length > 0 && block.runs.every(run => run.bold || !run.text.trim());
    if (!isBold) return;
    const text = block.text.replace(/\s+/g, ' ');
    if (PART_RE.test(text) || QUESTION_RE.test(text) || UNIT_SECTION_RE.test(text)) return;
    if (MARKS_RE.test(text) || ADVICE_RE.test(text)) return;
    boldTexts.push(`${index}: ${text}`);
  });

  console.log(`\n=== ${entry} — ${boldTexts.length} unclassified bold blocks ===`);
  boldTexts.forEach(line => console.log('   ' + line));
}
