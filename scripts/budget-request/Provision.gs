// Run from the Apps Script editor as the sheet owner.
function provisionDepartmentCodes() {
  const departments = [
    'board-of-county-commissioners',
    'building-construction-and-maintenance',
    'building-department',
    'code-compliance',
    'county-administration',
    'eagle-springs-golf-and-recreation-center',
    'eagle-springs-grill',
    'emergency-management',
    'engineering-department',
    'environmental-resources',
    'extension-office',
    'geographic-info-systems',
    'housing-and-urban-development',
    'human-resources',
    'libraries',
    'mosquito-control',
    'mossy-head-wastewater-treatment-facility',
    'office-of-management-and-budget',
    'office-of-the-county-attorney',
    'planning',
    'probation',
    'public-works',
    'purchasing',
    'recreation',
    'soil-conservation',
    'solid-waste',
    'tourism-administration',
    'tourism-administration-administration',
    'tourism-administration-tourism-administration',
    'tourism-administration-sales-and-visitor-center',
    'tourism-administration-sales-and-visitors-center',
    'tourism-administration-communications',
    'tourism-administration-marketing',
    'tourism-administration-north-walton-tourist-development-tax',
    'tourism-administration-tourism-north-walton',
    'tourism-beach-operations',
    'tourism-beach-operations-beach-operations',
    'tourism-beach-operations-tourism-beach-operations',
    'tourism-beach-operations-beach-code-enforcement',
    'tourism-beach-operations-beach-renourishment',
    'tourism-beach-operations-beach-tram',
    'tourism-beach-operations-tourism-beach-tram',
    'tourism-beach-safety',
    'tourism-lifeguard-services-and-beach-safety',
    'veteran-services',
  ];
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const book = SpreadsheetApp.openById(BUDGET_SHEET_ID);
    const sheet = book.getSheetByName('Department Access Codes') ||
      book.insertSheet('Department Access Codes');
    const existing = properties.getProperties();
    const updates = {};
    const rows = departments.map(department => {
      const key = 'CODE_' + department;
      const code = existing[key] || Utilities.getUuid().replace(/-/g, '');
      if (!existing[key]) updates[key] = code;
      return [department, code];
    });
    properties.setProperties(updates);
    sheet.getRange(1, 1, rows.length + 1, 2)
      .setValues([['Department', 'Access code'], ...rows]);
    sheet.setFrozenRows(1);
  } finally {
    lock.releaseLock();
  }
}

// Set ROTATE_DEPARTMENT to a key from the Department Access Codes tab,
// then run this function. A successful run clears the setting.
function rotateDepartmentCode() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const key = properties.getProperty('ROTATE_DEPARTMENT');
    if (!key || !/^[a-z0-9-]{1,120}$/.test(key)) {
      throw new Error('Set ROTATE_DEPARTMENT to a department key before running.');
    }
    const sheet = SpreadsheetApp.openById(BUDGET_SHEET_ID)
      .getSheetByName('Department Access Codes');
    if (!sheet || sheet.getLastRow() < 2) throw new Error('Department code list is missing.');
    const department = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1)
      .createTextFinder(key).matchEntireCell(true).matchCase(true).findNext();
    if (!department || !properties.getProperty('CODE_' + key)) {
      throw new Error('No existing access code matches that department key.');
    }
    const code = Utilities.getUuid().replace(/-/g, '').toLowerCase();
    properties.setProperty('CODE_' + key, code);
    department.offset(0, 1).setNumberFormat('@').setValue(code);
    SpreadsheetApp.flush();
    properties.deleteProperty('ROTATE_DEPARTMENT');
  } finally {
    lock.releaseLock();
  }
}
