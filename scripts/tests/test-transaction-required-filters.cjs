const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const nodes = new Map();
function node(selector) {
  if (!nodes.has(selector)) nodes.set(selector, { innerHTML: '', textContent: '', setAttribute() {} });
  return nodes.get(selector);
}
const form = { kind: { value: 'expense' }, year: { value: '2025' }, departmentCodes: { value: '00117020', selectedOptions: [{ textContent: 'Libraries' }] }, accountCode: { value: '552000' }, sort: { value: 'date_desc' } };
nodes.set('#txnFilters', form);
const calls = [];
const downloads = [];
const window = { WCSupabaseData: { searchTransactions: async (filters, page) => {
  calls.push({ filters, page });
  return { rows: [], count: 0 };
}, exportTransactions: async filters => {
  downloads.push(filters);
  return [];
} } };
const source = fs.readFileSync('assets/js/transaction-search.js', 'utf8').replace(
  '  if (document.readyState === "loading")',
  '  window.testSearch = { runSearch, updateSearchButton, downloadAllResults, setVendor(value) { activeVendor = value; } };\n  if (document.readyState === "loading")'
);
vm.runInNewContext(source, { window, document: { readyState: 'loading', addEventListener() {}, querySelector: node, querySelectorAll: () => [] } });

(async () => {
  for (const key of ['kind', 'year', 'departmentCodes', 'accountCode']) {
    const value = form[key].value;
    form[key].value = '';
    await window.testSearch.runSearch(true);
    window.testSearch.downloadAllResults();
    assert.equal(calls.length, 0, key + ' must be selected before querying');
    assert.equal(downloads.length, 0, key + ' must be selected before downloading');
    assert.equal(node('#txnSearch').disabled, true);
    form[key].value = value;
  }
  window.testSearch.updateSearchButton();
  assert.equal(node('#txnSearch').disabled, false);
  await window.testSearch.runSearch(true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].filters.type, 'expense');
  assert.equal(calls[0].filters.year, '2025');
  assert.equal(calls[0].filters.departmentCodes.join(','), '00117020');
  assert.equal(calls[0].filters.accountCode, '552000');

  // Revenue is countywide, so it needs a type, year and account but no department.
  form.kind.value = 'revenue';
  form.departmentCodes.value = '';
  form.accountCode.value = '';
  await window.testSearch.runSearch(true);
  assert.equal(calls.length, 1, 'revenue still needs an account');
  form.accountCode.value = '312600';
  await window.testSearch.runSearch(true);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].filters.departmentCodes.length, 0);

  // Browsing one vendor is already narrow, so it runs without the other filters.
  form.year.value = '';
  form.accountCode.value = '';
  window.testSearch.setVendor({ vendor: 'EXAMPLE VENDOR', year: '' });
  await window.testSearch.runSearch(true);
  assert.equal(calls.length, 3);
  assert.equal(calls[2].filters.vendor, 'EXAMPLE VENDOR');
  assert.equal(calls[2].filters.kind, 'expense');
  console.log('PASS: missing filters never search or download; scoped, revenue and vendor searches each query once.');
})().catch(error => { console.error(error); process.exitCode = 1; });
