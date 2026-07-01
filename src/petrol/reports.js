/**
 * Reports and analytics for Tricore Fuel Station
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

function calculateNetProfit(sales, expenses) {
  const revenue = sales.reduce((a, s) => a + s.total, 0);
  const expenseTotal = expenses.reduce((a, e) => a + e.amount, 0);
  return revenue - expenseTotal;
}

function buildCSVData(sales) {
  const rows = [['Date', 'Time', 'Pump', 'Fuel', 'Litres', 'Rate', 'Total', 'Payment', 'Plate', 'Attendant']];
  sales.forEach(s => {
    rows.push([s.date, s.time, s.pump, s.fuel, s.litres, s.rate, s.total, s.payment, s.plate, s.attendant]);
  });
  return rows;
}

function getSalesSummaryByPump(sales, numPumps) {
  const summary = {};
  for (let i = 1; i <= numPumps; i++) {
    const pumpSales = sales.filter(s => s.pump === i);
    summary[i] = {
      transactions: pumpSales.length,
      revenue: pumpSales.reduce((a, s) => a + s.total, 0),
      litres: pumpSales.reduce((a, s) => a + s.litres, 0)
    };
  }
  return summary;
}

function getPaymentMethodBreakdown(sales) {
  const map = {};
  sales.forEach(s => { map[s.payment] = (map[s.payment] || 0) + s.total; });
  return map;
}

module.exports = {
  filterByPeriod,
  calculateNetProfit,
  buildCSVData,
  getSalesSummaryByPump,
  getPaymentMethodBreakdown
};
