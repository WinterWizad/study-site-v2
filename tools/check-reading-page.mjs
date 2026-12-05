// Fidelity check: every heading, table and figure in a converted markdown
// must survive into the built reading page, and every outline anchor must
// resolve to a heading that exists.
//
//   node tools/check-reading-page.mjs bi 2
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const subject = process.argv[2] || 'bi';
const unit = process.argv[3] || '1';

const md = fs.readFileSync(path.join(ROOT, 'docs', subject, `unit-${unit}.md`), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'dist', subject, `unit-${unit}.html`), 'utf8');

const stripTags = s => s.replace(/<[^>]+>/g, '').replace(/&/g, '&').replace(/</g, '<').replace(/>/g, '>').replace(/"/g, '"').trim();

const headings = [...md.matchAll(/^(#{2,5})\s+(.+)$/gm)].map(m => ({ level: m[1].length, text: m[2].trim() }));
const missingHeadings = headings.filter(h => !html.includes(stripTags(h.text)) && !html.includes(h.text));

const tablesMd = (md.match(/^\|.*\|$/gm) || []).length;
const tablesHtml = (html.match(/<table/g) || []).length;
const figuresMd = (md.match(/!\[/g) || []).length;
const figuresHtml = (html.match(/<img /g) || []).length;

const ids = new Set([...html.matchAll(/<h[23] id="([^"]+)"/g)].map(m => m[1]));
const outlineLinks = [...html.matchAll(/<a href="#([^"]+)">/g)].map(m => m[1]);
const brokenAnchors = outlineLinks.filter(id => !ids.has(id));

const forbidden = ['Learn in Motion', 'Memory hook', 'Trap:', 'Coverage Map', 'Self-Test', 'Sixty-Second', '\u{1F3AF}', '\u{1F9E0}'];
const present = forbidden.filter(f => html.includes(f));

console.log(JSON.stringify({
  subject, unit,
  headingsInMd: headings.length,
  headingsMissingFromPage: missingHeadings.map(h => h.text),
  tablesMd, tablesHtml,
  figuresMd, figuresHtml,
  outlineLinks: outlineLinks.length,
  brokenAnchors,
  forbiddenPresent: present,
  h3QuestionHeadings: headings.filter(h => h.level === 3).length
}, null, 2));
