// Set CODE_<department key> in Script Properties before issuing an access code.
// OMB's access code (CODE_office-of-management-and-budget) is a master code:
// it opens every department's request and OMB's request status page.
// OMB_STATUS_CODE, if set, works the same way. Only an OMB code can reopen a
// submitted request for changes.
const SCRIPT_VERSION = '2026-12-27 documents';
const BUDGET_SHEET_ID ='10hlNHerhDutSavozvfIcWiDnxHpL23Ay51YjENYsBQ0';
const BUDGET_HEADERS = ['Draft ID', 'Department', 'Department Code', 'Fiscal Year',
  'Status', 'Prepared By', 'Requestor Email', 'Created At', 'Updated At', 'Submitted At', 'Payload JSON'];

function doPost(event) {
  let lock;
  try {
    const input = JSON.parse(event.postData.contents);
    // Reports which version of this script the web app is running.
    if (input.action === 'ping') return budgetReply({ success: true, version: SCRIPT_VERSION });
    if (input.action === 'status') return budgetReply(requestStatus(input));
    // Capital project updates (Projects.gs).
    if (input.action === 'projects-load') return budgetReply(projectRequest(input));
    if (['projects-save', 'projects-add', 'projects-delete'].includes(input.action)) {
      lock = LockService.getScriptLock();
      lock.waitLock(10000);
      return budgetReply(projectRequest(input));
    }
    if (!/^[a-z0-9-]{1,120}$/.test(input.key) ||
        !['load', 'save', 'submit', 'reopen', 'recommend', 'file-add', 'file-get', 'file-remove'].includes(input.action)) {
      throw new Error('Invalid budget request.');
    }
    // A department's own code opens its request; OMB's code is a master
    // code that opens every department's request.
    const properties = PropertiesService.getScriptProperties();
    const allowed = [properties.getProperty('CODE_' + input.key), ...ombCodes(properties)]
      .filter(code => code && code.length >= 20);
    if (!input.code || !allowed.includes(input.code)) {
      throw new Error('The access code does not match this department.');
    }
    // OMB's recommended amounts are stored with the request ("omb") but are
    // only ever sent back to OMB's code; departments never receive them.
    const isOmb = ombCodes(properties).includes(input.code);
    const reply = (record, more) => budgetReply(Object.assign({ success: true, isOmb, record: isOmb || !record ? record : withoutOmb(record) }, more));
    if (input.action === 'file-get') return budgetReply(readDocument(input));
    lock = LockService.getScriptLock();
    lock.waitLock(input.action.startsWith('file-') ? 60000 : 10000);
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
    if (input.action.startsWith('file-')) {
      if (old[4] === 'Submitted') throw new Error('This request has been submitted. Please ask OMB to reopen it before changing documents.');
      return budgetReply(input.action === 'file-add' ? addDocument(input) : removeDocument(input));
    }
    const prior = match ? JSON.parse(old.slice(10).join('')) : null;
    if (input.action === 'recommend') {
      if (!isOmb) throw new Error("Only OMB's access code can save recommended amounts.");
      if (!prior) throw new Error('This department has not saved a request yet.');
      const lines = input.omb && input.omb.lines;
      if (!lines || typeof lines !== 'object') throw new Error('Invalid recommended amounts.');
      // Saving recommendations doesn't change the request, its status, or
      // its revision, so a department editing a reopened draft isn't blocked.
      const updated = Object.assign({}, prior, { omb: { lines, total: Number(input.omb.total) || 0, savedAt: new Date().toISOString() } });
      writeRecord(sheet, row, old, input.key, input.departmentCode, updated, old[4] === 'Submitted', [old[5], old[6]],
        { savedAt: old[8] || updated.savedAt, submittedAt: old[9] });
      return reply(updated);
    }
    if (input.action === 'reopen') {
      if (!isOmb) {
        throw new Error("Only OMB's access code can reopen a submitted request.");
      }
      if (!prior || old[4] !== 'Submitted') throw new Error('This request has not been submitted.');
      // "revision" counts every save (it guards against overwriting a newer
      // draft); "submissions" counts submissions and is the version shown.
      const reopened = { revision: prior.revision + 1, submissions: submissionCount(prior), draft: prior.draft,
        savedAt: new Date().toISOString(), receipt: null, omb: prior.omb };
      writeRecord(sheet, row, old, input.key, input.departmentCode, reopened, false, [old[5], old[6]]);
      return reply(reopened);
    }
    if (input.action === 'load') return reply(prior, { employees: employeesFor(input.key), files: documentsFor(input.key) });
    if (old[4] === 'Submitted') return reply(prior);
    if ((prior ? prior.revision : 0) !== input.revision) {
      throw new Error('Someone saved a newer draft. Reload the page and unlock to open the latest draft before saving again.');
    }
    if (!input.draft || !input.draft.sections || input.draft.fiscalYear !== '2027-2028') {
      throw new Error('Invalid draft data.');
    }
    const now = new Date().toISOString();
    const submitted = input.action === 'submit';
    // Submitting records who prepared the request (Prepared By and
    // Requestor Email columns); draft saves keep what is already there.
    const preparedBy = String(input.preparedBy || '').trim();
    const requestorEmail = String(input.requestorEmail || '').trim();
    if (submitted && (!preparedBy || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(requestorEmail))) {
      throw new Error('Enter your name and email address before submitting.');
    }
    const preparer = submitted ? [preparedBy, requestorEmail] : [old[5], old[6]];
    const record = { revision: input.revision + 1, submissions: submissionCount(prior) + (submitted ? 1 : 0), draft: input.draft, savedAt: now,
      receipt: submitted ? { requestId: 'FY28-' + Utilities.getUuid(), submittedAt: now } : null,
      omb: prior ? prior.omb : undefined };
    writeRecord(sheet, row, old, input.key, input.departmentCode, record, submitted, preparer);
    return reply(record);
  } catch (error) {
    return budgetReply({ success: false, error: error.message });
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

// Names and employee numbers for one department's positions, from the
// "Positions" tab (made by build-employee-positions.py). Only sent after the
// access code is checked, and only that department's rows.
function employeesFor(key) {
  const sheet = SpreadsheetApp.openById(BUDGET_SHEET_ID).getSheetByName('Positions');
  if (!sheet || sheet.getLastRow() < 2) return {};
  const rows = sheet.getRange(1, 1, sheet.getLastRow(), 4).getDisplayValues();
  if (['Request', 'Position', 'Employee Number', 'Employee Name'].some((label, index) => rows[0][index] !== label)) return {};
  const employees = {};
  rows.slice(1).forEach(row => {
    if (row[0] === key && row[1]) employees[row[1]] = { number: row[2], name: row[3] };
  });
  return employees;
}

// Backup documents. Each request has a folder, named by its key, inside one
// private Drive folder owned by whoever runs this script. Files are only
// listed, read, added or removed after the access code is checked.
const DOCUMENT_TYPES = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'csv', 'ppt', 'pptx', 'txt', 'jpg', 'jpeg', 'png', 'msg', 'eml'];
const DOCUMENT_LIMIT = 10 * 1024 * 1024;

// Run this once from the Apps Script editor before deploying: it asks for
// permission to use Drive and creates the private folder.
function setUpDocumentFolder() {
  const properties = PropertiesService.getScriptProperties();
  const id = properties.getProperty('DOCUMENT_FOLDER_ID');
  const folder = id ? DriveApp.getFolderById(id) : DriveApp.createFolder('FY 2028 Budget Request Backup Documents');
  if (!id) properties.setProperty('DOCUMENT_FOLDER_ID', folder.getId());
  console.log('Backup documents are kept in ' + folder.getUrl());
}

// A request's folder, or null if it has none yet (create: true makes it).
function documentFolder(key, create) {
  const id = PropertiesService.getScriptProperties().getProperty('DOCUMENT_FOLDER_ID');
  if (!id) throw new Error('Backup documents are not set up.');
  const parent = DriveApp.getFolderById(id);
  const found = parent.getFoldersByName(key);
  return found.hasNext() ? found.next() : create ? parent.createFolder(key) : null;
}

// Undefined when documents can't be reached, so the request still opens.
function documentsFor(key) {
  try { return listDocuments(documentFolder(key)); } catch (error) { return undefined; }
}

function listDocuments(folder) {
  const list = [];
  const files = folder ? folder.getFiles() : null;
  while (files && files.hasNext()) {
    const file = files.next();
    list.push({ id: file.getId(), name: file.getName(), size: file.getSize(), added: file.getDateCreated().getTime() });
  }
  return list.sort((a, b) => a.added - b.added).map(({ id, name, size }) => ({ id, name, size }));
}

function addDocument(input) {
  const name = String(input.name || '').replace(/[\/\\\u0000-\u001f]/g, ' ').trim().slice(-150);
  if (!DOCUMENT_TYPES.includes(name.split('.').pop().toLowerCase())) throw new Error('This type of file is not accepted.');
  const bytes = Utilities.base64Decode(String(input.data || ''));
  if (!bytes.length || bytes.length > DOCUMENT_LIMIT) throw new Error('Please use a file under 10 MB.');
  const folder = documentFolder(input.key, true);
  if (listDocuments(folder).length >= 50) throw new Error('This request already has 50 documents.');
  folder.createFile(Utilities.newBlob(bytes, /^[\w.+-]+\/[\w.+-]+$/.test(input.type) ? input.type : 'application/octet-stream', name));
  return { success: true, files: listDocuments(folder) };
}

// Only a file listed in this request's own folder can be read or removed.
function requestDocument(input) {
  const folder = documentFolder(input.key);
  if (!listDocuments(folder).some(file => file.id === input.id)) throw new Error('This document is no longer with the request.');
  return { folder, file: DriveApp.getFileById(input.id) };
}

function readDocument(input) {
  const { file } = requestDocument(input);
  return { success: true, name: file.getName(), data: Utilities.base64Encode(file.getBlob().getBytes()) };
}

// Removed files go to the Drive trash, where they can be restored.
function removeDocument(input) {
  const { folder, file } = requestDocument(input);
  file.setTrashed(true);
  return { success: true, files: listDocuments(folder).filter(item => item.id !== input.id) };
}

// Writes a request record to its sheet row, split into 40,000-character cells.
// keep (optional): { savedAt, submittedAt } to leave those columns as they are.
function writeRecord(sheet, row, old, key, departmentCode, record, submitted, preparer, keep) {
  const serialized = JSON.stringify(record);
  if (serialized.length > 15500000) throw new Error('This request exceeds the storage limit.');
  const chunks = [];
  for (let start = 0; start < serialized.length; start += 40000) {
    // Store as literal text, including chunks whose first character is '='.
    chunks.push("'" + serialized.slice(start, start + 40000));
  }
  const literal = value => "'" + String(value || '').slice(0, 250);
  const now = keep ? keep.savedAt : record.savedAt;
  const cells = [key, literal(record.draft.department), literal(departmentCode || old[2]),
    "'2027-2028", submitted ? 'Submitted' : 'Draft', literal((preparer || [])[0]), literal((preparer || [])[1]), old[7] || now, now,
    keep ? (keep.submittedAt || '') : submitted ? now : '', ...chunks];
  while (cells.length < old.length) cells.push('');
  if (sheet.getMaxColumns() < cells.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), cells.length - sheet.getMaxColumns());
  }
  if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 1);
  sheet.getRange(row, 1, 1, cells.length).setValues([cells]);
  SpreadsheetApp.flush();
}

// A record without OMB's recommended amounts, for department codes.
function withoutOmb(record) {
  const copy = Object.assign({}, record);
  delete copy.omb;
  return copy;
}

// Number of times a request has been submitted. Records saved before this
// was tracked count their current submission, if any.
function submissionCount(record) {
  if (!record) return 0;
  return typeof record.submissions === 'number' ? record.submissions : (record.receipt ? 1 : 0);
}

function budgetReply(result) {
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// OMB's request status page: one summary line per department (no request
// details), only with OMB's access code.
function requestStatus(input) {
  const codes = ombCodes(PropertiesService.getScriptProperties());
  if (!input.code || !codes.includes(input.code)) {
    return { success: false, error: 'The OMB access code is not correct.' };
  }
  const sheet = SpreadsheetApp.openById(BUDGET_SHEET_ID).getSheetByName('Sheet1');
  const last = sheet ? sheet.getLastRow() : 0;
  if (last < 2) return { success: true, requests: [], checkedAt: new Date().toISOString() };
  const rows = sheet.getRange(2, 1, last - 1, sheet.getLastColumn()).getValues();
  const requests = rows.filter(row => row[0]).map(row => {
    let record = null;
    try { record = JSON.parse(row.slice(10).join('')); } catch (error) {}
    const draft = record && record.draft || {};
    return {
      key: String(row[0]),
      department: String(row[1] || draft.department || ''),
      status: String(row[4] || 'Draft'),
      createdAt: isoDate(row[7]),
      updatedAt: isoDate(row[8]),
      submittedAt: isoDate(row[9]),
      revision: record ? record.revision : 0,
      submissions: submissionCount(record),
      preparedBy: String(row[5] || ''),
      ombRecommended: record && record.omb ? record.omb.total : '',
      requestId: record && record.receipt ? record.receipt.requestId : '',
      totalRequested: draft.totalRequested || '',
      totalRevenue: draft.totalRevenue == null ? '' : draft.totalRevenue,
      progress: draft.progress || null,
      reductions: draft.reductions || null
    };
  });
  return { success: true, requests, checkedAt: new Date().toISOString() };
}

// A sheet date (or ISO text) as ISO text; blank if it can't be read.
function isoDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return isNaN(date.getTime()) ? '' : date.toISOString();
}

// OMB's master codes (blank or short ones are ignored).
function ombCodes(properties) {
  return [properties.getProperty('CODE_office-of-management-and-budget'), properties.getProperty('OMB_STATUS_CODE')]
    .filter(code => code && code.length >= 20);
}
