import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
const root = process.cwd();
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json' })[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  browser = await chromium.launch({ headless: true, timeout: 20000 });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort());
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const base = 'http://127.0.0.1:' + server.address().port;
  await page.goto(base + '/pages/office-of-management-and-budget.html?embed=department-popup', {waitUntil:'domcontentloaded'});
  await page.waitForSelector('.wc-change-ledger',{state:'attached',timeout:10000});
  await page.locator('[data-dept-tab="budget"]').click();
  const section = page.locator('.wc-change-ledger');
  const visibleRows = () => section.locator('.wc-mobile-budget-table tr').evaluateAll(rows => rows.filter(row => row.offsetHeight).map(row => ({
    kind: row.className, cells: Array.from(row.cells).filter(cell => cell.offsetWidth).map(cell => cell.innerText.trim())
  })));
  const rows = await visibleRows();
  assert.deepEqual(rows[0].cells.slice(-3), ['FY 2026 Budget', 'FY 2027 Final', 'Change']);
  const number = value => Number(value.replace('−', '-').replace(/[+$,]/g, ''));
  const lines = rows.filter(row => /detail-row/.test(row.kind) && !/subtotal/.test(row.kind));
  for (const line of lines) assert.equal(number(line.cells.at(-1)), number(line.cells.at(-2)) - number(line.cells.at(-3)), line.cells.join(' '));
  assert.equal(lines.reduce((sum, line) => sum + number(line.cells.at(-1)), 0), -299682, 'Visible lines add up to the change');
  const totals = kind => rows.find(row => row.kind.includes(kind)).cells.slice(-3);
  assert.deepEqual(totals('wc-change-operating-row'), ['$1,374,708', '$1,075,026', '−$299,682']);
  assert.deepEqual(totals('wc-table-total-row'), ['$1,524,708', '$1,075,026', '−$449,682']);
  assert.deepEqual(await section.locator('.wc-change-reason:visible').allInnerTexts(), ['−$19,365', '−$1,815', '−$1,559', '−$13,500', '+$1,000', '+$500', '−$1,000', '−$2,000', '+$1,000', '−$260,000', '−$1,000', '−$150,000'], 'Only lines with a change note are clickable');
  await section.locator('.wc-change-reason:visible', { hasText: '260,000' }).click();
  const popup = page.locator('.wc-budget-detail-modal:not([hidden])');
  assert.match(await popup.innerText(), /OpenGov[\s\S]*\$280,000[\s\S]*\$20,000[\s\S]*−\$260,000/);
  await popup.locator('.wc-budget-detail-close').click();
  await popup.waitFor({ state: 'hidden' });
  await section.locator('.wc-fy-column-toggle-button').click();
  assert.equal(await section.locator('.wc-change-operating-row').isVisible(), false, 'Prior-year view keeps its own layout');
  await section.locator('.wc-fy-column-toggle-button').click();
  assert.equal(await section.locator('.wc-change-operating-row').isVisible(), true);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'No page-wide mobile overflow');
  assert.deepEqual(errors, []);
  await page.goto(base + '/pages/human-resources.html?embed=department-popup', {waitUntil:'domcontentloaded'});
  await page.waitForSelector('[data-dept-panel="overview"]');
  await page.waitForSelector('.wc-change-ledger', {state:'attached'});
  assert.equal(await page.locator('.wc-change-reason').count(), 0, 'No note where equipment did not go down');
  assert.equal(await page.locator('.wc-change-help').innerText(), 'Compares FY 2027 with FY 2026 where possible.');
  // Itemized accounts and capital items compare by total, never line by line.
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(base + '/pages/building-construction-and-maintenance.html?embed=department-popup', {waitUntil:'domcontentloaded'});
  await page.waitForSelector('.wc-change-ledger', {state:'attached'});
  await page.locator('[data-dept-tab="budget"]').click();
  const building = await page.locator('.wc-change-ledger .wc-change-table tr').evaluateAll(rows => rows.filter(row => row.offsetHeight).map(row => Array.from(row.cells).map(cell => cell.innerText.trim())));
  assert.deepEqual(building.filter(cells => cells[1] === '534000').map(cells => cells.at(-1)), ['', '', '+$15,000']);
  // The one note outside OMB: fewer vehicles and less equipment, with its share of the decrease.
  assert.equal(await page.locator('.wc-change-reason').count(), 1);
  await page.locator('.wc-change-reason').click();
  assert.match(await page.locator('.wc-change-reason-text').innerText(), /did not request as many vehicles.*\$176,000 of the \$1,031,000 decrease/);
  assert.ok(building.filter(cells => cells[1] === '564000').every(cells => cells.at(-1) === ''));
  console.log('PASS: OMB ledger change columns, totals, prior-year view, mobile width, other departments, and the equipment note.');
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
