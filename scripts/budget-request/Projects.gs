// Capital project updates (pages/capital-project-updates.html).
// Lives in the same Apps Script project as Code.gs and uses the same access
// codes. Staff can change only the columns in PROJECT_FIELDS. FY 2027 amounts
// (the adopted budget) and project numbers are never written here. A new
// project's name, fund, type and department are set once, when it is added.
//
// Setup: set the CIP_SHEET_ID script property to the ID of the capital
// project Google Sheet (the long part of its address between /d/ and /edit).
const PROJECT_TAB_GID = 1388930304;
const PROJECT_NAME_COLUMN = 'Budget Project Name(s)';
const PROJECT_LOG_TAB = 'Project Update Log';
const PROJECT_DELETED_TAB = 'Deleted Projects';
// Access code key -> the sheet's Dept values that code may edit. '' is a
// project with no Dept in the sheet. Engineering manages the Public Works
// capital program, so both see the same projects.
const PROJECT_DEPARTMENTS = {
  'engineering-department': ['engineering', 'public works', ''],
  'public-works': ['engineering', 'public works', ''],
  'tourism-beach-operations': ['beach operations'],
  'building-construction-and-maintenance': ['building & construction maintenance', 'building and construction maintenance'],
  'county-administration': ['administration']
};
const PROJECT_PHASES = ['None', 'Identification', 'Report/Study', 'Preliminary Engineering', 'Design', 'Design & Permitting',
  'Permitting', 'Bidding', 'Design & Construction', 'Construction', 'On Hold', 'Complete', 'Cancelled'];
const PROJECT_STATUSES = ['', 'Programmed', 'In Progress', 'On Hold', 'Complete', 'Cancelled'];
const PROJECT_FIELDS = {
  'Project Narrative': { max: 4000 },
  'Project Manager': { max: 250 },
  'Commissioner District': { list: ['', 'District 1', 'District 2', 'District 3', 'District 4', 'District 5', 'Countywide'] },
  'Location Name': { max: 250 },
  'Project Phase': { list: PROJECT_PHASES },
  'Status': { list: PROJECT_STATUSES },
  'Start Date': { date: true },
  'Estimated Completion Date': { date: true },
  'YouTube Video URL': { max: 250, video: true }
};
// Each project can also list up to three phases of its own.
const PROJECT_PHASE_NAMES = ['', 'Report', 'Report/Study', 'Preliminary Engineering', 'Design', 'Design & Permitting', 'Permitting',
  'Bidding', 'Design & Construction', 'Construction'];
[1, 2, 3].forEach(n => {
  PROJECT_FIELDS['Phase ' + n + ' Name'] = { list: PROJECT_PHASE_NAMES };
  PROJECT_FIELDS['Phase ' + n + ' Status'] = { list: PROJECT_STATUSES };
  PROJECT_FIELDS['Phase ' + n + ' Start Date'] = { date: true };
  PROJECT_FIELDS['Phase ' + n + ' Complete Date'] = { date: true };
});
// Yearly amounts, except FY 2027. The sheet spells the 2022 column with a space.
const PROJECT_PLAN_AMOUNTS = ['FY2028 Proposed', 'FY2029 Proposed', 'FY2030 Proposed', 'FY2031 Proposed'];
const PROJECT_TOTAL_COLUMN = 'Total FY2027-FY2031';
['FY 2022 Proposed', 'FY2023 Proposed', 'FY2024 Proposed', 'FY2025 Proposed', 'FY2026 Proposed'].concat(PROJECT_PLAN_AMOUNTS)
  .forEach(name => { PROJECT_FIELDS[name] = { amount: true }; });
// Set only when a project is added.
const PROJECT_NEW_FIELDS = {
  'Budget Fund(s)': ['Capital Projects Fund', 'Transportation Fund', 'Tourist Development Fund', 'Grant Funded', 'Sheriff Fund'],
  'Project Type': ['Roads, Intersections & Bridges', 'Drainage', 'Sidewalks & Multi-use Paths', 'Parks & Recreation', 'Facilities']
};
// The Dept a new project gets, by access code key. OMB picks one of these.
const PROJECT_NEW_DEPT = {
  'engineering-department': 'Engineering', 'public-works': 'Public Works', 'tourism-beach-operations': 'Beach Operations',
  'building-construction-and-maintenance': 'Building & Construction Maintenance', 'county-administration': 'Administration'
};

function projectRequest(input) {
  const properties = PropertiesService.getScriptProperties();
  const key = String(input.key || '');
  const isOmb = Boolean(input.code) && ombCodes(properties).includes(input.code);
  const own = Object.prototype.hasOwnProperty.call(PROJECT_DEPARTMENTS, key) ? properties.getProperty('CODE_' + key) : '';
  if (!isOmb && !(own && own.length >= 20 && input.code === own)) {
    throw new Error('The access code does not match this department.');
  }
  // On the All projects list, OMB edits every project.
  const allowed = key === 'all' ? null : PROJECT_DEPARTMENTS[key];
  if (allowed === undefined || (key === 'all' && !isOmb)) throw new Error('Choose a department from the list.');
  const canEdit = dept => !allowed || allowed.includes(String(dept).trim().toLowerCase());

  const table = projectTable(properties);
  if (input.action === 'projects-load') {
    return { success: true, isOmb, headers: table.headers,
      rows: table.values.filter(row => row[table.column(PROJECT_NAME_COLUMN)].trim() && canEdit(row[table.column('Dept')])) };
  }

  const editor = String(input.updatedBy || '').trim().slice(0, 100);
  if (!editor) throw new Error('Enter your name before saving.');
  const who = isOmb ? 'OMB' : key === 'public-works' ? 'Public Works' : key.replace(/-/g, ' ').replace(/\b[a-z]/g, letter => letter.toUpperCase());
  if (input.action === 'projects-add') return addProject(table, input, who, editor);
  const deleting = input.action === 'projects-delete';
  const changes = input.changes && typeof input.changes === 'object' ? Object.keys(input.changes) : [];
  if (!deleting && !changes.length) throw new Error('There are no changes to save.');
  const matches = table.values.map((row, index) => index)
    .filter(index => table.values[index][table.column(PROJECT_NAME_COLUMN)].trim() === String(input.project || '').trim());
  if (!input.project || matches.length !== 1) throw new Error('This project could not be matched to one row in the project sheet. Contact OMB.');
  const index = matches[0];
  const current = table.values[index];
  if (!canEdit(current[table.column('Dept')])) throw new Error('This project belongs to another department.');
  if (deleting) return deleteProject(table, index, who, editor);

  // Check everything first, so a rejected change never saves half an update.
  const updates = changes.map(name => {
    if (!Object.prototype.hasOwnProperty.call(PROJECT_FIELDS, name)) throw new Error(name + ' cannot be changed here.');
    const before = projectText((input.before || {})[name]);
    if (before !== projectText(current[table.column(name)])) {
      throw new Error('Someone else changed ' + name + ' while you had this project open. Close it and open it again to see the latest version.');
    }
    return { name, column: table.column(name) + 1, before, after: projectValue(name, projectText(input.changes[name])) };
  });
  const row = table.firstRow + index;
  // The total holds the plan years plus in-house engineering, so it moves by
  // the same amount as the plan years. A total kept by a formula is left alone.
  const planChange = updates.filter(update => PROJECT_PLAN_AMOUNTS.includes(update.name))
    .reduce((sum, update) => sum + update.after.value - projectAmount(update.before), 0);
  if (planChange) {
    const column = table.column(PROJECT_TOTAL_COLUMN) + 1;
    if (!table.sheet.getRange(row, column).getFormula()) {
      const before = projectText(current[column - 1]);
      const total = projectAmount(before) + planChange;
      if (!Number.isFinite(total) || total < 0) throw new Error('The project total in the sheet does not match its yearly amounts. Contact OMB.');
      updates.push({ name: PROJECT_TOTAL_COLUMN, column, before, after: projectMoney(total) });
    }
  }
  updates.forEach(update => {
    const cell = table.sheet.getRange(row, update.column);
    if (update.after.format) cell.setNumberFormat(update.after.format);
    cell.setValue(update.after.value);
  });
  const now = new Date();
  if (table.headers.includes('Last Updated')) table.sheet.getRange(row, table.column('Last Updated') + 1).setValue(now);
  // The project sheet is public, so the person's name goes only in the log.
  if (table.headers.includes('Last Updated By')) table.sheet.getRange(row, table.column('Last Updated By') + 1).setValue(who + ' (project update page)');
  logProjectUpdates(updates.map(update => [now, who, projectLiteral(editor), projectLiteral(String(input.project).trim()), update.name,
    projectLiteral(update.before), projectLiteral(projectText(update.name in input.changes ? input.changes[update.name] : update.after.value))]));
  SpreadsheetApp.flush();
  return { success: true, row: table.sheet.getRange(row, 1, 1, table.headers.length).getDisplayValues()[0] };
}

// Adds one complete project as a new row under the last one.
function addProject(table, input, who, editor) {
  const values = input.values && typeof input.values === 'object' ? input.values : {};
  const simple = value => projectText(value).replace(/\s+/g, ' ');
  const title = simple(values[PROJECT_NAME_COLUMN]);
  if (!title) throw new Error('Enter the project name.');
  if (title.length > 150) throw new Error('The project name is too long (150 characters at most).');
  const nameColumn = table.column(PROJECT_NAME_COLUMN);
  if (table.values.some(row => simple(row[nameColumn]).toLowerCase() === title.toLowerCase())) {
    throw new Error('A project with this name is already in the project sheet.');
  }
  const dept = Object.prototype.hasOwnProperty.call(PROJECT_NEW_DEPT, input.key) ? PROJECT_NEW_DEPT[input.key] : projectText(values.Dept);
  if (!Object.values(PROJECT_NEW_DEPT).concat('Sheriff').includes(dept)) throw new Error('Choose the department.');

  const cells = [{ name: PROJECT_NAME_COLUMN, value: projectLiteral(title) }, { name: 'Dept', value: dept }];
  Object.keys(PROJECT_NEW_FIELDS).forEach(name => {
    const value = projectText(values[name]);
    if (!PROJECT_NEW_FIELDS[name].includes(value)) throw new Error('Choose the ' + (name === 'Project Type' ? 'project type.' : 'fund.'));
    cells.push({ name, value });
  });
  Object.keys(values).forEach(name => {
    if (cells.some(cell => cell.name === name)) return;
    if (!Object.prototype.hasOwnProperty.call(PROJECT_FIELDS, name)) throw new Error(name + ' cannot be set here.');
    const text = projectText(values[name]);
    if (text) cells.push(Object.assign({ name }, projectValue(name, text)));
  });
  if (!projectText(values['Project Narrative'])) throw new Error('Enter the project overview.');
  if (!cells.some(cell => PROJECT_FIELDS[cell.name] && PROJECT_FIELDS[cell.name].amount && cell.value > 0)) {
    throw new Error('Enter an amount for at least one year.');
  }
  const total = cells.filter(cell => PROJECT_PLAN_AMOUNTS.includes(cell.name)).reduce((sum, cell) => sum + cell.value, 0);
  const now = new Date();
  cells.push(Object.assign({ name: PROJECT_TOTAL_COLUMN }, projectMoney(total)));
  if (table.headers.includes('Last Updated')) cells.push({ name: 'Last Updated', value: now });
  if (table.headers.includes('Last Updated By')) cells.push({ name: 'Last Updated By', value: who + ' (project update page)' });
  cells.forEach(cell => { cell.column = table.column(cell.name) + 1; });

  // Below the last row that holds anything, so nothing is written over.
  let last = table.values.length - 1;
  while (last >= 0 && !table.values[last].some(value => value.trim())) last--;
  const row = table.firstRow + last + 1;
  if (row > table.sheet.getMaxRows()) table.sheet.insertRowsAfter(table.sheet.getMaxRows(), 1);
  cells.forEach(cell => {
    const range = table.sheet.getRange(row, cell.column);
    if (cell.format) range.setNumberFormat(cell.format);
    range.setValue(cell.value);
  });
  logProjectUpdates([[now, who, projectLiteral(editor), projectLiteral(title), 'Project added', '', projectText(values['Budget Fund(s)']) + ', ' + dept]]);
  SpreadsheetApp.flush();
  return { success: true, row: table.sheet.getRange(row, 1, 1, table.headers.length).getDisplayValues()[0] };
}

// Removes a project's row after keeping a full copy, so OMB can put it back.
function deleteProject(table, index, who, editor) {
  const current = table.values[index];
  if (projectAmount(current[table.column('FY2027 Proposed')]) !== 0) {
    throw new Error('This project has FY 2027 money in the adopted budget, so it cannot be deleted here. Contact OMB.');
  }
  const now = new Date();
  const title = projectText(current[table.column(PROJECT_NAME_COLUMN)]);
  const book = SpreadsheetApp.openById(BUDGET_SHEET_ID);
  let kept = book.getSheetByName(PROJECT_DELETED_TAB);
  if (!kept) {
    kept = book.insertSheet(PROJECT_DELETED_TAB);
    kept.getRange(1, 1, 1, 3).setValues([['Deleted', 'Department', 'Name']]);
    kept.setFrozenRows(1);
  }
  // The cells' own values, not their display, so cents and full dates are kept.
  const exact = table.sheet.getRange(table.firstRow + index, 1, 1, table.headers.length).getValues()[0]
    .map(value => typeof value === 'string' ? projectLiteral(value) : value);
  // The column names go above each copy, in case the sheet's columns change.
  const start = kept.getLastRow() + 1;
  const width = table.headers.length + 3;
  if (start + 1 > kept.getMaxRows()) kept.insertRowsAfter(kept.getMaxRows(), 2);
  if (width > kept.getMaxColumns()) kept.insertColumnsAfter(kept.getMaxColumns(), width - kept.getMaxColumns());
  kept.getRange(start, 1, 2, width).setValues([['', '', ''].concat(table.headers.map(projectLiteral)),
    [now, who, projectLiteral(editor)].concat(exact)]);
  SpreadsheetApp.flush();
  // Stop if someone sorted or changed the sheet in the meantime.
  const row = table.firstRow + index;
  if (projectText(table.sheet.getRange(row, table.column(PROJECT_NAME_COLUMN) + 1).getDisplayValues()[0][0]) !== title) {
    throw new Error('The project sheet changed while this was being deleted. Nothing was removed. Try again.');
  }
  table.sheet.deleteRow(row);
  logProjectUpdates([[now, who, projectLiteral(editor), projectLiteral(title), 'Project deleted', 'Copy kept on the ' + PROJECT_DELETED_TAB + ' tab', '']]);
  SpreadsheetApp.flush();
  return { success: true, deleted: title };
}

function projectTable(properties) {
  const id = properties.getProperty('CIP_SHEET_ID');
  if (!id) throw new Error('Project updates are not set up yet. Contact OMB.');
  const sheet = SpreadsheetApp.openById(id).getSheets().find(tab => tab.getSheetId() === PROJECT_TAB_GID);
  if (!sheet) throw new Error('The capital project tab could not be found. Contact OMB.');
  const all = sheet.getDataRange().getDisplayValues();
  const headers = all[0].map(label => label.trim());
  const column = name => {
    const index = headers.indexOf(name);
    if (index === -1) throw new Error('The project sheet is missing its "' + name + '" column. Contact OMB.');
    return index;
  };
  [PROJECT_NAME_COLUMN, 'Dept'].forEach(column);
  return { sheet, headers, column, firstRow: 2, values: all.slice(1) };
}

function projectText(value) {
  return String(value == null ? '' : value).replace(/\r\n?/g, '\n').trim();
}

// Stores text exactly as typed, even when it starts like a formula.
function projectLiteral(value) {
  return /^[=+\-@']/.test(value) ? "'" + value : value;
}

// "$250,000" -> 250000. Blank is 0; anything that is not an amount is NaN.
function projectAmount(text) {
  const plain = String(text).replace(/[$,\s]/g, '');
  if (!plain || /^-+$/.test(plain)) return 0;
  return /^\d+(\.\d{1,2})?$/.test(plain) ? Number(plain) : NaN;
}

function projectMoney(amount) {
  const value = Math.round(amount * 100) / 100;
  return { value, format: value % 1 ? '$#,##0.00' : '$#,##0' };
}

// A checked value ready for the sheet: { value, format }.
function projectValue(name, text) {
  const rule = PROJECT_FIELDS[name];
  if (rule.list && !rule.list.includes(text)) throw new Error('Choose ' + name + ' from the list.');
  if (rule.max && text.length > rule.max) throw new Error(name + ' is too long (' + rule.max + ' characters at most).');
  if (rule.video && text && !/^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\//i.test(text)) throw new Error('Enter a YouTube address that starts with https://.');
  if (rule.amount) {
    const amount = projectAmount(text);
    if (!Number.isFinite(amount) || amount < 0 || amount > 1e9) throw new Error('Enter ' + name + ' as a dollar amount, such as 250,000.');
    return projectMoney(amount);
  }
  if (!rule.date) return { value: projectLiteral(text) };
  if (!text) return { value: '' };
  if (/^(TBD|\d{4})$/i.test(text)) return { value: text.toUpperCase(), format: '@' };
  const match = text.match(/^(\d{1,2})\/(?:(\d{1,2})\/)?(\d{4})$/);
  const day = match ? Number(match[2] || 1) : 0;
  // Noon keeps the date the same in every time zone.
  const date = match ? new Date(Number(match[3]), Number(match[1]) - 1, day, 12) : null;
  if (!date || date.getMonth() !== Number(match[1]) - 1 || date.getDate() !== day) {
    throw new Error('Enter ' + name + ' as MM/YYYY, MM/DD/YYYY or TBD.');
  }
  return { value: date, format: match[2] ? 'mm/dd/yyyy' : 'mm/yyyy' };
}

// Every change, with the old text, in the private budget request workbook.
function logProjectUpdates(entries) {
  const book = SpreadsheetApp.openById(BUDGET_SHEET_ID);
  let log = book.getSheetByName(PROJECT_LOG_TAB);
  if (!log) {
    log = book.insertSheet(PROJECT_LOG_TAB);
    log.getRange(1, 1, 1, 7).setValues([['Updated', 'Department', 'Name', 'Project', 'Field', 'Before', 'After']]);
    log.setFrozenRows(1);
  }
  const start = log.getLastRow() + 1;
  if (start + entries.length - 1 > log.getMaxRows()) log.insertRowsAfter(log.getMaxRows(), entries.length);
  log.getRange(start, 1, entries.length, 7).setValues(entries);
}
