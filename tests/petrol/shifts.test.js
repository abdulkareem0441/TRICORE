const {
  startShift,
  endShift,
  addSaleToShift,
  getShiftsByAttendant,
  getShiftsByDate
} = require('../../src/petrol/shifts');

describe('petrol/shifts', () => {
  describe('startShift', () => {
    it('should create a new shift', () => {
      const result = startShift(null, 'Juma Hassan');
      expect(result.error).toBeUndefined();
      expect(result.shift).toBeDefined();
      expect(result.shift.attendant).toBe('Juma Hassan');
      expect(result.shift.status).toBe('active');
      expect(result.shift.sales).toBe(0);
      expect(result.shift.litres).toBe(0);
    });

    it('should reject if shift already active', () => {
      const existing = { id: 'sh1', status: 'active' };
      const result = startShift(existing, 'Juma');
      expect(result.error).toContain('already active');
    });

    it('should reject without attendant name', () => {
      const result = startShift(null, '');
      expect(result.error).toContain('required');
    });
  });

  describe('endShift', () => {
    it('should close an active shift', () => {
      const active = { id: 'sh1', attendant: 'Juma', sales: 200000, litres: 65, status: 'active' };
      const result = endShift(active);
      expect(result.error).toBeUndefined();
      expect(result.completedShift.status).toBe('closed');
      expect(result.completedShift.end).toBeDefined();
      expect(result.completedShift.sales).toBe(200000);
    });

    it('should reject if no active shift', () => {
      const result = endShift(null);
      expect(result.error).toContain('No active shift');
    });
  });

  describe('addSaleToShift', () => {
    it('should add sale totals to shift', () => {
      const shift = { sales: 100000, litres: 30 };
      addSaleToShift(shift, 50000, 15);
      expect(shift.sales).toBe(150000);
      expect(shift.litres).toBe(45);
    });

    it('should handle null shift', () => {
      expect(addSaleToShift(null, 50000, 15)).toBeNull();
    });
  });

  describe('getShiftsByAttendant', () => {
    const shifts = [
      { attendant: 'Juma', date: '2026-01-01' },
      { attendant: 'Fatima', date: '2026-01-01' },
      { attendant: 'Juma', date: '2026-01-02' }
    ];

    it('should filter shifts by attendant name', () => {
      expect(getShiftsByAttendant(shifts, 'Juma')).toHaveLength(2);
      expect(getShiftsByAttendant(shifts, 'Fatima')).toHaveLength(1);
    });

    it('should return empty for unknown attendant', () => {
      expect(getShiftsByAttendant(shifts, 'Unknown')).toHaveLength(0);
    });
  });

  describe('getShiftsByDate', () => {
    const shifts = [
      { attendant: 'Juma', date: '2026-01-01' },
      { attendant: 'Fatima', date: '2026-01-01' },
      { attendant: 'Juma', date: '2026-01-02' }
    ];

    it('should filter shifts by date', () => {
      expect(getShiftsByDate(shifts, '2026-01-01')).toHaveLength(2);
      expect(getShiftsByDate(shifts, '2026-01-02')).toHaveLength(1);
    });
  });
});
