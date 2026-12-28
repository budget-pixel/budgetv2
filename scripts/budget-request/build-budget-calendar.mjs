// Builds the FY 2028 budget development calendar the County posts under
// s. 129.03(3)(h), F.S. (Ch. 2026-161, Laws of Florida). Edit the dates in
// `events`, then run: node scripts/budget-request/build-budget-calendar.mjs
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const out = path.join(root, 'output/fy2028-budget-calendar/walton-county-fy2028-budget-development-calendar.pdf');
const day = (m, d) => new Date(Date.UTC(2027, m - 1, d));
const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September'];

const events = [
  ['Department requests', [
    [[4, 5], 'Budget request forms open', 'The Office of Management and Budget (OMB) distributes operating and capital improvement request forms to County departments.'],
    [[5, 3], 'Department requests due', 'County departments submit proposed operating and capital improvement budget requests to the Office of Management and Budget.']
  ]],
  ['Estimates and Constitutional Officers', [
    [[6, 1], 'Taxable value estimate', 'The Property Appraiser submits the estimate of total taxable value to the County budget officer.'],
    [[6, 1], 'Constitutional Officer budgets due', 'Constitutional Officers submit their tentative budgets to the Board of County Commissioners.'],
    [[6, 1], 'Revenue estimates', 'OMB prepares preliminary revenue and fund balance estimates.'],
    [[6, 9, 10], 'Staff budget workshops', 'OMB reviews department requests with Administration.'],
    [[7, 1], 'Taxable value certified', 'The Property Appraiser certifies taxable value on Form DR-420.']
  ]],
  ['Public budget workshops', [
    [[7, 8], 'Public budget workshop', 'The Board reviews the proposed budget, department funding requests, Constitutional Officer budgets and proposed millage rate.'],
    [[7, 22], 'Budget reduction exercise workshop', 'The Board identifies ways to potentially reduce the FY 2028 budget by 10 percent compared with the current year, as required by s. 129.03(3)(d), F.S.']
  ]],
  ['Notices, public hearings and adoption', [
    [[8, 1], 'Tax Collector budget due', 'The Tax Collector submits a budget to the Department of Revenue and the Board.'],
    [[8, 4], 'Proposed millage rates certified', 'OMB returns the completed Form DR-420 with proposed millage rates and hearing information.'],
    [[8, 24], 'TRIM notices mailed', 'The Property Appraiser mails Truth in Millage notices to property owners.'],
    [[9, 13], 'First public hearing', 'The Board holds the hearing to adopt the tentative millage rate and tentative budget.'],
    [[9, 22], 'Budget hearing advertised', 'The Notice of Budget Hearing and Budget Summary are published.'],
    [[9, 27], 'Final public hearing', 'The Board holds the hearing to adopt the final millage rate and final budget.']
  ]]
];

// State timing rules (ss. 129.03 and 200.065, F.S.), checked on every build.
const on = (title) => day(...events.flatMap(([, rows]) => rows).find((row) => row[1] === title)[0].slice(0, 2));
const gap = (a, b) => Math.round((on(b) - on(a)) / 864e5);
// Regular 2027 Board meetings on the County calendar; budget workshops and
// hearings are kept off these days.
const boardMeetings = ['7-13', '7-27', '8-10', '8-24', '9-14', '9-28'];
const boardDays = [...events[2][1], ...events[3][1].filter((row) => /hearing$/.test(row[1]))].map((row) => row[0].join('-'));
const hearing = gap('Taxable value certified', 'First public hearing');
const notice = gap('Budget hearing advertised', 'Final public hearing');
const rules = [
  ['No budget workshop or hearing on a regular Board meeting day', !boardDays.some((d) => boardMeetings.includes(d))],
  ['Millage rates returned within 35 days of value certification', gap('Taxable value certified', 'Proposed millage rates certified') <= 35],
  ['TRIM notices within 55 days of value certification', gap('Taxable value certified', 'TRIM notices mailed') <= 55],
  ['First hearing 65 to 80 days after value certification', hearing >= 65 && hearing <= 80],
  ['Advertised within 15 days of the first hearing', gap('First public hearing', 'Budget hearing advertised') <= 15],
  ['Final hearing 2 to 5 days after the advertisement', notice >= 2 && notice <= 5],
  ['Reduction exercise at least 14 days before final adoption', gap('Budget reduction exercise workshop', 'Final public hearing') >= 14],
  ['No hearing on a Sunday', on('First public hearing').getUTCDay() > 0 && on('Final public hearing').getUTCDay() > 0]
];
for (const [name, ok] of rules) { console.log((ok ? 'ok    ' : 'FAIL  ') + name); if (!ok) process.exitCode = 1; }

const weekday = (m, d) => WEEKDAY[day(m, d).getUTCDay()];
const when = ([m, d, end]) => `<strong>${MONTH[m - 1]} ${d}${end ? '&ndash;' + end : ''}</strong><span>${weekday(m, d)}${end ? '&ndash;' + weekday(m, end) : ''}</span>`;
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'assets/images/page-images/walton-county-logo-no-background.png')).toString('base64');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Walton County FY 2028 Budget Development Calendar</title><style>
*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#33475b;font-size:9.4pt;line-height:1.34}
header{display:flex;gap:14px;align-items:center;padding-bottom:9px;border-bottom:3px solid #d1be78;margin-bottom:8px}header img{width:58px;height:58px;border:3.5px solid #d1be78;border-radius:50%;background:#fff}
.eyebrow{margin:0;color:#006231;font-weight:700;font-size:8.2pt;letter-spacing:.1em;text-transform:uppercase}
h1{margin:2px 0 0;color:#12324f;font-size:20pt;line-height:1.1}.intro{margin:0 0 4px}
h2{margin:9px 0 3px;color:#12324f;font-size:8.6pt;letter-spacing:.08em;text-transform:uppercase;border-left:4px solid #d1be78;padding-left:7px}
table{width:100%;border-collapse:collapse}td,th{padding:5px 8px;border-bottom:1px solid #d9e0e6;vertical-align:top;text-align:left;font-weight:400}
th{width:140px;background:#f4f7f5}th strong{display:block;color:#12324f}th span{font-size:8pt}td b{color:#12324f}
footer{margin-top:9px;font-size:8.4pt}footer p{margin:0 0 3px}
</style></head><body><main><header><img src="${logo}" alt="Walton County seal"><div><p class="eyebrow">Walton County Board of County Commissioners</p><h1>FY 2028 Budget Development Calendar</h1></div></header>
<p class="intro">Expected 2027 dates for developing the budget for the fiscal year that runs October 1, 2027 through September 30, 2028.</p>
${events.map(([title, rows]) => `<h2>${title}</h2><table aria-label="${title}"><tbody>${rows.map(([d, name, text]) => `<tr><th scope="row">${when(d)}</th><td><b>${name}.</b> ${text}</td></tr>`).join('')}</tbody></table>`).join('')}
<footer><p>Dates are expected timeframes and may change. Meeting times and locations are announced in the public notice for each meeting.</p>
<p>Published under s. 129.03(3)(h), Florida Statutes. Questions: Office of Management and Budget, budget@mywaltonfl.gov.</p></footer></main></body></html>`;
fs.mkdirSync(path.dirname(out), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html);
await page.pdf({ path: out, format: 'Letter', printBackground: true, tagged: true, margin: { top: '0.5in', bottom: '0.45in', left: '0.6in', right: '0.6in' } });
await browser.close();
console.log(path.relative(root, out));
