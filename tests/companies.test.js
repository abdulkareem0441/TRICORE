const {
  createCompany,
  updateCompany,
  deleteCompany,
  getAccessibleCompanies
} = require('../src/companies');

describe('companies', () => {
  describe('createCompany', () => {
    it('should create a valid company', () => {
      const co = createCompany({
        name: 'Tricore Clothing Ltd',
        type: 'Clothing & Fashion',
        city: 'Dar es Salaam',
        country: 'Tanzania',
        currency: 'TZS',
        color: '#2563EB'
      });
      expect(co).not.toBeNull();
      expect(co.name).toBe('Tricore Clothing Ltd');
      expect(co.type).toBe('Clothing & Fashion');
      expect(co.city).toBe('Dar es Salaam');
      expect(co.currency).toBe('TZS');
      expect(co.id).toBeDefined();
      expect(co.inventory).toEqual([]);
      expect(co.sales).toEqual([]);
      expect(co.expenses).toEqual([]);
    });

    it('should return null for empty name', () => {
      const co = createCompany({ name: '' });
      expect(co).toBeNull();
    });

    it('should return null for whitespace-only name', () => {
      const co = createCompany({ name: '   ' });
      expect(co).toBeNull();
    });

    it('should trim the company name', () => {
      const co = createCompany({ name: '  Tricore  ' });
      expect(co.name).toBe('Tricore');
    });

    it('should apply default values', () => {
      const co = createCompany({ name: 'Test' });
      expect(co.type).toBe('Clothing & Fashion');
      expect(co.country).toBe('Tanzania');
      expect(co.currency).toBe('TZS');
      expect(co.color).toBe('#2563EB');
    });

    it('should use provided id', () => {
      const co = createCompany({ id: 'my-id', name: 'Test' });
      expect(co.id).toBe('my-id');
    });
  });

  describe('updateCompany', () => {
    it('should update company fields', () => {
      const companies = [
        { id: 'co1', name: 'Old Name', city: 'DSM', country: 'TZ', type: 'Retail', currency: 'TZS', color: '#000', createdAt: '2026-01-01', inventory: [], sales: [], expenses: [] }
      ];
      updateCompany(companies, 'co1', { name: 'New Name', city: 'Arusha' });
      expect(companies[0].name).toBe('New Name');
      expect(companies[0].city).toBe('Arusha');
    });

    it('should preserve existing data (inventory, sales, expenses)', () => {
      const companies = [
        { id: 'co1', name: 'Test', createdAt: '2026-01-01', inventory: [{ id: 'i1' }], sales: [{ id: 's1' }], expenses: [{ id: 'e1' }] }
      ];
      updateCompany(companies, 'co1', { name: 'Updated' });
      expect(companies[0].inventory).toEqual([{ id: 'i1' }]);
      expect(companies[0].sales).toEqual([{ id: 's1' }]);
      expect(companies[0].expenses).toEqual([{ id: 'e1' }]);
    });

    it('should not modify for non-existent id', () => {
      const companies = [{ id: 'co1', name: 'Test' }];
      const result = updateCompany(companies, 'nonexistent', { name: 'New' });
      expect(result[0].name).toBe('Test');
    });
  });

  describe('deleteCompany', () => {
    it('should remove company and clean user assignments', () => {
      const companies = [
        { id: 'co1', name: 'A' },
        { id: 'co2', name: 'B' }
      ];
      const users = [
        { id: 'u1', role: 'manager', companies: ['co1', 'co2'] },
        { id: 'u2', role: 'cashier', companies: ['co1'] }
      ];
      const result = deleteCompany(companies, users, 'co1');
      expect(result.companies).toHaveLength(1);
      expect(result.companies[0].id).toBe('co2');
      expect(users[0].companies).toEqual(['co2']);
      expect(users[1].companies).toEqual([]);
    });

    it('should handle users without companies array', () => {
      const companies = [{ id: 'co1', name: 'A' }];
      const users = [{ id: 'u1', role: 'cashier' }];
      const result = deleteCompany(companies, users, 'co1');
      expect(result.companies).toHaveLength(0);
    });
  });

  describe('getAccessibleCompanies', () => {
    const companies = [
      { id: 'co1', name: 'A' },
      { id: 'co2', name: 'B' },
      { id: 'co3', name: 'C' }
    ];
    const users = [
      { id: 'u1', email: 'owner@test.com', role: 'owner', companies: ['co1', 'co2', 'co3'] },
      { id: 'u2', email: 'mgr@test.com', role: 'manager', companies: ['co1', 'co2'] },
      { id: 'u3', email: 'cash@test.com', role: 'cashier', companies: ['co1'] }
    ];

    it('should return all companies for owner', () => {
      const result = getAccessibleCompanies(companies, users, 'owner@test.com', 'owner');
      expect(result).toHaveLength(3);
    });

    it('should return only assigned companies for manager', () => {
      const result = getAccessibleCompanies(companies, users, 'mgr@test.com', 'manager');
      expect(result).toHaveLength(2);
      expect(result.map(c => c.id)).toEqual(['co1', 'co2']);
    });

    it('should return only assigned companies for cashier', () => {
      const result = getAccessibleCompanies(companies, users, 'cash@test.com', 'cashier');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('co1');
    });

    it('should return empty for unknown user', () => {
      const result = getAccessibleCompanies(companies, users, 'unknown@test.com', 'cashier');
      expect(result).toHaveLength(0);
    });
  });
});
