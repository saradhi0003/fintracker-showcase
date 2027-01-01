// Clearly synthetic sample data for the FinTracker showcase.
// Generated deterministically. No real accounts, transactions, balances or holdings.
(function (root) {
  function rng(seed) {
    let a = seed;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const accounts = [
    { id: 'chk', name: 'Sample Checking', type: 'checking', last4: '0001', opening: 5200 },
    { id: 'sav', name: 'Sample Savings', type: 'savings', last4: '0002', opening: 15000 },
    { id: 'cc', name: 'Sample Credit Card', type: 'credit', last4: '0003', opening: 0 },
    { id: 'brk', name: 'Sample Brokerage', type: 'brokerage', last4: '0004', opening: 0 },
  ];

  const holdings = [
    { symbol: 'SMPA', name: 'Sample Broad Market Fund', quantity: 60, price: 150.0, cost: 7800 },
    { symbol: 'SMPB', name: 'Sample Bond Fund', quantity: 90, price: 50.0, cost: 4700 },
    { symbol: 'SMPC', name: 'Sample Tech Fund', quantity: 25, price: 120.0, cost: 2600 },
  ];

  const assets = [
    { name: 'Sample retirement plan', kind: 'Retirement', value: 42000 },
    { name: 'Sample vehicle', kind: 'Vehicle', value: 14000 },
  ];

  const liabilities = [
    { name: 'Sample auto loan', kind: 'Auto loan', balance: 9000 },
    { name: 'Sample card balance', kind: 'Credit card', balance: 650 },
  ];

  // merchant, category, account, min, max
  const spend = [
    ['Corner Cafe', 'Food & Drinks', 'cc', 4, 9],
    ['Green Basket Grocers', 'Groceries', 'cc', 25, 110],
    ['Neighborhood Market', 'Groceries', 'chk', 18, 80],
    ['Lunch Bowl', 'Food & Drinks', 'cc', 10, 18],
    ['City Transit', 'Transport', 'cc', 3, 12],
    ['Sample Fuel Stop', 'Transport', 'cc', 30, 60],
    ['Online Shop', 'Shopping', 'cc', 12, 140],
    ['Book Nook', 'Shopping', 'cc', 9, 35],
    ['Cinema Sample', 'Entertainment', 'cc', 12, 30],
    ['Sample Pharmacy', 'Health', 'chk', 8, 45],
  ];
  const bills = [
    ['Sample Rent', 'Housing', 'chk', 1450, 1],
    ['Sample Power Co', 'Utilities', 'chk', 92, 8],
    ['Sample Internet', 'Utilities', 'chk', 65, 12],
    ['Sample Stream', 'Subscriptions', 'cc', 14.99, 5],
    ['Sample Music', 'Subscriptions', 'cc', 10.99, 15],
    ['Sample Gym', 'Health', 'chk', 35, 20],
  ];

  const categories = ['Food & Drinks', 'Groceries', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Housing', 'Utilities', 'Subscriptions', 'Income', 'Transfer'];

  // Merchant memory: the categorizer's first stop. Keys are normalized merchant names.
  const merchantMemory = {
    'CORNER CAFE': 'Food & Drinks',
    'GREEN BASKET GROCERS': 'Groceries',
    'NEIGHBORHOOD MARKET': 'Groceries',
    'LUNCH BOWL': 'Food & Drinks',
    'CITY TRANSIT': 'Transport',
    'SAMPLE FUEL STOP': 'Transport',
    'ONLINE SHOP': 'Shopping',
    'BOOK NOOK': 'Shopping',
    'CINEMA SAMPLE': 'Entertainment',
    'SAMPLE PHARMACY': 'Health',
    'SAMPLE RENT': 'Housing',
    'SAMPLE POWER CO': 'Utilities',
    'SAMPLE INTERNET': 'Utilities',
    'SAMPLE STREAM': 'Subscriptions',
    'SAMPLE MUSIC': 'Subscriptions',
    'SAMPLE GYM': 'Health',
    'SAMPLE EMPLOYER PAYROLL': 'Income',
  };

  // Simple keyword rules used when merchant memory has no entry.
  const keywordRules = [
    [/CAFE|COFFEE|BOWL|KITCHEN|PIZZA|BAKERY/i, 'Food & Drinks'],
    [/GROCER|MARKET|FOODS/i, 'Groceries'],
    [/TRANSIT|FUEL|PARKING|RIDESHARE/i, 'Transport'],
    [/STREAM|MUSIC|CLOUD|PLUS/i, 'Subscriptions'],
    [/POWER|ELECTRIC|INTERNET|WATER/i, 'Utilities'],
    [/PHARMACY|CLINIC|GYM/i, 'Health'],
    [/PAYROLL|SALARY/i, 'Income'],
    [/TRANSFER/i, 'Transfer'],
  ];

  function iso(d) { return d.toISOString().slice(0, 10); }

  function buildTransactions(today) {
    const rand = rng(20270101);
    const out = [];
    let n = 0;
    const end = new Date(today || Date.now());
    end.setUTCHours(12, 0, 0, 0);
    const day = (back) => { const d = new Date(end); d.setUTCDate(d.getUTCDate() - back); return d; };
    const push = (d, merchant, amount, direction, account) => {
      out.push({ id: 't' + (++n), date: iso(d), merchant, description: merchant.toUpperCase(), amount: +amount.toFixed(2), direction, account });
    };
    for (let back = 120; back >= 0; back--) {
      const d = day(back);
      const count = 1 + Math.floor(rand() * 3);
      for (let i = 0; i < count; i++) {
        const [m, , acct, lo, hi] = spend[Math.floor(rand() * spend.length)];
        push(d, m, lo + rand() * (hi - lo), 'debit', acct);
      }
      if (back % 14 === 3) push(d, 'Sample Employer Payroll', 2600, 'credit', 'chk');
    }
    for (let m = 0; m < 4; m++) {
      for (const [name, , acct, amt, dom] of bills) {
        const d = new Date(end); d.setUTCMonth(d.getUTCMonth() - m, dom);
        if (d <= end && (end - d) / 86400000 <= 120) push(d, name, amt, 'debit', acct);
      }
    }
    // A few new merchants that merchant memory has not seen yet, so Review has work.
    push(day(9), 'Pixel Workshop', 42.0, 'debit', 'cc');
    push(day(4), 'Mystery Kiosk', 7.5, 'debit', 'cc');
    push(day(2), 'Pixel Workshop', 18.0, 'debit', 'cc');

    // A card payment: a transfer between own accounts, excluded from spending.
    for (let m = 0; m < 4; m++) {
      const d = new Date(end); d.setUTCMonth(d.getUTCMonth() - m, 25);
      if (d <= end && (end - d) / 86400000 <= 120) {
        push(d, 'Card Payment Transfer', 700, 'debit', 'chk');
        push(d, 'Card Payment Transfer', 700, 'credit', 'cc');
      }
    }
    return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }

  const api = { accounts, holdings, assets, liabilities, categories, merchantMemory, keywordRules, buildTransactions };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FTData = api;
})(typeof window !== 'undefined' ? window : globalThis);
