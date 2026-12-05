// Dependency-free DOCX reader.
//
// A .docx is a ZIP archive. This module reads the ZIP central directory with
// node:zlib, then walks word/document.xml into a flat list of blocks:
// paragraphs (with runs, list info and images) and tables.
//
// No npm install required — the site ships with front-matter, glob and marked
// only, and this keeps the converter usable offline.

import zlib from 'node:zlib';

const EOCD_SIG = 0x06054b50;
const CEN_SIG = 0x02014b50;
const LOC_SIG = 0x04034b50;

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

export function readZip(buffer) {
  const entries = new Map();

  let eocd = -1;
  const floor = Math.max(0, buffer.length - 65558);
  for (let i = buffer.length - 22; i >= floor; i--) {
    if (buffer.readUInt32LE(i) === EOCD_SIG) {
      eocd = i;
      break;
    }
  }
  if (eocd === -1) throw new Error('Not a ZIP archive: end-of-central-directory record not found');

  const count = buffer.readUInt16LE(eocd + 10);
  let offset = buffer.readUInt32LE(eocd + 16);

  for (let n = 0; n < count; n++) {
    if (buffer.readUInt32LE(offset) !== CEN_SIG) throw new Error('Corrupt ZIP central directory');
    const method = buffer.readUInt16LE(offset + 10);
    const compSize = buffer.readUInt32LE(offset + 20);
    const nameLen = buffer.readUInt16LE(offset + 28);
    const extraLen = buffer.readUInt16LE(offset + 30);
    const commentLen = buffer.readUInt16LE(offset + 32);
    const localOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer.toString('utf8', offset + 46, offset + 46 + nameLen);

    if (buffer.readUInt32LE(localOffset) !== LOC_SIG) throw new Error(`Corrupt local header for ${name}`);
    const lNameLen = buffer.readUInt16LE(localOffset + 26);
    const lExtraLen = buffer.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    const raw = buffer.subarray(dataStart, dataStart + compSize);

    let data;
    if (method === 0) data = Buffer.from(raw);
    else if (method === 8) data = zlib.inflateRawSync(raw);
    else throw new Error(`Unsupported ZIP compression method ${method} for ${name}`);

    entries.set(name, data);
    offset += 46 + nameLen + extraLen + commentLen;
  }

  return entries;
}

const NAMED_ENTITIES = {
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  amp: '&'
};

export function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, body) => {
    if (body.startsWith('#')) {
      const code = body[1] === 'x' || body[1] === 'X'
        ? parseInt(body.slice(2), 16)
        : parseInt(body.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    const named = NAMED_ENTITIES[body.toLowerCase()];
    return named === undefined ? match : named;
  });
}

// Extracts one balanced element starting at or after `from`.
function takeElement(xml, tag, from) {
  const openRe = new RegExp(`<w:${tag}(?:\\s[^>]*)?>`, 'g');
  openRe.lastIndex = from;
  const open = openRe.exec(xml);
  if (!open) return null;

  if (open[0].endsWith('/>')) {
    return { start: open.index, end: openRe.lastIndex, xml: open[0] };
  }

  const scanRe = new RegExp(`<w:${tag}(?:\\s[^>]*)?>|</w:${tag}>`, 'g');
  scanRe.lastIndex = openRe.lastIndex;
  let depth = 1;
  let match;
  while ((match = scanRe.exec(xml))) {
    if (match[0].startsWith('</')) {
      depth -= 1;
      if (depth === 0) {
        return { start: open.index, end: scanRe.lastIndex, xml: xml.slice(open.index, scanRe.lastIndex) };
      }
    } else if (!match[0].endsWith('/>')) {
      depth += 1;
    }
  }
  throw new Error(`Unbalanced <w:${tag}> in document.xml`);
}

function paragraphRuns(pXml) {
  const cleaned = pXml.replace(/<w:del[\s>][\s\S]*?<\/w:del>/g, '');
  const runs = [];
  const runRe = /<w:r(?:\s[^>]*)?>([\s\S]*?)<\/w:r>|<w:hyperlink(?:\s[^>]*)?>([\s\S]*?)<\/w:hyperlink>/g;
  let match;

  while ((match = runRe.exec(cleaned))) {
    const inner = match[1] ?? match[2] ?? '';
    const bold = /<w:b(?:\s[^>]*)?\/?>/.test(inner) && !/<w:b[^>]*w:val="(?:0|false)"/.test(inner);
    const italic = /<w:i(?:\s[^>]*)?\/?>/.test(inner) && !/<w:i[^>]*w:val="(?:0|false)"/.test(inner);

    const pieceRe = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\s*\/>|<w:br\s*\/>/g;
    let piece;
    let text = '';
    while ((piece = pieceRe.exec(inner))) {
      if (piece[1] !== undefined) text += decodeEntities(piece[1]);
      else if (piece[0].startsWith('<w:tab')) text += ' ';
      else text += ' ';
    }
    if (!text) continue;
    runs.push({ text, bold, italic });
  }

  return runs;
}

function paragraphListInfo(pXml, numbering) {
  const numPr = pXml.match(/<w:numPr>([\s\S]*?)<\/w:numPr>/);
  if (!numPr) return null;
  const idMatch = numPr[1].match(/<w:numId\s+w:val="(\d+)"/);
  const ilvlMatch = numPr[1].match(/<w:ilvl\s+w:val="(\d+)"/);
  if (!idMatch) return null;
  const id = Number(idMatch[1]);
  const ilvl = ilvlMatch ? Number(ilvlMatch[1]) : 0;
  const format = numbering?.formats?.get(id)?.get(ilvl) || numbering?.formats?.get(id)?.get(0) || 'decimal';
  return { id, ilvl, format };
}

function parseNumbering(xml) {
  if (!xml) return { formats: new Map() };
  const formats = new Map();

  const abstractFormats = new Map();
  const abstractRe = /<w:abstractNum\s+w:abstractNumId="(\d+)"[^>]*>([\s\S]*?)<\/w:abstractNum>/g;
  let abstract;
  while ((abstract = abstractRe.exec(xml))) {
    const id = Number(abstract[1]);
    const levels = new Map();
    const lvlRe = /<w:lvl\s+w:ilvl="(\d+)"[^>]*>([\s\S]*?)<\/w:lvl>/g;
    let lvl;
    while ((lvl = lvlRe.exec(abstract[2]))) {
      const fmt = lvl[2].match(/<w:numFmt\s+w:val="([^"]+)"/);
      levels.set(Number(lvl[1]), fmt ? fmt[1] : 'decimal');
    }
    abstractFormats.set(id, levels);
  }

  const numRe = /<w:num\s+w:numId="(\d+)"[^>]*>([\s\S]*?)<\/w:num>/g;
  let num;
  while ((num = numRe.exec(xml))) {
    const id = Number(num[1]);
    const abs = num[2].match(/<w:abstractNumId\s+w:val="(\d+)"/);
    formats.set(id, abs ? abstractFormats.get(Number(abs[1])) || new Map() : new Map());
  }

  return { formats };
}

function parseRels(xml) {
  const rels = new Map();
  if (!xml) return rels;
  const relRe = /<Relationship\s+([^>]*)\/>/g;
  let rel;
  while ((rel = relRe.exec(xml))) {
    const attrs = rel[1];
    const id = attrs.match(/Id="([^"]+)"/);
    const target = attrs.match(/Target="([^"]+)"/);
    if (id && target) rels.set(id[1], target[1]);
  }
  return rels;
}

function cellParagraphs(tcXml) {
  const paragraphs = [];
  let cursor = 0;
  while (cursor < tcXml.length) {
    const para = takeElement(tcXml, 'p', cursor);
    if (!para) break;
    paragraphs.push(para.xml);
    cursor = para.end;
  }
  return paragraphs;
}

function parseTable(tblXml) {
  const rows = [];
  let cursor = 0;
  while (cursor < tblXml.length) {
    const row = takeElement(tblXml, 'tr', cursor);
    if (!row) break;
    const cells = [];
    let cellCursor = 0;
    while (cellCursor < row.xml.length) {
      const cell = takeElement(row.xml, 'tc', cellCursor);
      if (!cell) break;
      const paragraphs = cellParagraphs(cell.xml).map(p => paragraphRuns(p).map(r => r.text).join('').trim());
      cells.push(paragraphs.filter(Boolean));
      cellCursor = cell.end;
    }
    rows.push(cells);
    cursor = row.end;
  }
  return { type: 'tbl', rows };
}

function parseParagraph(pXml, numbering) {
  const runs = paragraphRuns(pXml);
  const imageMatch = pXml.match(/<a:blip[^>]*r:embed="([^"]+)"/);
  const list = paragraphListInfo(pXml, numbering);
  return {
    type: 'p',
    runs,
    text: runs.map(r => r.text).join('').trim(),
    list,
    image: imageMatch ? imageMatch[1] : null
  };
}

export function parseDocx(buffer) {
  const zip = readZip(buffer);
  const documentXml = zip.get('word/document.xml');
  if (!documentXml) throw new Error('word/document.xml is missing — not a valid DOCX file');
  const xml = documentXml.toString('utf8');

  const numbering = parseNumbering(zip.get('word/numbering.xml')?.toString('utf8'));
  const rels = parseRels(zip.get('word/_rels/document.xml.rels')?.toString('utf8'));

  const bodyStart = xml.indexOf('<w:body>');
  const bodyEnd = xml.lastIndexOf('</w:body>');
  if (bodyStart === -1 || bodyEnd === -1) throw new Error('word/document.xml has no w:body');
  const body = xml.slice(bodyStart + '<w:body>'.length, bodyEnd);

  const blocks = [];
  let cursor = 0;
  while (cursor < body.length) {
    const nextP = body.indexOf('<w:p', cursor);
    const nextTbl = body.indexOf('<w:tbl', cursor);
    const candidates = [nextP, nextTbl].filter(i => i !== -1);
    if (!candidates.length) break;
    const next = Math.min(...candidates);

    const head = body.slice(next, next + 6);
    if (head.startsWith('<w:tbl')) {
      const table = takeElement(body, 'tbl', next);
      blocks.push(parseTable(table.xml));
      cursor = table.end;
    } else {
      const para = takeElement(body, 'p', next);
      if (!para) break;
      blocks.push(parseParagraph(para.xml, numbering));
      cursor = para.end;
    }
  }

  const media = new Map();
  for (const [name, data] of zip.entries()) {
    if (name.startsWith('word/media/')) media.set(name, data);
  }

  return { blocks, media, rels, namespaces: { w: W_NS, r: R_NS } };
}

export function readDocxFromZip(zipBuffer, entryName) {
  const zip = readZip(zipBuffer);
  const entry = zip.get(entryName);
  if (!entry) {
    throw new Error(`"${entryName}" is not in the archive. Entries: ${[...zip.keys()].join(', ')}`);
  }
  return parseDocx(entry);
}
