// Set REOPEN_DEPARTMENT to the Draft ID from Sheet1, then run this in the editor.
function reopenBudgetRequest() {
  const properties = PropertiesService.getScriptProperties();
  const key = properties.getProperty('REOPEN_DEPARTMENT');
  if (!key || !/^[a-z0-9-]{1,120}$/.test(key)) {
    throw new Error('Set REOPEN_DEPARTMENT to the Draft ID before running.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const book = SpreadsheetApp.openById(BUDGET_SHEET_ID);
    const sheet = book.getSheetByName('Sheet1');
    if (!sheet || sheet.getLastRow() < 2) throw new Error('No budget requests found.');
    const match = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1)
      .createTextFinder(key).matchEntireCell(true).matchCase(true).findNext();
    if (!match) throw new Error('No budget request matches that Draft ID.');
    const range = sheet.getRange(match.getRow(), 1, 1, sheet.getLastColumn());
    const row = range.getValues()[0];
    const record = JSON.parse(row.slice(10).join(''));
    if (row[4] !== 'Submitted' || !record.receipt?.requestId) {
      throw new Error('This budget request is not submitted.');
    }

    const archive = book.getSheetByName('Submission History') ||
      book.insertSheet('Submission History');
    const width = row.length + 1;
    if (archive.getMaxColumns() < width) {
      archive.insertColumnsAfter(archive.getMaxColumns(), width - archive.getMaxColumns());
    }
    if (!archive.getLastRow()) {
      archive.getRange(1, 1, 1, BUDGET_HEADERS.length + 1)
        .setValues([['Request ID', ...BUDGET_HEADERS]]);
      archive.setFrozenRows(1);
    }
    const count = archive.getLastRow() - 1;
    const id = record.receipt.requestId;
    const alreadyArchived = count > 0 && archive.getRange(2, 1, count, 1)
      .createTextFinder(id).matchEntireCell(true).matchCase(true).findNext();
    const literal = value => typeof value === 'string' && value ? "'" + value : value;
    if (!alreadyArchived) {
      const next = archive.getLastRow() + 1;
      if (next > archive.getMaxRows()) archive.insertRowsAfter(archive.getMaxRows(), 1);
      archive.getRange(next, 1, 1, width).setValues([[literal(id), ...row.map(literal)]]);
      SpreadsheetApp.flush();
    }

    record.revision += 1;
    record.receipt = null;
    record.savedAt = new Date().toISOString();
    row[4] = 'Draft';
    row[8] = record.savedAt;
    row[9] = '';
    row.fill('', 10);
    const json = JSON.stringify(record);
    for (let offset = 0; offset < json.length; offset += 40000) {
      row[10 + offset / 40000] = json.slice(offset, offset + 40000);
    }
    range.setValues([row.map(literal)]);
    SpreadsheetApp.flush();
    properties.deleteProperty('REOPEN_DEPARTMENT');
  } finally {
    lock.releaseLock();
  }
}
