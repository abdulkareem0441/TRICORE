const {
  filterByPeriod,
  calculateNetProfit,
  buildCSVData,
  getSalesSummaryByPump,
  getPaymentMethodBreakdown
} = require('../../src/petrol/reports');

describe('petrol/reports', () => {
  describe('filterByPeriod', () => {
    it('should return all items for "all" period', () => {
      const items = [{ date: '2020-01-01' }, { date: '2026-06-15' }];
      expect(filterByPeriod(items, 'date', 'all')).toHaveLength(2);
    });

    it('should filter by current year', () => {
      const y = new Date().getFullYear().toString();
      const items = [{ date: `${y}-03-01` }, { date: '2020-01-01' }];
      expect(filterByPeriod(items, 'date', 'year')).toHaveLength(1);
    });

    it('should filter by current month', () => {
      const m = new Date().toISOString().substr(0, 7);
      const items = [{ date: `${m}-10` }, { date: '2020-01-01' }];
      expect(filterByPeriod(items, 'date', 'month')).toHaveLength(1);
    });

    it('should filter by last 7 days', () => {
      const td = new Date().toISOString().split('T')[0];
      const items = [{ date: td }, { date: '2020-01-01' }];
      expect(filterByPeriod(items, 'date', 'week')).toHaveLength(1);
    });
  });

  describe('calculateNetProfit', () => {
    it('should calculate revenue minus expenses', () => {
      const sales = [{ total: 200000 }, { total: 100000 }];
      const expenses = [{ amount: 50000 }];
      expect(calculateNetProfit(sales, expenses)).toBe(250000);
    });

    it('should handle negative profit (loss)', () => {
      const sales = [{ total: 50000 }];
      const expenses = [{ amount: 100000 }];
      expect(calculateNetProfit(sales, expenses)).toBe(-50000);
    });

    it('should handle empty inputs', () => {
      expect(calculateNetProfit([], [])).toBe(0);
    });
  });

  describe('buildCSVData', () => {
    it('should include header row', () => {
      const result = buildCSVData([]);
      expect(result[0]).toContain('Date');
      expect(result[0]).toContain('Fuel');
      expect(result[0]).toContain('Litres');
    });

    it('should include sale data', () => {
      const sales = [{
        date: '2026-01-15', time: '08:15', pump: 1,
        fuel: 'Petrol', litres: 35, rate: 3200,
        total: 112000, payment: 'Cash', plate: 'T 123', attendant: 'Juma'
      }];
      const result = buildCSVData(sales);
      expect(result).toHaveLength(2);
      expect(result[1]).toContain('Petrol');
      expect(result[1]).toContain(35);
    });
  });

  describe('getSalesSummaryByPump', () => {
    const sales = [
      { pump: 1, total: 112000, litres: 35 },
      { pump: 1, total: 64000, litres: 20 },
      { pump: 2, total: 155000, litres: 50 }
    ];

    it('should group stats by pump', () => {
      const result = getSalesSummaryByPump(sales, 3);
      expect(result[1].transactions).toBe(2);
      expect(result[1].revenue).toBe(176000);
      expect(result[1].litres).toBe(55);
      expect(result[2].transactions).toBe(1);
      expect(result[3].transactions).toBe(0);
    });
  });

  describe('getPaymentMethodBreakdown', () => {
    it('should group revenue by payment method', () => {
      const sales = [
        { payment: 'Cash', total: 112000 },
        { payment: 'M-Pesa', total: 155000 },
        { payment: 'Cash', total: 64000 }
      ];
      const result = getPaymentMethodBreakdown(sales);
      expect(result.Cash).toBe(176000);
      expect(result['M-Pesa']).toBe(155000);
    });
  });
});
