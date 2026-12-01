// Set CODE_<department key> in Script Properties before issuing an access code.
const BUDGET_SHEET_ID = '10hlNHerhDutSavozvfIcWiDnxHpL23Ay51YjENYsBQ0';
const BUDGET_HEADERS = ['Draft ID', 'Department', 'Department Code', 'Fiscal Year',
  'Status', 'Prepared By', 'Requestor Email', 'Created At', 'Updated At', 'Submitted At', 'Payload JSON'];

function doPost(event) {
  let lock;
  try {
    const input = JSON.parse(event.postData.contents);
    if (!/^[a-z0-9-]{1,120}$/.test(input.key) ||
        !['load', 'save', 'submit'].includes(input.action)) {
      throw new Error('Invalid budget request.');
    }
    const code = PropertiesService.getScriptProperties().getProperty('CODE_' + input.key);
    if (!code || code.length < 20 || code !== input.code) {
      throw new Error('The access code does not match this department.');
    }
    lock = LockService.getScriptLock();
    lock.waitLock(10000);
    const sheet = SpreadsheetApp.openById(BUDGET_SHEET_ID).getSheetByName('Sheet1');
    if (!sheet || sheet.getRange(1, 1, 1, BUDGET_HEADERS.length).getValues()[0]
        .some((label, index) => label !== BUDGET_HEADERS[index])) {
      throw new Error('The budget sheet needs its original header row.');
    }
    const last = sheet.getLastRow();
    const match = last > 1 && sheet.getRange(2, 1, last - 1, 1)
      .createTextFinder(input.key).matchEntireCell(true).findNext();
    const row = match ? match.getRow() : last + 1;
    const old = match ? sheet.getRange(row, 1, 1, sheet.getLastColumn()).getValues()[0] : [];
    const prior = match ? JSON.parse(old.slice(10).join('')) : null;
    if (input.action === 'load' || old[4] === 'Submitted') {
      return budgetReply({ success: true, record: prior });
    }
    if ((prior ? prior.revision : 0) !== input.revision) {
      throw new Error('Someone saved a newer draft. Reload the page and unlock to open the latest draft before saving again.');
    }
    if (!input.draft || !input.draft.sections || input.draft.fiscalYear !== '2027-2028') {
      throw new Error('Invalid draft data.');
    }
    const now = new Date().toISOString();
    const submitted = input.action === 'submit';
    const record = { revision: input.revision + 1, draft: input.draft, savedAt: now,
      receipt: submitted ? { requestId: 'FY28-' + Utilities.getUuid(), submittedAt: now } : null };
    const serialized = JSON.stringify(record);
    if (serialized.length > 15500000) throw new Error('This request exceeds the storage limit.');
    const chunks = [];
    for (let start = 0; start < serialized.length; start += 40000) {
      // Store as literal text, including chunks whose first character is '='.
      chunks.push("'" + serialized.slice(start, start + 40000));
    }
    const literal = value => "'" + String(value || '').slice(0, 250);
    const cells = [input.key, literal(input.draft.department), literal(input.departmentCode),
      "'2027-2028", submitted ? 'Submitted' : 'Draft', '', '', old[7] || now, now,
      submitted ? now : '', ...chunks];
    while (cells.length < old.length) cells.push('');
    if (sheet.getMaxColumns() < cells.length) {
      sheet.insertColumnsAfter(sheet.getMaxColumns(), cells.length - sheet.getMaxColumns());
    }
    if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 1);
    sheet.getRange(row, 1, 1, cells.length).setValues([cells]);
    SpreadsheetApp.flush();
    return budgetReply({ success: true, record });
  } catch (error) {
    return budgetReply({ success: false, error: error.message });
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

function budgetReply(result) {
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
