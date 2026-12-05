// Dump the block structure of a .docx inside an archive so the converted
// markdown can be checked against the source, line by line.
//
//   node tools/inspect-docx.mjs "..\bi zip.zip" "unit 2.docx"
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDocxFromZip } from './docx-reader.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const zipPath = path.resolve(__dirname, process.argv[2] || '..\\bi zip.zip');
const entryName = process.argv[3] || 'unit 1.docx';

const { blocks, media } = readDocxFromZip(fs.readFileSync(zipPath), entryName);

console.log(`${entryName}: ${blocks.length} blocks, ${media.size} media files`);
blocks.forEach((block, index) => {
  if (block.type === 'p') {
    const bold = block.runs.length && block.runs.every(run => run.bold);
    const label = block.list ? `list:${block.list.kind || 'bullet'}` : 'p';
    const text = block.text.replace(/\s+/g, ' ').slice(0, 110);
    if (!text && !block.image) return;
    console.log(`${String(index).padStart(4)} ${label.padEnd(14)} ${bold ? 'B' : ' '} ${block.image ? '[IMG] ' : ''}${text}`);
  } else if (block.type === 'tbl') {
    const firstRow = (block.rows?.[0]?.cells || block.rows?.[0] || []).map(cell => (Array.isArray(cell) ? cell.join(' ') : cell).replace(/\s+/g, ' ').slice(0, 28));
    console.log(`${String(index).padStart(4)} table          ${block.rows?.length || 0} rows x ${(block.rows?.[0] || []).length || 0} cols | ${firstRow.join(' | ')}`);
  }
});
