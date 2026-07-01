const {
  createExpense,
  deleteExpense,
  getMonthlyExpenses,
  getYearlyExpenses,
  sumExpenses
} = require('../../src/petrol/expenses');

describe('petrol/expenses', () => {
  describe('createExpense', () => {
    it('should create a valid expense', () => {
      const exp = createExpense({
        date: '2026-01-15', cat: 'Electricity',
        desc: 'Monthly TANESCO bill', amount: 180000, paid: 'Bank Transfer'
      });
      expect(exp).not.toBeNull();
      expect(exp.desc).toBe('Monthly TANESCO bill');
      expect(exp.amount).toBe(180000);
      expect(exp.cat).toBe('Electricity');
    });

    it('should return null for missing date', () => {
      expect(createExpense({ desc: 'Test', amount: 100 })).toBeNull();
    });

    it('should return null for missing description', () => {
      expect(createExpense({ date: '2026-01-01', amount: 100 })).toBeNull();
    });

    it('should return null for zero amount', () => {
      expect(createExpense({ date: '2026-01-01', desc: 'X', amount: 0 })).toBeNull();
    });

    it('should return null for negative amount', () => {
      expect(createExpense({ date: '2026-01-01', desc: 'X', amount: -50 })).toBeNull();
    });

    it('should default category to Other', () => {
      const exp = createExpense({ date: '2026-01-01', desc: 'Misc', amount: 50 });
      expect(exp.cat).toBe('Other');
    });

    it('should default paid to Cash', () => {
      const exp = createExpense({ date: '2026-01-01', desc: 'Misc', amount: 50 });
      expect(exp.paid).toBe('Cash');
    });
  });

  describe('deleteExpense', () => {
    it('should remove expense by id', () => {
      const expenses = [{ id: 'e1' }, { id: 'e2' }];
      expect(deleteExpense(expenses, 'e1')).toHaveLength(1);
    });
  });

  describe('getMonthlyExpenses', () => {
    it('should filter current month expenses', () => {
      const m = new Date().toISOString().substr(0, 7);
      const expenses = [
        { date: `${m}-01`, amount: 100 },
        { date: `${m}-15`, amount: 200 },
        { date: '2020-01-01', amount: 300 }
      ];
      expect(getMonthlyExpenses(expenses)).toHaveLength(2);
    });
  });

  describe('getYearlyExpenses', () => {
    it('should filter current year expenses', () => {
      const y = new Date().getFullYear().toString();
      const expenses = [
        { date: `${y}-01-01`, amount: 100 },
        { date: `${y}-06-15`, amount: 200 },
        { date: '2020-01-01', amount: 300 }
      ];
      expect(getYearlyExpenses(expenses)).toHaveLength(2);
    });
  });

  describe('sumExpenses', () => {
    it('should sum all expense amounts', () => {
      const expenses = [{ amount: 180000 }, { amount: 1200000 }];
      expect(sumExpenses(expenses)).toBe(1380000);
    });

    it('should return 0 for empty array', () => {
      expect(sumExpenses([])).toBe(0);
    });
  });
});
