const {
  createExpense,
  deleteExpense,
  getMonthlyExpenses,
  getYearlyExpenses,
  sumExpenses,
  sortExpensesByDate
} = require('../src/expenses');

describe('expenses', () => {
  describe('createExpense', () => {
    it('should create a valid expense', () => {
      const exp = createExpense({
        date: '2026-01-15',
        cat: 'Rent',
        desc: 'Monthly office rent',
        amount: 350000,
        paid: 'Bank',
        by: 'Owner'
      });
      expect(exp).not.toBeNull();
      expect(exp.date).toBe('2026-01-15');
      expect(exp.cat).toBe('Rent');
      expect(exp.desc).toBe('Monthly office rent');
      expect(exp.amount).toBe(350000);
      expect(exp.paid).toBe('Bank');
      expect(exp.id).toBeDefined();
    });

    it('should return null for missing date', () => {
      const exp = createExpense({ desc: 'Test', amount: 100 });
      expect(exp).toBeNull();
    });

    it('should return null for missing description', () => {
      const exp = createExpense({ date: '2026-01-15', amount: 100 });
      expect(exp).toBeNull();
    });

    it('should return null for invalid amount', () => {
      const exp = createExpense({ date: '2026-01-15', desc: 'Test', amount: NaN });
      expect(exp).toBeNull();
    });

    it('should return null for zero amount', () => {
      const exp = createExpense({ date: '2026-01-15', desc: 'Test', amount: 0 });
      expect(exp).toBeNull();
    });

    it('should return null for negative amount', () => {
      const exp = createExpense({ date: '2026-01-15', desc: 'Test', amount: -100 });
      expect(exp).toBeNull();
    });

    it('should default category to Other', () => {
      const exp = createExpense({ date: '2026-01-15', desc: 'Test', amount: 100 });
      expect(exp.cat).toBe('Other');
    });

    it('should default paid to Cash', () => {
      const exp = createExpense({ date: '2026-01-15', desc: 'Test', amount: 100 });
      expect(exp.paid).toBe('Cash');
    });
  });

  describe('deleteExpense', () => {
    it('should remove expense by id', () => {
      const expenses = [
        { id: 'e1', desc: 'A', amount: 100 },
        { id: 'e2', desc: 'B', amount: 200 }
      ];
      const result = deleteExpense(expenses, 'e1');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('e2');
    });

    it('should return unchanged array for non-existent id', () => {
      const expenses = [{ id: 'e1', desc: 'A', amount: 100 }];
      const result = deleteExpense(expenses, 'nonexistent');
      expect(result).toHaveLength(1);
    });
  });

  describe('getMonthlyExpenses', () => {
    const expenses = [
      { id: 'e1', date: '2026-01-10', amount: 100 },
      { id: 'e2', date: '2026-01-25', amount: 200 },
      { id: 'e3', date: '2026-02-05', amount: 300 },
      { id: 'e4', date: '2026-03-15', amount: 400 }
    ];

    it('should filter expenses for a specific month', () => {
      const result = getMonthlyExpenses(expenses, '2026-01');
      expect(result).toHaveLength(2);
    });

    it('should return empty for month with no expenses', () => {
      const result = getMonthlyExpenses(expenses, '2026-04');
      expect(result).toHaveLength(0);
    });
  });

  describe('getYearlyExpenses', () => {
    const expenses = [
      { id: 'e1', date: '2025-12-10', amount: 100 },
      { id: 'e2', date: '2026-01-25', amount: 200 },
      { id: 'e3', date: '2026-06-05', amount: 300 }
    ];

    it('should filter expenses for a specific year', () => {
      const result = getYearlyExpenses(expenses, '2026');
      expect(result).toHaveLength(2);
    });

    it('should return empty for year with no expenses', () => {
      const result = getYearlyExpenses(expenses, '2024');
      expect(result).toHaveLength(0);
    });
  });

  describe('sumExpenses', () => {
    it('should sum all expense amounts', () => {
      const expenses = [
        { amount: 100 },
        { amount: 200 },
        { amount: 350 }
      ];
      expect(sumExpenses(expenses)).toBe(650);
    });

    it('should return 0 for empty array', () => {
      expect(sumExpenses([])).toBe(0);
    });
  });

  describe('sortExpensesByDate', () => {
    it('should sort expenses in descending date order', () => {
      const expenses = [
        { id: 'e1', date: '2026-01-10' },
        { id: 'e2', date: '2026-03-15' },
        { id: 'e3', date: '2026-02-05' }
      ];
      const result = sortExpensesByDate(expenses);
      expect(result[0].id).toBe('e2');
      expect(result[1].id).toBe('e3');
      expect(result[2].id).toBe('e1');
    });

    it('should not mutate original array', () => {
      const expenses = [
        { id: 'e1', date: '2026-01-10' },
        { id: 'e2', date: '2026-03-15' }
      ];
      sortExpensesByDate(expenses);
      expect(expenses[0].id).toBe('e1');
    });
  });
});
