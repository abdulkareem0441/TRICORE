const { FUEL_COLORS, ROLE_LABELS, PL, uid, today, nowTime, fmt, canRole } = require('../../src/petrol/utils');

describe('petrol/utils', () => {
  describe('constants', () => {
    it('should define fuel colors for all types', () => {
      expect(FUEL_COLORS.Petrol).toBe('#f59e0b');
      expect(FUEL_COLORS.Diesel).toBe('#3b82f6');
      expect(FUEL_COLORS.Kerosene).toBe('#10b981');
    });

    it('should define role labels', () => {
      expect(ROLE_LABELS.owner).toBe('Owner/Manager');
      expect(ROLE_LABELS.attendant).toBe('Pump Attendant');
      expect(ROLE_LABELS.accountant).toBe('Accountant');
    });

    it('should have descending permission levels', () => {
      expect(PL.owner).toBeGreaterThan(PL.accountant);
      expect(PL.accountant).toBeGreaterThan(PL.attendant);
    });
  });

  describe('uid', () => {
    it('should generate unique IDs starting with underscore', () => {
      const id = uid();
      expect(id[0]).toBe('_');
      expect(id.length).toBeGreaterThan(5);
    });

    it('should generate unique IDs each time', () => {
      const ids = new Set(Array.from({ length: 50 }, () => uid()));
      expect(ids.size).toBe(50);
    });
  });

  describe('today', () => {
    it('should return YYYY-MM-DD format', () => {
      expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe('nowTime', () => {
    it('should return HH:MM format', () => {
      expect(nowTime()).toMatch(/^\d{2}:\d{2}$/);
    });
  });

  describe('fmt', () => {
    it('should format with TZS currency', () => {
      expect(fmt(112000)).toContain('TZS');
      expect(fmt(112000)).toContain('112,000');
    });

    it('should handle zero', () => {
      expect(fmt(0)).toBe('TZS 0');
    });

    it('should round decimals', () => {
      expect(fmt(99.7)).toContain('100');
    });
  });

  describe('canRole', () => {
    it('should allow owner to access all levels', () => {
      expect(canRole('owner', 'owner')).toBe(true);
      expect(canRole('owner', 'accountant')).toBe(true);
      expect(canRole('owner', 'attendant')).toBe(true);
    });

    it('should restrict attendant from higher roles', () => {
      expect(canRole('attendant', 'owner')).toBe(false);
      expect(canRole('attendant', 'accountant')).toBe(false);
      expect(canRole('attendant', 'attendant')).toBe(true);
    });

    it('should handle unknown roles', () => {
      expect(canRole('unknown', 'owner')).toBe(false);
      expect(canRole('owner', 'unknown')).toBe(false);
    });
  });
});
