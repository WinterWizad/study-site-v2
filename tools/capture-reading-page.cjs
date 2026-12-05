// Visual check for a reading page. Captures the top of the page and, when a
// table exists, the first table. One page at a time, silent.
//
//   node tools/capture-reading-page.cjs /bi/unit-1.html reading-page-bi-unit-1
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const ROUTE = process.argv[2] || '/bi/unit-1.html';
const NAME = process.argv[3] || 'reading-page';
const PORT = 8098;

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
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${PORT}${ROUTE}`, { waitUntil: 'load' });
  await page.evaluate(async () => { if (document.fonts) await document.fonts.ready; });

  const out = path.join(ROOT, `${NAME}.png`);
  await page.screenshot({ path: out });
  console.log(out);

  const hasTable = await page.evaluate(() => {
    const table = document.querySelector('.doc-body table');
    if (!table) return false;
    const candidates = [table.closest('.content'), document.querySelector('.layout'), document.scrollingElement].filter(Boolean);
    const scroller = candidates.find(el => el.scrollHeight > el.clientHeight + 50);
    if (scroller && scroller !== document.scrollingElement) {
      scroller.scrollTop = table.offsetTop - scroller.clientHeight / 2;
    } else {
      table.scrollIntoView({ block: 'center' });
    }
    return true;
  });

  if (hasTable) {
    await page.waitForTimeout(500);
    const out2 = path.join(ROOT, `${NAME}-tables.png`);
    await page.screenshot({ path: out2 });
    console.log(out2);
  }

  await browser.close();
  server.close();
})();
