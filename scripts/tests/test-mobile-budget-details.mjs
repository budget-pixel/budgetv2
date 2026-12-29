import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Start the local site on port 8767 before running this interaction check.
const base = process.env.BUDGET_TEST_URL || 'http://127.0.0.1:8767';
const browser = await chromium.launch({ headless: true });
try {
  await Promise.all([320, 390, 1440].map(async width => {
    const phone = width <= 700;
    const context = await browser.newContext({
      viewport: { width, height: 844 }, isMobile: phone, hasTouch: phone
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    await page.locator('.wc-home-start').click();
    // Phones open the explorer as its own page; larger screens open it in a dialog.
    if (phone) await page.waitForURL('**/budget-explorer.html*');
    else await page.waitForFunction(() => !!document.querySelector('[data-budget-landing-frame]')?.contentWindow?.WCHomeExplorer);
    const home = phone ? page.mainFrame() : page.frames().find(frame => frame.url().includes('budget-explorer.html'));
    await home.waitForFunction(() => !!window.WCHomeExplorer);
    // The search box in the explorer's header is hidden on phones.
    if (!phone) {
      const search = home.locator('#wcHomeBudgetSearch');
      await search.fill('road');
      await home.locator('#wcHomeSearchDropdown').waitFor();
      await search.press('Escape');
      assert(await home.locator('#wcHomeSearchDropdown').isHidden());
      assert(await page.locator('[data-budget-landing-dialog]').isVisible());
      assert.equal(await search.inputValue(), 'road');
      assert(await search.evaluate(element => element === document.activeElement));
      await search.fill('');
    }
    await home.evaluate(() => WCHomeExplorer.openDepartmentModal('pages/mosquito-control.html', 'Mosquito Control'));
    await home.locator('.wc-home-department-modal.is-loading').waitFor({ state: 'hidden' });
    const department = page.frames().find(frame => frame.url().includes('/pages/mosquito-control.html'));
    const budgetTab = department.locator('[data-dept-tab="budget"]');
    await budgetTab.waitFor();
    if (phone) await budgetTab.tap();
    else await budgetTab.click();
    assert.equal(await department.locator('.wc-budget-detail-modal:not([hidden])').count(), 0, 'Tabs are built without opening a popup');
    const ledger = department.locator('[data-dept-panel="budget"] > .wc-dept-beta-ledger').first();
    await ledger.waitFor();
    const body = ledger.locator('.wc-dept-beta-ledger-body');
    const cards = body.locator('.wc-mobile-budget-lines');
    // The tab shows the ledger table at every width; the card list stays hidden.
    assert.equal(await cards.isVisible(), false);
    assert(await body.locator('.wc-mobile-budget-table').isVisible());
    // The itemized lines on screen add up to the ledger's total.
    const amounts = await body.evaluate(element => {
      const value = row => Number(row.querySelector('td.wc-fy-2027')?.textContent.replace(/[^0-9.-]/g, '')) || 0;
      const rows = [...element.querySelectorAll('.wc-mobile-budget-table tbody tr')].filter(row => row.getClientRects().length);
      return {
        lines: rows.filter(row => !row.matches('.wc-table-subtotal-row,.wc-table-total-row,.wc-profile-capital-total-row')).reduce((sum, row) => sum + value(row), 0),
        total: rows.filter(row => row.matches('.wc-table-total-row')).reduce((sum, row) => sum + value(row), 0)
      };
    });
    assert(amounts.total > 0);
    assert.equal(amounts.lines, amounts.total, 'Lines add up to the ledger total');
    if (phone) {
      assert.equal(await home.locator('.wc-home-department-modal-head').isVisible(), false);
    }
    await ledger.locator('.wc-fy-column-toggle-button').click();
    assert(await body.locator('td.wc-prior-year:visible').count() > 0, 'Prior years are shown');
    assert.deepEqual(errors, []);
    console.log(`PASS: ${width}px budget tab, amounts and prior years`);
    await context.close();
  }));
} finally {
  await browser.close();
}
