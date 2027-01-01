// FinTracker showcase tests. Run: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../data/sample-data.js');
const E = require('../js/engine.js');

const txns = E.categorizeAll(D.buildTransactions(new Date('2026-12-31T12:00:00Z')));

test('sample data is deterministic and clearly synthetic', () => {
  const a = D.buildTransactions(new Date('2026-12-31T12:00:00Z'));
  const b = D.buildTransactions(new Date('2026-12-31T12:00:00Z'));
  assert.deepEqual(a, b);
  assert.ok(a.length > 100);
  for (const acct of D.accounts) assert.match(acct.name, /^Sample /);
});

test('merchant names normalize before memory lookup', () => {
  assert.equal(E.normalizeMerchant('CORNER CAFE #4412'), 'CORNER CAFE');
  assert.equal(E.categorize({ merchant: 'CORNER CAFE #4412' }).category, 'Food & Drinks');
});

test('categorization chain: memory, then rule, then review', () => {
  assert.equal(E.categorize({ merchant: 'Sample Rent' }).source, 'memory');
  assert.equal(E.categorize({ merchant: 'Sample Rideshare Trip' }).source, 'rule');
  const miss = E.categorize({ merchant: 'Pixel Workshop' });
  assert.equal(miss.source, 'review');
  assert.equal(miss.category, null);
});

test('a saved fix is remembered for the merchant', () => {
  const before = txns.filter((t) => t.merchant === 'Pixel Workshop');
  assert.equal(before.length, 2);
  assert.ok(before.every((t) => !t.category));
  const mem = E.rememberFix(D.merchantMemory, 'Pixel Workshop', 'Shopping');
  const after = E.categorizeAll(txns, mem).filter((t) => t.merchant === 'Pixel Workshop');
  assert.ok(after.every((t) => t.category === 'Shopping' && t.source === 'memory'));
});

test('transfers are excluded from spending', () => {
  const months = E.monthlyCashFlow(txns);
  const cats = E.spendingByCategory(txns);
  assert.ok(!cats.some((c) => c.category === 'Transfer'));
  assert.ok(months.length >= 4);
  for (const m of months) assert.equal(+(m.income - m.spending).toFixed(2), m.net);
});

test('net worth = cash + investments + assets - liabilities', () => {
  const nw = E.netWorth(txns);
  assert.equal(+(nw.cash + nw.investments + nw.assets - nw.liabilities).toFixed(2), nw.total);
  assert.ok(nw.investments > 0);
});

test('CSV parser reads signed amounts', () => {
  const rows = E.parseCsv('date,description,amount\n2026-12-28,CORNER CAFE,-6.25\n2026-12-30,SAMPLE EMPLOYER PAYROLL,2600.00\nbad line');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].direction, 'debit');
  assert.equal(rows[1].direction, 'credit');
  assert.equal(rows[1].amount, 2600);
});

test('coach answers from computed figures only', () => {
  assert.match(E.coachAnswer('What is my net worth?', txns), /Sample net worth is \$/);
  assert.match(E.coachAnswer('Where did I spend the most?', txns), /Top spending categories/);
  assert.match(E.coachAnswer('hello', txns), /Try asking/);
});
