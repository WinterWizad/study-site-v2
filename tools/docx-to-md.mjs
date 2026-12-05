// Converts a study-notes .docx into the plain markdown the site renders.
//
//   node tools/docx-to-md.mjs --zip "..\bi zip.zip" --entry "unit 1.docx" \
//        --out docs/bi/unit-1.md --assets docs/bi/assets --slug unit-1
//
// The output mirrors the document exactly: title, part/section headings,
// question headings, answers, lists, tables and diagrams. Nothing is added
// beyond the document's own structure.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'url';
import { readZip, parseDocx } from './docx-reader.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const key = argv[i].slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      args[key] = next;
      i++;
    } else {
      args[key] = true;
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
if (!args.zip || !args.entry || !args.out) {
  console.error('Usage: node tools/docx-to-md.mjs --zip <archive> --entry <name> --out <file.md> [--assets <dir>] [--slug <name>]');
  process.exit(1);
}

const zipPath = path.resolve(args.zip);
const outPath = path.resolve(args.out);
const assetsDir = args.assets ? path.resolve(args.assets) : path.join(path.dirname(outPath), 'assets');
const slug = args.slug || path.basename(outPath, '.md').replace(/\.md$/i, '');

const outer = readZip(fs.readFileSync(zipPath));
const entryBuffer = outer.get(args.entry);
if (!entryBuffer) {
  console.error(`"${args.entry}" not found in ${zipPath}. Entries: ${[...outer.keys()].join(', ')}`);
  process.exit(1);
}

const doc = parseDocx(entryBuffer);

// ---------------------------------------------------------------- helpers

const inline = runs => runs.map(run => {
  let text = run.text;
  if (!text.trim()) return text;
  if (run.bold) text = `**${text.trim()}**`;
  else if (run.italic) text = `*${text.trim()}*`;
  return text;
}).join('');

// Headings are bold in the document. The markdown heading marker already
// carries that weight, so the emphasis markers are dropped.
const headingText = body => body.replace(/^\*\*(.+)\*\*$/s, '$1').replace(/\*\*/g, '');

const normalizeHeadingText = text => String(text || '').replace(/\s+/g, ' ').trim().toLowerCase();

const escapeCell = text => text.replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');

const PART_RE = /^(part|section)\s+[A-D]\b/i;
const QUESTION_RE = /^Q(?:uestion)?\s*\.?\s*(\d+)?\s*[.)]\s+/i;
const MARKS_RE = /^(\d+\s*(?:x|×)\s*\d+\s*=\s*\d+\s*marks?|\d+\s*questions?\s*(?:x|×)\s*\d+\s*marks?|\d+\s*marks?\s+each|\d+\s*marks?\s*\(.*\))\s*$/i;
const ADVICE_RE = /^(for\s+\d+\s+marks?,|these\s+answers?\s+(are|is)\b|the\s+answers?\s+(are|is)\b|exam\s+preparation\s+advice\b)/i;
const POSSIBLE_MARKS_RE = /^possible\s+marks?\s*:/i;
const UNIT_SECTION_RE = /^unit\s+\d+\s*[-–—:]/i;
const SECTION_RE = /^(?:additional|supplementary)\s+questions?\b|^important\s+topics?$/i;
const LABEL_ONLY_RE = /^[^.!?]{1,60}:\s*$/;
const SHORT_HEADING_RE = /^(?:\d+\.|[A-Z]\.|[a-z]\.)\s+\S[^.!?]{0,60}$/;
const LOWER_LABEL_RE = /^[a-z]\.\s+\S[^.!?]{0,60}$/;
const DOMAIN_RE = /^[a-z0-9][a-z0-9.-]*\.(?:com|org|net|io|co|gov|edu)(?:\/\S*)?$/i;

function isLabelLike(block) {
  if (!block || block.type !== 'p' || block.list || !block.text) return false;
  if (block.text.length > 52) return false;
  if (/[.!?]$/.test(block.text)) return false;
  if (block.text.includes(':')) return false;
  if (!/^[A-Z0-9]/.test(block.text)) return false;
  return true;
}

function isDescriptionLike(block) {
  if (!block || block.type !== 'p' || block.list || !block.text) return false;
  if (block.text.length < 8 || block.text.length > 90) return false;
  if (block.text.endsWith(':')) return false;
  return true;
}

// A heading is never a diagram label.
function isHeadingText(text) {
  return PART_RE.test(text)
    || SECTION_RE.test(text)
    || UNIT_SECTION_RE.test(text)
    || QUESTION_RE.test(text);
}

// The document draws several flow diagrams as alternating label/description
// lines. Three consecutive pairs means it is a diagram, not prose.
function findDiagramRuns(blocks) {
  const runs = [];
  let i = 0;
  while (i < blocks.length) {
    if (isLabelLike(blocks[i]) && !isHeadingText(blocks[i].text) && isDescriptionLike(blocks[i + 1])) {
      const pairs = [];
      let j = i;
      while (isLabelLike(blocks[j]) && !isHeadingText(blocks[j].text) && isDescriptionLike(blocks[j + 1])) {
        pairs.push([blocks[j].text, blocks[j + 1].text]);
        j += 2;
      }
      if (pairs.length >= 5) {
        runs.push({ start: i, end: j, pairs });
        i = j;
        continue;
      }
    }
    i++;
  }
  return runs;
}

// ---------------------------------------------------------------- structure

const blocks = doc.blocks;
const diagramRuns = findDiagramRuns(blocks);
const inDiagram = new Map();
diagramRuns.forEach(run => {
  for (let i = run.start; i < run.end; i++) inDiagram.set(i, run);
});

const lines = [];
const stats = { h2: 0, h3: 0, h4: 0, h5: 0, paragraphs: 0, listItems: 0, tables: 0, images: 0, labels: 0 };

let docTitle = '';
let figureIndex = 0;
let lastHeading = '';
let lastQuestion = '';

function addFigure(relId) {
  const target = doc.rels.get(relId);
  if (!target) return null;
  const mediaName = `word/${target.replace(/^\/?/, '')}`;
  const data = doc.media.get(mediaName);
  if (!data) return null;
  const ext = path.extname(target) || '.png';
  const fileName = `${slug}-figure-${figureIndex + 1}${ext}`;
  fs.mkdirSync(assetsDir, { recursive: true });
  fs.writeFileSync(path.join(assetsDir, fileName), data);
  figureIndex += 1;
  stats.images += 1;
  return `assets/${fileName}`;
}

function emitTable(block) {
  const rows = block.rows.filter(row => row.some(cell => cell.join('').trim()));
  if (!rows.length) return;
  const width = Math.max(...rows.map(row => row.length));
  const pad = row => {
    const copy = row.slice();
    while (copy.length < width) copy.push([]);
    return copy.map(cell => escapeCell(cell.join('<br>')).trim());
  };
  const header = pad(rows[0]);
  lines.push(`| ${header.join(' | ')} |`);
  lines.push(`|${header.map(() => ' --- ').join('|')}|`);
  for (const row of rows.slice(1)) {
    lines.push(`| ${pad(row).join(' | ')} |`);
  }
  lines.push('');
  stats.tables += 1;
}

// The document carries a few source captions ("skillsyard.com") with the
// caption title on the line above. Both are shown as source notes.
const captionIndexes = new Set();
for (let i = 1; i < blocks.length; i++) {
  const block = blocks[i];
  if (block.type !== 'p' || !DOMAIN_RE.test(block.text || '')) continue;
  const prev = blocks[i - 1];
  if (!prev || prev.type !== 'p' || prev.list || !prev.text) continue;
  if (prev.text.length > 130 || /[.!?]$/.test(prev.text)) continue;
  if (PART_RE.test(prev.text) || QUESTION_RE.test(prev.text) || UNIT_SECTION_RE.test(prev.text)) continue;
  captionIndexes.add(i - 1);
}

for (let i = 0; i < blocks.length; i++) {
  const block = blocks[i];

  if (block.type === 'tbl') {
    emitTable(block);
    continue;
  }

  const diagram = inDiagram.get(i);
  if (diagram) {
    if (i === diagram.start) {
      for (const [label, description] of diagram.pairs) {
        lines.push(`- ${label} — ${description}`);
        stats.listItems += 1;
      }
      lines.push('');
    }
    continue;
  }

  const text = block.text;
  if (!text) {
    if (block.image) {
      const src = addFigure(block.image);
      if (src) {
        // A diagram that follows a bare "Introduction:" is named after the
        // question it answers.
        const bareLabel = normalizeHeadingText(lastHeading).replace(/:$/, '');
        const alt = ['introduction', 'conclusion', 'answer'].includes(bareLabel) && lastQuestion
          ? lastQuestion
          : (lastHeading || 'Diagram');
        lines.push(`![${alt}](${src})`);
        lines.push('');
      }
    }
    continue;
  }

  if (!docTitle) {
    docTitle = text;
    continue;
  }

  // Some documents repeat their own title before a later section. That is a
  // running header, not content.
  if (normalizeHeadingText(text) === normalizeHeadingText(docTitle)) {
    continue;
  }

  const body = inline(block.runs).trim();

  if (captionIndexes.has(i)) {
    lines.push(`*${body}*`);
    lines.push('');
    stats.labels += 1;
    continue;
  }

  if (block.list) {
    const bullet = block.list.format === 'bullet' ? '- ' : '1. ';
    lines.push(`${bullet}${body}`);
    stats.listItems += 1;
    continue;
  }

  if (PART_RE.test(text)) {
    lines.push(`## ${headingText(body)}`);
    lines.push('');
    lastHeading = text;
    stats.h2 += 1;
    continue;
  }

  if (UNIT_SECTION_RE.test(text)) {
    lines.push(`## ${headingText(body)}`);
    lines.push('');
    lastHeading = text;
    stats.h2 += 1;
    continue;
  }

  if (SECTION_RE.test(text)) {
    lines.push(`## ${headingText(body)}`);
    lines.push('');
    lastHeading = text;
    stats.h2 += 1;
    continue;
  }

  if (QUESTION_RE.test(text)) {
    lines.push(`### ${headingText(body)}`);
    lines.push('');
    lastHeading = text;
    lastQuestion = headingText(body);
    stats.h3 += 1;
    continue;
  }

  if (MARKS_RE.test(text) || ADVICE_RE.test(text) || POSSIBLE_MARKS_RE.test(text)) {
    lines.push(`*${body}*`);
    lines.push('');
    stats.labels += 1;
    continue;
  }

  if (DOMAIN_RE.test(text)) {
    lines.push(`*${body}*`);
    lines.push('');
    stats.labels += 1;
    continue;
  }

  if (LABEL_ONLY_RE.test(text)) {
    const label = body.replace(/:\s*$/, '');
    if (/^answer$/i.test(label.trim())) {
      lines.push(`**${label.trim()}:**`);
      lines.push('');
      stats.labels += 1;
      continue;
    }
    lines.push(`#### ${headingText(label)}`);
    lines.push('');
    lastHeading = text;
    stats.h4 += 1;
    continue;
  }

  if (LOWER_LABEL_RE.test(text) && text.length <= 60) {
    lines.push(`##### ${headingText(body)}`);
    lines.push('');
    lastHeading = text;
    stats.h5 += 1;
    continue;
  }

  if (SHORT_HEADING_RE.test(text) && text.length <= 60) {
    lines.push(`#### ${headingText(body)}`);
    lines.push('');
    lastHeading = text;
    stats.h4 += 1;
    continue;
  }

  lines.push(body);
  lines.push('');
  stats.paragraphs += 1;
}

// ---------------------------------------------------------------- normalise

function normalizeMarkdown(input) {
  const raw = Array.isArray(input) ? input : String(input).split('\n');
  const isHeading = line => /^#{1,6}\s/.test(line);
  const isTable = line => /^\|/.test(line);
  const isList = line => /^(?:[-*+]|\d+\.)\s/.test(line);

  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const line = raw[i];
    const next = raw[i + 1] ?? '';
    const prev = out.length ? out[out.length - 1] : '';

    if (isHeading(line) && prev && !isHeading(prev)) out.push('');
    if (isTable(line) && prev && !isTable(prev)) out.push('');
    if (isList(line) && prev && !isList(prev) && !isHeading(prev)) out.push('');
    if (prev && isList(prev) && !isList(line) && !isHeading(line) && !isTable(line)) out.push('');

    out.push(line);

    if (isTable(line) && !isTable(next)) out.push('');
  }

  const cleaned = [];
  for (const line of out) {
    if (line === '' && cleaned.length && cleaned[cleaned.length - 1] === '') continue;
    cleaned.push(line);
  }
  while (cleaned.length && cleaned[cleaned.length - 1] === '') cleaned.pop();
  return cleaned.join('\n');
}

// ---------------------------------------------------------------- output

// YAML values are quoted: a title such as "Unit 2: Data Warehousing" would
// otherwise break the front matter.
const yamlValue = value => `"${String(value ?? '').replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

const frontMatter = [
  '---',
  `source: ${yamlValue(path.basename(zipPath))}`,
  `entry: ${yamlValue(args.entry)}`,
  `doc_title: ${yamlValue(docTitle)}`,
  `converted: ${new Date().toISOString().slice(0, 10)}`,
  '---',
  ''
].join('\n');

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${frontMatter}${normalizeMarkdown(lines)}\n`, 'utf8');

console.log(`✅ ${path.relative(__dirname, outPath)}`);
console.log(`   title: ${docTitle}`);
console.log(`   h2=${stats.h2} h3=${stats.h3} h4=${stats.h4} h5=${stats.h5} paragraphs=${stats.paragraphs} lists=${stats.listItems} tables=${stats.tables} figures=${stats.images}`);
