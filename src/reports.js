/**
 * Reports / analytics logic for TricorePOS
 */

function filterByPeriod(items, dateField, period) {
  const now = new Date();
  let filterFn;
  if (period === 'week') {
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    filterFn = d => new Date(d) >= weekAgo;
  } else if (period === 'month') {
    const prefix = now.toISOString().substr(0, 7);
    filterFn = d => d.startsWith(prefix);
  } else if (period === 'year') {
    filterFn = d => d.startsWith(now.getFullYear().toString());
  } else {
    filterFn = () => true;
  }
  return items.filter(item => filterFn(item[dateField]));
}

function calculateRevenue(sales) {
  return sales.reduce((acc, s) => acc + s.total, 0);
}

function calculateNetProfit(sales, expenses) {
  return calculateRevenue(sales) - expenses.reduce((acc, e) => acc + e.amount, 0);
}

function getTopItems(sales, limit) {
  const itemMap = {};
  sales.forEach(s => {
    if (!s.items) return;
    s.items.forEach(item => {
      if (!itemMap[item.name]) itemMap[item.name] = { qty: 0, rev: 0 };
      itemMap[item.name].qty += item.qty;
      itemMap[item.name].rev += item.price * item.qty;
    });
  });
  return Object.entries(itemMap)
    .sort((a, b) => b[1].rev - a[1].rev)
    .slice(0, limit || 8)
    .map(([name, data]) => ({ name, qty: data.qty, revenue: data.rev }));
}

function getSalesByCategory(sales, inventory) {
  const catMap = {};
  sales.forEach(s => {
    if (!s.items) return;
    s.items.forEach(item => {
      const invItem = inventory.find(i => i.name === item.name);
      const cat = invItem ? invItem.cat : 'Other';
      catMap[cat] = (catMap[cat] || 0) + item.price * item.qty;
    });
  });
  return catMap;
}

function getLabels(period, sales) {
  const now = new Date();
  if (period === 'week') {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });
  }
  if (period === 'month') {
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Array.from({ length: days }, (_, i) =>
      `${now.toISOString().substr(0, 7)}-${String(i + 1).padStart(2, '0')}`
    );
  }
  if (period === 'year') {
    return Array.from({ length: 12 }, (_, i) =>
      `${now.getFullYear()}-${String(i + 1).padStart(2, '0')}`
    );
  }
  const months = new Set(sales.map(s => s.date.substr(0, 7)));
  return [...months].sort();
}

function buildCSVData(sales) {
  const rows = [['Date', 'Customer', 'Items', 'Total', 'Payment', 'Cashier']];
  sales.forEach(s => {
    rows.push([
      s.date,
      s.customer,
      s.items.map(i => i.name + 'x' + i.qty).join(';'),
      s.total,
      s.payment,
      s.cashier || ''
    ]);
  });
  return rows;
}

module.exports = {
  filterByPeriod,
  calculateRevenue,
  calculateNetProfit,
  getTopItems,
  getSalesByCategory,
  getLabels,
  buildCSVData
};
