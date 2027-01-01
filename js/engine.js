// FinTracker showcase engine: categorization, balances, cash flow, net worth,
// and a small rule-based coach. Pure functions, no network, no keys.
(function (root) {
  const D = root.FTData || (typeof require !== 'undefined' ? require('../data/sample-data.js') : null);

  function normalizeMerchant(text) {
    return String(text || '')
      .toUpperCase()
      .replace(/\b\d{2}\/\d{2}\b/g, ' ')
      .replace(/[#*]\s*\w*\d\w*/g, ' ')
      .replace(/\b\d{3,}\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Categorization chain: merchant memory -> keyword rule -> needs review.
  function categorize(txn, memory) {
    const mem = memory || D.merchantMemory;
    const key = normalizeMerchant(txn.merchant || txn.description);
    if (mem[key]) return { category: mem[key], source: 'memory' };
    for (const [re, cat] of D.keywordRules) {
      if (re.test(key)) return { category: cat, source: 'rule' };
    }
    return { category: null, source: 'review' };
  }

  function categorizeAll(txns, memory) {
    const mem = Object.assign({}, memory || D.merchantMemory);
    return txns.map((t) => Object.assign({}, t, categorize(t, mem)));
  }

  // A user fix is remembered for that merchant from then on.
  function rememberFix(memory, merchant, category) {
    const next = Object.assign({}, memory);
    next[normalizeMerchant(merchant)] = category;
    return next;
  }

  function isTransfer(t) { return t.category === 'Transfer'; }

  function accountBalances(txns) {
    return D.accounts.map((a) => {
      let bal = a.opening;
      for (const t of txns) {
        if (t.account !== a.id) continue;
        const sign = t.direction === 'credit' ? 1 : -1;
        // For credit cards, a purchase (debit) increases the amount owed.
        bal += a.type === 'credit' ? -sign * t.amount : sign * t.amount;
      }
      if (a.type === 'brokerage') bal = D.holdings.reduce((s, h) => s + h.quantity * h.price, 0);
      return Object.assign({}, a, { balance: +bal.toFixed(2) });
    });
  }

  function monthKey(date) { return date.slice(0, 7); }

  function monthlyCashFlow(txns) {
    const months = {};
    for (const t of txns) {
      if (isTransfer(t)) continue;
      const k = monthKey(t.date);
      months[k] = months[k] || { month: k, income: 0, spending: 0 };
      if (t.direction === 'credit' && t.category === 'Income') months[k].income += t.amount;
      else if (t.direction === 'debit') months[k].spending += t.amount;
    }
    return Object.values(months)
      .map((m) => ({ month: m.month, income: +m.income.toFixed(2), spending: +m.spending.toFixed(2), net: +(m.income - m.spending).toFixed(2) }))
      .sort((a, b) => (a.month < b.month ? -1 : 1));
  }

  function spendingByCategory(txns, month) {
    const out = {};
    for (const t of txns) {
      if (t.direction !== 'debit' || isTransfer(t)) continue;
      if (month && monthKey(t.date) !== month) continue;
      const c = t.category || 'Needs review';
      out[c] = (out[c] || 0) + t.amount;
    }
    return Object.entries(out).map(([category, amount]) => ({ category, amount: +amount.toFixed(2) })).sort((a, b) => b.amount - a.amount);
  }

  function netWorth(txns) {
    const bals = accountBalances(txns);
    const cash = bals.filter((a) => a.type === 'checking' || a.type === 'savings').reduce((s, a) => s + a.balance, 0);
    const cards = bals.filter((a) => a.type === 'credit').reduce((s, a) => s + a.balance, 0);
    const investments = D.holdings.reduce((s, h) => s + h.quantity * h.price, 0);
    const assets = D.assets.reduce((s, a) => s + a.value, 0);
    const liabilities = D.liabilities.reduce((s, l) => s + l.balance, 0) + cards;
    const total = cash + investments + assets - liabilities;
    return {
      cash: +cash.toFixed(2), investments: +investments.toFixed(2), assets: +assets.toFixed(2),
      liabilities: +liabilities.toFixed(2), total: +total.toFixed(2),
    };
  }

  // Parse a simple CSV statement: date,description,amount (negative = debit).
  function parseCsv(text) {
    const lines = String(text).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const rows = [];
    for (const line of lines) {
      const parts = line.split(',').map((p) => p.trim());
      if (parts.length < 3 || !/^\d{4}-\d{2}-\d{2}$/.test(parts[0])) continue;
      const amt = parseFloat(parts[2]);
      if (!isFinite(amt)) continue;
      rows.push({ id: 'u' + (rows.length + 1), date: parts[0], merchant: parts[1], description: parts[1].toUpperCase(), amount: Math.abs(amt), direction: amt < 0 ? 'debit' : 'credit', account: 'chk' });
    }
    return rows;
  }

  const money = (n) => '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Rule-based coach: answers come only from computed figures in the sample data.
  function coachAnswer(question, txns) {
    const q = String(question || '').toLowerCase();
    const months = monthlyCashFlow(txns);
    const last = months[months.length - 1] || { month: '', income: 0, spending: 0, net: 0 };
    const byCat = spendingByCategory(txns, last.month);
    if (/net worth/.test(q)) {
      const nw = netWorth(txns);
      return 'Sample net worth is ' + money(nw.total) + ': cash ' + money(nw.cash) + ', investments ' + money(nw.investments) + ', other assets ' + money(nw.assets) + ', minus liabilities ' + money(nw.liabilities) + '.';
    }
    if (/top|most|biggest/.test(q)) {
      const top = byCat.slice(0, 3).map((c) => c.category + ' ' + money(c.amount)).join(', ');
      return 'Top spending categories in ' + last.month + ': ' + top + '.';
    }
    if (/income|earn|salary/.test(q)) return 'Sample income in ' + last.month + ' was ' + money(last.income) + '.';
    if (/save|saving|left/.test(q)) return 'In ' + last.month + ', sample income was ' + money(last.income) + ' and spending was ' + money(last.spending) + ', leaving ' + money(last.net) + '.';
    if (/spend|spent|spending/.test(q)) {
      const m = q.match(/groceries|food|transport|shopping|entertainment|health|housing|utilities|subscriptions/);
      if (m) {
        const hit = byCat.find((c) => c.category.toLowerCase().includes(m[0]));
        return 'Sample spending on ' + (hit ? hit.category : m[0]) + ' in ' + last.month + ' was ' + money(hit ? hit.amount : 0) + '.';
      }
      return 'Sample spending in ' + last.month + ' was ' + money(last.spending) + '.';
    }
    if (/review|uncategor/.test(q)) {
      const n = txns.filter((t) => !t.category).length;
      return n ? n + ' sample transactions need a category.' : 'Every sample transaction has a category.';
    }
    return 'Try asking: "What is my net worth?", "Where did I spend the most?", "How much did I spend on groceries?", or "How much did I save?"';
  }

  const api = { normalizeMerchant, categorize, categorizeAll, rememberFix, accountBalances, monthlyCashFlow, spendingByCategory, netWorth, parseCsv, coachAnswer };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FTEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
