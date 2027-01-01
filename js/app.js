/* FinTracker showcase UI. All data is synthetic and stays in the browser. */
(function () {
  const E = window.FTEngine;
  const D = window.FTData;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = (n) => (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  let memory = Object.assign({}, D.merchantMemory);
  let txns = E.categorizeAll(D.buildTransactions(), memory);

  // Tabs
  $('#tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]');
    if (!b) return;
    document.querySelectorAll('#tabs button').forEach((x) => x.classList.toggle('active', x === b));
    document.querySelectorAll('main .tab').forEach((s) => s.classList.toggle('hidden', s.id !== b.dataset.tab));
  });

  function renderOverview() {
    const nw = E.netWorth(txns);
    $('#nw-cards').innerHTML = [
      ['Net worth', nw.total], ['Cash', nw.cash], ['Investments', nw.investments], ['Other assets', nw.assets], ['Liabilities', nw.liabilities],
    ].map(([l, v]) => '<div class="card"><div class="label">' + l + '</div><div class="value">' + money(v) + '</div></div>').join('');

    const months = E.monthlyCashFlow(txns);
    const max = Math.max(1, ...months.map((m) => Math.max(m.income, m.spending)));
    $('#cashflow').innerHTML = '<table><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Net</th><th style="width:30%"></th></tr>' +
      months.map((m) => '<tr><td>' + m.month + '</td><td class="num credit">' + money(m.income) + '</td><td class="num">' + money(m.spending) + '</td><td class="num">' + money(m.net) + '</td>' +
        '<td><div class="track" style="background:#eef1f6;border-radius:6px;height:10px"><div style="width:' + (100 * m.spending / max).toFixed(0) + '%;background:#1f6feb;height:100%;border-radius:6px"></div></div></td></tr>').join('') + '</table>';

    const last = months[months.length - 1];
    const byCat = E.spendingByCategory(txns, last && last.month);
    $('#cat-month').textContent = last ? '· ' + last.month : '';
    const cmax = Math.max(1, ...byCat.map((c) => c.amount));
    $('#bycat').innerHTML = byCat.map((c) => '<div class="bar"><span>' + esc(c.category) + '</span><div class="track"><div class="fill" style="width:' + (100 * c.amount / cmax).toFixed(0) + '%"></div></div><span style="text-align:right">' + money(c.amount) + '</span></div>').join('');

    const bals = E.accountBalances(txns);
    $('#accounts').innerHTML = '<tr><th>Account</th><th>Type</th><th>Last 4</th><th class="num">Balance</th></tr>' +
      bals.map((a) => '<tr><td>' + esc(a.name) + '</td><td>' + esc(a.type) + '</td><td>' + esc(a.last4) + '</td><td class="num">' + money(a.balance) + (a.type === 'credit' ? ' owed' : '') + '</td></tr>').join('');

    $('#holdings').innerHTML = '<tr><th>Item</th><th>Kind</th><th class="num">Value</th></tr>' +
      D.holdings.map((h) => '<tr><td>' + esc(h.name) + ' (' + esc(h.symbol) + ')</td><td>Investment</td><td class="num">' + money(h.quantity * h.price) + '</td></tr>').join('') +
      D.assets.map((a) => '<tr><td>' + esc(a.name) + '</td><td>' + esc(a.kind) + '</td><td class="num">' + money(a.value) + '</td></tr>').join('') +
      D.liabilities.map((l) => '<tr><td>' + esc(l.name) + '</td><td>' + esc(l.kind) + '</td><td class="num">-' + money(l.balance) + '</td></tr>').join('');
  }

  function renderTxns() {
    const q = ($('#search').value || '').toLowerCase();
    const acctName = Object.fromEntries(D.accounts.map((a) => [a.id, a.name]));
    const rows = txns.filter((t) => !q || (t.merchant + ' ' + (t.category || '')).toLowerCase().includes(q)).slice(0, 200);
    $('#txns').innerHTML = '<tr><th>Date</th><th>Merchant</th><th>Account</th><th>Category</th><th>Source</th><th class="num">Amount</th></tr>' +
      rows.map((t) => '<tr><td>' + t.date + '</td><td>' + esc(t.merchant) + '</td><td>' + esc(acctName[t.account] || t.account) + '</td><td>' +
        (t.category ? '<span class="tag">' + esc(t.category) + '</span>' : '<span class="tag review">Needs review</span>') + '</td><td>' + esc(t.source) + '</td>' +
        '<td class="num ' + (t.direction === 'credit' ? 'credit' : '') + '">' + (t.direction === 'credit' ? '+' : '-') + money(t.amount) + '</td></tr>').join('');
  }

  function renderReview() {
    const groups = {};
    txns.filter((t) => !t.category).forEach((t) => { (groups[t.merchant] = groups[t.merchant] || []).push(t); });
    const names = Object.keys(groups);
    if (!names.length) { $('#review-list').innerHTML = '<p>Nothing to review. Every transaction has a category.</p>'; return; }
    const opts = D.categories.map((c) => '<option>' + esc(c) + '</option>').join('');
    $('#review-list').innerHTML = '<table><tr><th>Merchant</th><th class="num">Count</th><th>Category</th><th></th></tr>' +
      names.map((m) => '<tr><td>' + esc(m) + '</td><td class="num">' + groups[m].length + '</td><td><select data-merchant="' + esc(m) + '"><option value="">Choose…</option>' + opts + '</select></td>' +
        '<td><button data-save="' + esc(m) + '">Save</button></td></tr>').join('') + '</table>';
  }

  $('#review-list').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-save]');
    if (!b) return;
    const m = b.dataset.save;
    const sel = document.querySelector('select[data-merchant="' + CSS.escape(m) + '"]');
    if (!sel || !sel.value) return;
    memory = E.rememberFix(memory, m, sel.value);
    txns = E.categorizeAll(txns, memory);
    renderAll();
  });

  $('#search').addEventListener('input', renderTxns);

  const SAMPLE_CSV = [
    'date,description,amount',
    '2026-12-28,CORNER CAFE #4412,-6.25',
    '2026-12-28,GREEN BASKET GROCERS,-54.10',
    '2026-12-29,Sample Rideshare Trip,-18.40',
    '2026-12-29,PIXEL WORKSHOP 12/29,-42.00',
    '2026-12-30,SAMPLE EMPLOYER PAYROLL,2600.00',
    '2026-12-30,Cloud Plus Storage,-2.99',
    '2026-12-31,Mystery Kiosk 883,-7.50',
  ].join('\n');

  function showUpload(text) {
    const rows = E.categorizeAll(E.parseCsv(text), memory);
    $('#upload-result').innerHTML = '<tr><th>Date</th><th>Description</th><th>Category</th><th>How</th><th class="num">Amount</th></tr>' +
      rows.map((t) => '<tr><td>' + t.date + '</td><td>' + esc(t.merchant) + '</td><td>' + (t.category ? '<span class="tag">' + esc(t.category) + '</span>' : '<span class="tag review">Needs review</span>') +
        '</td><td>' + esc(t.source) + '</td><td class="num">' + (t.direction === 'credit' ? '+' : '-') + money(t.amount) + '</td></tr>').join('');
  }
  $('#load-sample').addEventListener('click', () => showUpload(SAMPLE_CSV));
  $('#file').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => showUpload(String(r.result));
    r.readAsText(f);
  });

  function addMsg(text, who) {
    const d = document.createElement('div');
    d.className = 'msg ' + who;
    d.textContent = text;
    $('#chat').appendChild(d);
  }
  function ask(q) {
    if (!q.trim()) return;
    addMsg(q, 'user');
    addMsg(E.coachAnswer(q, txns), 'bot');
  }
  $('#ask').addEventListener('submit', (e) => { e.preventDefault(); ask($('#question').value); $('#question').value = ''; });
  const suggestions = ['What is my net worth?', 'Where did I spend the most?', 'How much did I spend on groceries?', 'How much did I save?'];
  $('#suggestions').innerHTML = suggestions.map((s) => '<button type="button">' + esc(s) + '</button>').join('');
  $('#suggestions').addEventListener('click', (e) => { if (e.target.tagName === 'BUTTON') ask(e.target.textContent); });
  addMsg('Hi! Ask me about the sample finances.', 'bot');

  function renderAll() { renderOverview(); renderTxns(); renderReview(); }
  renderAll();
})();
