/* Board departments: each Budget Ledger also shows the FY 2026 budget and the
   change on every line. Figures come from the ledger's own FY 2026 and FY 2027
   cells. Line-by-line change notes appear only on the page with the
   data-budget-change-beta marker (OMB). Other departments get one general note
   on Capital Outlay, and only when vehicles and equipment (564000) went down. */
(function () {
  'use strict';
  const showNotes = !!document.querySelector('[data-budget-change-beta]');
  // Change notes by object code. Each one is confirmed by OMB or follows from
  // the ledger's own amounts and past spending. Only a line with a note here
  // gets a clickable change amount.
  const reasons = {
    '512000': {
      title: 'Regular Salaries and Wages',
      text: 'A position became vacant and was refilled at a lower salary. Staffing stays at 7 positions.'
    },
    '521000': {
      title: 'FICA Taxes and Medicare',
      text: 'These payroll taxes are based on pay. Budgeted salaries and wages are lower in FY 2027, so the taxes are too.'
    },
    '522000': {
      title: 'Retirement Contributions',
      text: 'Retirement contributions are based on pay, and budgeted salaries and wages are lower in FY 2027. A higher average contribution rate offsets part of the decrease.'
    },
    '531000': {
      title: 'Professional Services',
      text: 'This line paid for the County’s cost allocation study. The study moved to the Board of County Commissioners’ Professional Services budget, which includes $11,100 for it in FY 2027.'
    },
    '541000': {
      title: 'Communication Services',
      text: 'Phone and internet costs have been running above the FY 2026 budget amount: $4,713 in FY 2024 and $4,991 in FY 2025.'
    },
    '544000': {
      title: 'Rentals and Leases',
      text: 'This line pays for leased copiers, which cost $3,704 in FY 2025. The FY 2027 budget is closer to that cost.'
    },
    '546000': {
      title: 'Repair and Maintenance',
      text: 'The budget was reduced to be closer to recent spending.'
    },
    '552000': {
      title: 'Operating Supplies',
      text: 'Fuel used to be part of this line and now has its own object code, with $1,000 budgeted in FY 2027. The rest of the decrease brings the budget closer to recent spending.'
    },
    '552002': {
      title: 'Fuel',
      text: 'Fuel now has its own object code. In prior years, this cost was part of Operating Supplies.'
    },
    '554000': {
      title: 'Subscriptions and Memberships',
      text: 'The County closed its contract with OpenGov for budget software. FY 2026 included funding for that software; FY 2027 does not.'
    },
    '555000': {
      title: 'Training',
      text: 'The budget was reduced to be closer to recent spending.'
    },
    // The ledger shows capital as one total row, so its note goes there.
    capital: {
      title: 'Capital Outlay',
      text: 'FY 2026 included funding to remodel the OMB office. No capital spending is budgeted for OMB in FY 2027.'
    }
  };
  const currency = value => Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const signed = value => (value < 0 ? '−' : value > 0 ? '+' : '') + currency(Math.abs(value));
  const amount = cell => {
    const text = cell.textContent.trim();
    const value = Number(text.replace(/[^0-9.]/g, '')) || 0;
    return /^[(−-]/.test(text) ? -value : value;
  };
  const numberCell = (text, className) => {
    const cell = document.createElement('td');
    cell.className = 'wc-num ' + className;
    cell.textContent = text;
    return cell;
  };

  const noteButton = (cell, reason, prior, current) => {
    const change = signed(current - prior);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'wc-actual-drilldown-link wc-change-reason';
    button.textContent = cell.textContent;
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', cell.textContent + ': why ' + reason.title + ' changed');
    button.addEventListener('click', () => window.WCBudgetData.openInfoDialog({
      kicker: 'Change from FY 2026',
      title: reason.title,
      html: '<p class="wc-change-reason-text">' + reason.text + '</p><dl class="wc-change-reason-figures"><div><dt>FY 2026 Budget</dt><dd>' + currency(prior) + '</dd></div><div><dt>FY 2027 Final</dt><dd>' + currency(current) + '</dd></div><div><dt>Change</dt><dd>' + change + '</dd></div></dl>',
      closeLabel: 'Close explanation',
      trigger: button
    }));
    cell.replaceChildren(button);
  };
  // The ledger totals capital in one row, so the vehicles and equipment share
  // comes from the budget data. It is used only when that data matches the row.
  const equipmentNote = (prior, current) => {
    const name = document.querySelector('#content .page-title')?.textContent.trim();
    // Planning's data also carries the Short-Term Rental program, which has its own ledger.
    const capital = (window.WCBudgetData?.getDepartmentExpenses?.(name) || []).filter(row => /capital/i.test(row.Object_Type || '') && !/short.?term rental/i.test(row.Dept_Name || ''));
    const total = (rows, field) => rows.reduce((sum, row) => sum + (Number(row[field]) || 0), 0);
    if (Math.abs(total(capital, 'FY2026_Original_Budget') - prior) > 1 || Math.abs(total(capital, 'FY2027_Proposed') - current) > 1) return null;
    const equipment = capital.filter(row => String(row.Object_Code || '').trim() === '564000');
    const before = total(equipment, 'FY2026_Original_Budget');
    const now = total(equipment, 'FY2027_Proposed');
    if (now >= before || current >= prior) return null;
    const share = before - now === prior - current ? '' : ' That is ' + currency(before - now) + ' of the ' + currency(prior - current) + ' decrease in Capital Outlay.';
    return { reason: { title: 'Vehicles and Equipment', text: 'The department did not request as many vehicles or as much equipment this year.' + share }, prior: before, current: now };
  };
  // A total row in the ledger's own column order: category, code, name, description.
  const totalRow = (className, category, code, name, mobileLabel, prior, current) => {
    const row = document.createElement('tr');
    row.className = className;
    row.innerHTML = '<td class="wc-category-column"></td><td class="wc-object-code-column"></td><td class="wc-mobile-budget-label-column wc-change-name"></td><td class="wc-itemized-description-column"></td>';
    row.cells[0].textContent = category;
    row.cells[1].textContent = code;
    row.cells[2].textContent = name;
    if (mobileLabel) row.cells[2].dataset.wcMobileLabel = mobileLabel;
    row.append(numberCell(currency(prior), 'wc-change-prior'), numberCell(currency(current), 'wc-fy-2027'), numberCell(current === prior ? '$0' : signed(current - prior), 'wc-change-col'));
    return row;
  };

  // Phones hide the description column, so itemized lines carry theirs under the name.
  const nameItem = row => {
    const walker = document.createTreeWalker(row.cells[3], NodeFilter.SHOW_TEXT);
    let text = '';
    while (!text && walker.nextNode()) text = walker.currentNode.textContent.trim();
    if (!text || row.querySelector('.wc-change-item')) return;
    const item = document.createElement('small');
    item.className = 'wc-change-item';
    item.textContent = text;
    row.cells[2].append(item);
  };

  function addChange(table) {
    const headers = Array.from(table.tHead.rows[0].cells);
    const priorIndex = headers.findIndex(cell => /FY 2026/.test(cell.textContent));
    const currentIndex = headers.findIndex(cell => /FY 2027/.test(cell.textContent));
    if (priorIndex < 0 || currentIndex < 0) return;
    const ledger = table.closest('.wc-dept-beta-ledger');
    const rows = Array.from(table.tBodies[0].rows).filter(row => row.cells[currentIndex]);
    const capitalRow = rows.find(row => row.classList.contains('wc-profile-capital-total-row'));
    const lines = new Map();
    const accounts = new Map();
    headers[2].classList.add('wc-change-name');
    rows.forEach(row => {
      const priorCell = row.cells[priorIndex];
      const currentCell = row.cells[currentIndex];
      const prior = amount(priorCell);
      const current = amount(currentCell);
      const changeCell = numberCell(current === prior ? '$0' : signed(current - prior), 'wc-change-col');
      row.cells[2].classList.add('wc-change-name');
      priorCell.classList.add('wc-change-prior');
      currentCell.after(changeCell);
      // Capital items have no FY 2026 figure of their own; their total row does.
      if (!priorCell.textContent.trim()) {
        changeCell.textContent = '';
        nameItem(row);
      }
      const reason = showNotes && current !== prior && reasons[row === capitalRow ? 'capital' : row.cells[1].textContent.trim()];
      if (reason && window.WCBudgetData?.openInfoDialog) noteButton(changeCell, reason, prior, current);
      const equipment = !showNotes && row === capitalRow && equipmentNote(prior, current);
      if (equipment && window.WCBudgetData?.openInfoDialog) noteButton(changeCell, equipment.reason, equipment.prior, equipment.current);
      if (!row.classList.contains('wc-budget-line-detail-row') || row.classList.contains('wc-table-subtotal-row')) return;
      const category = row.cells[0].textContent.trim();
      const line = { row, category, prior, current, priorCell, changeCell };
      lines.set(row, line);
      const key = category + '|' + row.cells[1].textContent.trim();
      if (prior || current) accounts.set(key, (accounts.get(key) || []).concat(line));
    });

    let itemized = false;
    accounts.forEach(account => {
      const now = account.filter(line => line.current);
      const before = account.filter(line => line.prior);
      if (!now.length || !before.length || now.every(line => line.prior)) {
        // Lines budgeted in FY 2026 but not FY 2027 are part of the change.
        before.filter(line => !line.current).forEach(line => line.row.classList.add('wc-beta-show'));
        return;
      }
      const prior = before.reduce((sum, line) => sum + line.prior, 0);
      const current = now.reduce((sum, line) => sum + line.current, 0);
      if (now.length === 1) {
        // The same account, with each year's budget on its own row.
        now[0].priorCell.textContent = currency(prior);
        now[0].changeCell.textContent = current === prior ? '$0' : signed(current - prior);
        before.filter(line => !line.current).forEach(line => line.row.classList.add('wc-change-merged'));
        return;
      }
      // FY 2027 itemizes what FY 2026 budgeted as one amount, so only the
      // account's total can be compared.
      itemized = true;
      account.forEach(line => {
        line.priorCell.textContent = '';
        line.changeCell.textContent = '';
        if (!line.current) line.row.classList.add('wc-change-merged');
        nameItem(line.row);
      });
      const last = now[now.length - 1].row;
      const cells = now[0].row.cells;
      last.after(totalRow('wc-change-account-row', now[0].category, cells[1].textContent.trim(), cells[2].firstChild.textContent.trim() + ' Total', '', prior, current));
    });

    headers[priorIndex].classList.add('wc-change-prior');
    const heading = document.createElement('th');
    heading.scope = 'col';
    heading.className = 'wc-num wc-change-col';
    heading.textContent = 'Change';
    headers[currentIndex].after(heading);

    // The figures card above leaves out capital and transfers, so its total
    // gets a row whenever the ledger's own total includes them.
    const outside = row => !row.matches('.wc-table-total-row') && (/^capital/i.test(row.cells[0].textContent.trim()) || /^591/.test(row.cells[1].textContent.trim()));
    const inside = Array.from(lines.values()).filter(line => !outside(line.row));
    const prior = inside.reduce((sum, line) => sum + line.prior, 0);
    const current = inside.reduce((sum, line) => sum + line.current, 0);
    const grandTotal = rows.find(row => row.classList.contains('wc-table-total-row'));
    const firstOutside = rows.find(outside);
    if (firstOutside && grandTotal && (amount(grandTotal.cells[priorIndex]) !== prior || amount(grandTotal.cells[currentIndex]) !== current)) {
      firstOutside.before(totalRow('wc-table-subtotal-row wc-change-operating-row', 'Personnel and Operating Total', '', '', 'Personnel and Operating Total', prior, current));
    }
    table.dataset.wcChange = itemized ? 'itemized' : 'lines';
    table.closest('.wc-data-table-scroll')?.classList.add('wc-change-table');
    ledger.classList.add('wc-change-ledger');
    if (ledger.querySelector('.wc-print-budget-table-wrap')) ledger.classList.add('wc-change-has-print');
  }

  // One line beside the tab's first ledger heading.
  function addHelp(panel) {
    const ledger = panel.querySelector('.wc-change-ledger');
    if (!ledger) return;
    const text = 'Compares FY 2027 with FY 2026 where possible.' +
      (panel.querySelector('[data-wc-change="itemized"]') ? ' Itemized accounts are compared by total.' : '') +
      (panel.querySelector('.wc-change-reason') ? ' Click an underlined change to read why it changed.' : '');
    let help = panel.querySelector('.wc-change-help');
    if (!help) {
      help = document.createElement('p');
      help.className = 'wc-change-help';
      ledger.querySelector('h2').after(help);
    }
    if (help.textContent !== text) help.textContent = text;
  }

  function mount() {
    document.querySelectorAll('[data-dept-panel] .wc-dept-beta-ledger .wc-data-table:not([data-wc-change])').forEach(table => {
      if (table.closest('.wc-print-budget-table-wrap') || !table.tHead || !table.tBodies[0]) return;
      if (!table.querySelector('th.wc-object-code-column') || !table.querySelector('th.wc-itemized-description-column')) return;
      const title = table.closest('.wc-dept-beta-ledger').querySelector('h2')?.textContent || '';
      if (/revenue/i.test(title) || /revenue/i.test(table.tHead.textContent)) return;
      addChange(table);
    });
    document.querySelectorAll('[data-dept-panel]').forEach(addHelp);
  }
  mount();
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; mount(); });
  }).observe(document.getElementById('content'), { childList: true, subtree: true });
})();
