const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const host = { innerHTML: '' };
let csv;
const document = {
  readyState: 'loading', addEventListener() {},
  querySelector() { return host; },
  createElement() { return { click() {} }; },
  body: { appendChild() {}, removeChild() {} }
};
const window = {};
const source = fs.readFileSync('assets/js/transaction-search.js', 'utf8').replace(
  '  if (document.readyState === "loading")',
  '  window.testTypes = { renderTable, saveCsv };\n  if (document.readyState === "loading")'
);
vm.runInNewContext(source, {
  window, document, setTimeout() {}, URL: { createObjectURL() { return 'blob:test'; }, revokeObjectURL() {} },
  Blob: class { constructor(parts) { csv = parts.join(''); } }
});

// The table shows spending and receipts as positive and credits and refunds as
// negative; the download keeps each amount exactly as recorded.
for (const [category, amount, label, shown] of [
  ['expense_credit', -51.66, 'Expense credit', '-$51.66'],
  ['expense', 51.66, 'Expense', '$51.66'],
  ['revenue', -51.66, 'Revenue receipt', '$51.66'],
  ['revenue_refund', 51.66, 'Revenue refund / reversal', '-$51.66'],
  ['adjustment', -51.66, 'Adjustment', '-$51.66']
]) {
  const row = { category, amount, fiscal_year: 2025, vendor_payee_public: 'Example', object_code: '552000', object_name: 'OPERATING SUPPLIES' };
  window.testTypes.renderTable([row]);
  assert(host.innerHTML.includes('class="wc-txn-type">' + label + '</span>' + shown + '</td>'), category + ' label and amount in the table');
  assert.equal(host.innerHTML.includes(' is-revenue'), category === 'revenue');
  assert.equal(host.innerHTML.includes(' is-credit'), shown.startsWith('-'));
  assert(host.innerHTML.includes('>Operating Supplies</td>'));
  assert(!host.innerHTML.includes('Document #'));
  window.testTypes.saveCsv([row], 'test.csv');
  const [header, line, ...rest] = csv.replace(/^\ufeff/, '').split('\n');
  assert.equal(header, 'Fiscal Year,Date,Vendor/Payee,Description,Account Code,Account,Type,Department Code,Department / Program,Fund Code,Amount');
  assert.equal(line, '2025,,Example,,552000,Operating Supplies,' + label + ',,,,' + amount);
  assert.equal(rest.length, 0);
}
// Text that a spreadsheet would run as a formula is made harmless.
window.testTypes.saveCsv([{ category: 'expense', amount: 1, vendor_payee_public: '=SUM(A1)' }], 'test.csv');
assert(csv.includes(",'=SUM(A1),"));
window.testTypes.renderTable([{ amount: -10 }]);
assert(host.innerHTML.includes('>Adjustment</span>'));
window.testTypes.renderTable([{ object_name: 'FICA TAXES & MEDICARE' }]);
assert(host.innerHTML.includes('>FICA Taxes &amp; Medicare</td>'));
console.log('PASS: credits, expenses, receipts, refunds and unknown rows have distinct labels; CSV preserves type and signed amount.');
