const {
  filterByPeriod,
  calculateRevenue,
  calculateNetProfit,
  getTopItems,
  getSalesByCategory,
  getLabels,
  buildCSVData
} = require('../src/reports');

describe('reports', () => {
  describe('filterByPeriod', () => {
    it('should filter items for "all" period (return everything)', () => {
      const items = [
        { date: '2020-01-01' },
        { date: '2026-06-15' }
      ];
      const result = filterByPeriod(items, 'date', 'all');
      expect(result).toHaveLength(2);
    });

    it('should filter items for "year" period', () => {
      const currentYear = new Date().getFullYear().toString();
      const items = [
        { date: `${currentYear}-01-01` },
        { date: `${currentYear}-06-15` },
        { date: '2020-03-01' }
      ];
      const result = filterByPeriod(items, 'date', 'year');
      expect(result).toHaveLength(2);
    });

    it('should filter items for "month" period', () => {
      const now = new Date();
      const prefix = now.toISOString().substr(0, 7);
      const items = [
        { date: `${prefix}-01` },
        { date: `${prefix}-15` },
        { date: '2020-01-01' }
      ];
      const result = filterByPeriod(items, 'date', 'month');
      expect(result).toHaveLength(2);
    });

    it('should filter items for "week" period', () => {
      const today = new Date().toISOString().split('T')[0];
      const oldDate = '2020-01-01';
      const items = [
        { date: today },
        { date: oldDate }
      ];
      const result = filterByPeriod(items, 'date', 'week');
      expect(result).toHaveLength(1);
      expect(result[0].date).toBe(today);
    });
  });

  describe('calculateRevenue', () => {
    it('should sum all sales totals', () => {
      const sales = [
        { total: 45000 },
        { total: 85000 },
        { total: 36000 }
      ];
      expect(calculateRevenue(sales)).toBe(166000);
    });

    it('should return 0 for empty sales', () => {
      expect(calculateRevenue([])).toBe(0);
    });
  });

  describe('calculateNetProfit', () => {
    it('should calculate revenue minus expenses', () => {
      const sales = [{ total: 100000 }, { total: 50000 }];
      const expenses = [{ amount: 30000 }, { amount: 20000 }];
      expect(calculateNetProfit(sales, expenses)).toBe(100000);
    });

    it('should return negative for losses', () => {
      const sales = [{ total: 50000 }];
      const expenses = [{ amount: 80000 }];
      expect(calculateNetProfit(sales, expenses)).toBe(-30000);
    });

    it('should handle empty arrays', () => {
      expect(calculateNetProfit([], [])).toBe(0);
    });
  });

  describe('getTopItems', () => {
    const sales = [
      { items: [{ name: 'Jeans', qty: 3, price: 45000 }, { name: 'Shirt', qty: 1, price: 18000 }] },
      { items: [{ name: 'Jeans', qty: 2, price: 45000 }, { name: 'Dress', qty: 1, price: 38000 }] },
      { items: [{ name: 'Shirt', qty: 5, price: 18000 }] }
    ];

    it('should return top items sorted by revenue', () => {
      const result = getTopItems(sales, 3);
      expect(result[0].name).toBe('Jeans');
      expect(result[0].qty).toBe(5);
      expect(result[0].revenue).toBe(225000);
    });

    it('should respect limit parameter', () => {
      const result = getTopItems(sales, 2);
      expect(result).toHaveLength(2);
    });

    it('should handle empty sales', () => {
      expect(getTopItems([], 5)).toHaveLength(0);
    });

    it('should handle sales without items', () => {
      const salesNoItems = [{ total: 100 }];
      expect(getTopItems(salesNoItems, 5)).toHaveLength(0);
    });

    it('should aggregate quantities across sales', () => {
      const result = getTopItems(sales, 10);
      const shirt = result.find(r => r.name === 'Shirt');
      expect(shirt.qty).toBe(6);
      expect(shirt.revenue).toBe(108000);
    });
  });

  describe('getSalesByCategory', () => {
    it('should group revenue by category', () => {
      const sales = [
        { items: [{ name: 'Jeans', qty: 1, price: 45000 }] },
        { items: [{ name: 'Shoes', qty: 1, price: 85000 }] }
      ];
      const inventory = [
        { name: 'Jeans', cat: "Men's Wear" },
        { name: 'Shoes', cat: 'Shoes' }
      ];
      const result = getSalesByCategory(sales, inventory);
      expect(result["Men's Wear"]).toBe(45000);
      expect(result['Shoes']).toBe(85000);
    });

    it('should use "Other" for items not in inventory', () => {
      const sales = [{ items: [{ name: 'Unknown', qty: 1, price: 10000 }] }];
      const result = getSalesByCategory(sales, []);
      expect(result['Other']).toBe(10000);
    });

    it('should handle empty sales', () => {
      const result = getSalesByCategory([], []);
      expect(Object.keys(result)).toHaveLength(0);
    });
  });

  describe('getLabels', () => {
    it('should return 7 labels for week period', () => {
      const labels = getLabels('week', []);
      expect(labels).toHaveLength(7);
      labels.forEach(l => expect(l).toMatch(/^\d{4}-\d{2}-\d{2}$/));
    });

    it('should return correct number of days for month period', () => {
      const labels = getLabels('month', []);
      const now = new Date();
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      expect(labels).toHaveLength(daysInMonth);
    });

    it('should return 12 labels for year period', () => {
      const labels = getLabels('year', []);
      expect(labels).toHaveLength(12);
      labels.forEach(l => expect(l).toMatch(/^\d{4}-\d{2}$/));
    });

    it('should return unique months from sales for "all" period', () => {
      const sales = [
        { date: '2026-01-10' },
        { date: '2026-01-20' },
        { date: '2026-03-15' }
      ];
      const labels = getLabels('all', sales);
      expect(labels).toEqual(['2026-01', '2026-03']);
    });

    it('should return sorted labels for "all" period', () => {
      const sales = [
        { date: '2026-03-01' },
        { date: '2026-01-01' },
        { date: '2026-02-01' }
      ];
      const labels = getLabels('all', sales);
      expect(labels).toEqual(['2026-01', '2026-02', '2026-03']);
    });
  });

  describe('buildCSVData', () => {
    it('should build CSV with header row', () => {
      const sales = [];
      const result = buildCSVData(sales);
      expect(result[0]).toEqual(['Date', 'Customer', 'Items', 'Total', 'Payment', 'Cashier']);
    });

    it('should include sale data rows', () => {
      const sales = [
        {
          date: '2026-01-15',
          customer: 'John',
          items: [{ name: 'Jeans', qty: 2 }, { name: 'Shirt', qty: 1 }],
          total: 108000,
          payment: 'Cash',
          cashier: 'Grace'
        }
      ];
      const result = buildCSVData(sales);
      expect(result).toHaveLength(2);
      expect(result[1][0]).toBe('2026-01-15');
      expect(result[1][1]).toBe('John');
      expect(result[1][2]).toBe('Jeansx2;Shirtx1');
      expect(result[1][3]).toBe(108000);
      expect(result[1][4]).toBe('Cash');
      expect(result[1][5]).toBe('Grace');
    });

    it('should handle missing cashier', () => {
      const sales = [
        {
          date: '2026-01-15',
          customer: 'John',
          items: [{ name: 'A', qty: 1 }],
          total: 100,
          payment: 'Cash'
        }
      ];
      const result = buildCSVData(sales);
      expect(result[1][5]).toBe('');
    });
  });
});
