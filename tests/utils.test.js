const { ROLES, RC, PL, uid, today, fmt, canRole } = require('../src/utils');

describe('utils', () => {
  describe('ROLES', () => {
    it('should define all four roles', () => {
      expect(Object.keys(ROLES)).toEqual(['owner', 'manager', 'cashier', 'viewer']);
    });

    it('should have label and emoji for each role', () => {
      Object.values(ROLES).forEach(role => {
        expect(role).toHaveProperty('l');
        expect(role).toHaveProperty('e');
        expect(typeof role.l).toBe('string');
        expect(typeof role.e).toBe('string');
      });
    });
  });

  describe('RC (role colors)', () => {
    it('should have a color for each role', () => {
      expect(RC.owner).toBe('#c9a96e');
      expect(RC.manager).toBe('#5298e0');
      expect(RC.cashier).toBe('#52c97a');
      expect(RC.viewer).toBe('#8a8990');
    });
  });

  describe('PL (permission levels)', () => {
    it('should have descending levels from owner to viewer', () => {
      expect(PL.owner).toBeGreaterThan(PL.manager);
      expect(PL.manager).toBeGreaterThan(PL.cashier);
      expect(PL.cashier).toBeGreaterThan(PL.viewer);
    });
  });

  describe('uid', () => {
    it('should generate a string starting with underscore', () => {
      const id = uid();
      expect(id[0]).toBe('_');
    });

    it('should generate unique IDs', () => {
      const ids = new Set(Array.from({ length: 100 }, () => uid()));
      expect(ids.size).toBe(100);
    });

    it('should generate IDs of consistent length', () => {
      const id = uid();
      expect(id.length).toBeGreaterThanOrEqual(8);
      expect(id.length).toBeLessThanOrEqual(11);
    });
  });

  describe('today', () => {
    it('should return date in YYYY-MM-DD format', () => {
      const result = today();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('should return the current date', () => {
      const expected = new Date().toISOString().split('T')[0];
      expect(today()).toBe(expected);
    });
  });

  describe('fmt', () => {
    it('should format number with default TZS currency', () => {
      const result = fmt(45000);
      expect(result).toContain('TZS');
      expect(result).toContain('45,000');
    });

    it('should format with custom currency', () => {
      const result = fmt(1000, 'KES');
      expect(result).toContain('KES');
      expect(result).toContain('1,000');
    });

    it('should round decimal values', () => {
      const result = fmt(45000.7);
      expect(result).toContain('45,001');
    });

    it('should handle zero', () => {
      const result = fmt(0);
      expect(result).toBe('TZS 0');
    });

    it('should handle large numbers', () => {
      const result = fmt(1000000);
      expect(result).toContain('1,000,000');
    });
  });

  describe('canRole', () => {
    it('should allow owner to access all role levels', () => {
      expect(canRole('owner', 'owner')).toBe(true);
      expect(canRole('owner', 'manager')).toBe(true);
      expect(canRole('owner', 'cashier')).toBe(true);
      expect(canRole('owner', 'viewer')).toBe(true);
    });

    it('should allow manager to access manager and below', () => {
      expect(canRole('manager', 'owner')).toBe(false);
      expect(canRole('manager', 'manager')).toBe(true);
      expect(canRole('manager', 'cashier')).toBe(true);
      expect(canRole('manager', 'viewer')).toBe(true);
    });

    it('should allow cashier to access cashier and below', () => {
      expect(canRole('cashier', 'owner')).toBe(false);
      expect(canRole('cashier', 'manager')).toBe(false);
      expect(canRole('cashier', 'cashier')).toBe(true);
      expect(canRole('cashier', 'viewer')).toBe(true);
    });

    it('should restrict viewer to only viewer access', () => {
      expect(canRole('viewer', 'owner')).toBe(false);
      expect(canRole('viewer', 'manager')).toBe(false);
      expect(canRole('viewer', 'cashier')).toBe(false);
      expect(canRole('viewer', 'viewer')).toBe(true);
    });
  });
});
