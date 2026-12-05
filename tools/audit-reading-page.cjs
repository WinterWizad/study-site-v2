// DOM audit for a reading page (documents converted from the study .docx).
// Numbers only — no screenshots, no audio.
//
//   node tools/audit-reading-page.cjs /bi/unit-1.html
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const ROUTE = process.argv[2] || '/bi/unit-1.html';
const PORT = 8099;

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  let file = path.join(DIST, url);
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  res.end(fs.readFileSync(file));
});

(async () => {
  await new Promise(resolve => server.listen(PORT, resolve));
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto(`http://127.0.0.1:${PORT}${ROUTE}`, { waitUntil: 'load' });
  await page.evaluate(async () => { if (document.fonts) await document.fonts.ready; });

  const report = await page.evaluate(() => {
    const doc = document.querySelector('.doc-body');
    if (!doc) return { error: 'no .doc-body on this page' };
    const docStyle = getComputedStyle(doc);
    const table = doc.querySelector('table');
    const h2 = doc.querySelector('h2');
    const outline = document.querySelector('.unit-outline');
    const outlineStyle = outline ? getComputedStyle(outline) : null;
    const images = [...doc.querySelectorAll('img')].map(img => ({
      src: img.getAttribute('src'),
      natural: `${img.naturalWidth}x${img.naturalHeight}`,
      rendered: `${Math.round(img.getBoundingClientRect().width)}x${Math.round(img.getBoundingClientRect().height)}`,
      loaded: img.complete && img.naturalWidth > 0
    }));
    const body = document.body;
    return {
      docFont: docStyle.fontFamily,
      docFontSize: docStyle.fontSize,
      docLineHeight: docStyle.lineHeight,
      docWidth: Math.round(doc.getBoundingClientRect().width),
      h2Color: h2 ? getComputedStyle(h2).color : null,
      h2Size: h2 ? getComputedStyle(h2).fontSize : null,
      tableFont: table ? getComputedStyle(table).fontSize : null,
      tableBorder: table ? getComputedStyle(table.querySelector('td')).borderTopColor : null,
      outlinePresent: Boolean(outline),
      outlineBorder: outlineStyle ? outlineStyle.borderTopColor : null,
      outlineItems: document.querySelectorAll('.unit-outline-list li').length,
      headings: { h2: doc.querySelectorAll('h2').length, h3: doc.querySelectorAll('h3').length, h4: doc.querySelectorAll('h4').length },
      tables: doc.querySelectorAll('table').length,
      images,
      horizontalOverflow: body.scrollWidth > window.innerWidth + 1,
      scrollWidth: body.scrollWidth,
      innerWidth: window.innerWidth,
      pageHeight: document.documentElement.scrollHeight,
      anchorVisible: Boolean(document.querySelector('.heading-anchor') && getComputedStyle(document.querySelector('.heading-anchor')).display !== 'none')
    };
  });

  console.log(ROUTE);
  console.log(JSON.stringify(report, null, 2));
  console.log('browser errors:', errors.length ? errors : 'none');

  await browser.close();
  server.close();
})();
