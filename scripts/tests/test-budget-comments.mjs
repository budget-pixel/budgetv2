// "Send a comment" button: on every page that has it, it opens the County form
// in a new tab. The County website is replaced by a stand-in; nothing is sent.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
const root = process.cwd();
const FORM = 'https://www.mywaltonfl.gov/FormCenter/OMB-19/Budget-Comment-163';
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json' })[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch();
try {
  const errors = [];
  const context = async viewport => {
    const made = await browser.newContext({ viewport });
    made.setDefaultTimeout(12000);
    await made.route('**/*', route => {
      const url = route.request().url();
      if (url === FORM) return route.fulfill({ contentType: 'text/html', body: 'County form' });
      return new URL(url).hostname === '127.0.0.1' ? route.continue() : route.abort();
    });
    made.on('weberror', error => errors.push(error.page()?.url() + ': ' + error.error().message));
    return made;
  };
  const desktop = await context({ width: 1200, height: 850 });
  const phone = await context({ width: 390, height: 800 });
  const popup = '?embed=department-popup';
  const opensForm = async (page, scope = page) => {
    const [tab] = await Promise.all([page.context().waitForEvent('page'), scope.locator('.wc-comment-open-button').click()]);
    await tab.waitForURL(FORM);
    await tab.close();
    assert.ok(page.url().startsWith(base), 'the budget page stays open');
  };

  const files = fs.readdirSync('pages').filter(file => file.endsWith('.html') && /budget-comments\.min\.js/.test(fs.readFileSync('pages/' + file, 'utf8')) && file !== 'cip-project.html');
  assert.equal(files.length, 46);
  const queue = [...files];
  const worker = async () => {
    const page = await desktop.newPage();
    for (let file = queue.shift(); file; file = queue.shift()) {
      await page.goto(base + '/pages/' + file + popup, { waitUntil: 'domcontentloaded' });
      const button = page.locator('.wc-comment-open-button');
      await button.waitFor();
      assert.equal(await button.count(), 1, file);
      assert.deepEqual(await button.evaluate(a => [a.href, a.target, a.textContent]), [FORM, '_blank', 'Send a comment'], file);
    }
    await opensForm(page);
    await page.close();
  };
  const project = async () => {
    const page = await phone.newPage();
    await page.goto(base + '/pages/cip-project.html' + popup, { waitUntil: 'domcontentloaded' });
    const slug = await page.waitForFunction(() => { const p = (window.wcCipProjects || []).find(item => item.slug || item.name || item.title);
      return p && String(p.slug || p.name || p.title).trim().toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }).then(handle => handle.jsonValue());
    assert.equal(await page.locator('.wc-comment-open-button').count(), 0, 'no button when there is no project');
    await page.goto(base + '/pages/cip-project.html' + popup + '&project=' + slug, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#app .page-title');
    await opensForm(page);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'fits a phone');
    await page.close();
  };
  // As residents see it: a department page inside the Budget Explorer popup.
  const inPopup = async () => {
    const page = await desktop.newPage();
    await page.goto(base + '/pages/libraries.html', { waitUntil: 'domcontentloaded' });
    let frame;
    for (let tries = 0; tries < 60 && !frame; tries += 1) {
      for (const each of page.frames()) if (await each.locator('.wc-comment-open-button').count().catch(() => 0)) frame = each;
      if (!frame) await page.waitForTimeout(200);
    }
    assert.ok(frame && frame !== page.mainFrame(), 'the department opens in the popup');
    await opensForm(page, frame);
    await page.close();
  };
  await Promise.all([worker(), worker(), worker(), worker(), project(), inPopup()]);
  assert.deepEqual(errors, []);
  console.log('PASS: the comment button opens the County form in a new tab on ' + (files.length + 1) + ' pages, in the popup, and on phones.');
} finally {
  await browser.close();
  server.close();
}
