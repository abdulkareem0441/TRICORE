const {
  getTankLevel,
  getTankStatus,
  getOverallTankLevel,
  createDelivery,
  applyDelivery
} = require('../../src/petrol/inventory');

describe('petrol/inventory', () => {
  describe('getTankLevel', () => {
    it('should calculate percentage correctly', () => {
      expect(getTankLevel({ capacity: 20000, current: 10000 })).toBe(50);
      expect(getTankLevel({ capacity: 20000, current: 20000 })).toBe(100);
      expect(getTankLevel({ capacity: 20000, current: 0 })).toBe(0);
    });

    it('should round to nearest integer', () => {
      expect(getTankLevel({ capacity: 20000, current: 12500 })).toBe(63);
    });

    it('should handle null/invalid tank', () => {
      expect(getTankLevel(null)).toBe(0);
      expect(getTankLevel({ capacity: 0, current: 0 })).toBe(0);
    });
  });

  describe('getTankStatus', () => {
    it('should return CRITICAL below 15%', () => {
      expect(getTankStatus({ capacity: 20000, current: 2000 })).toBe('CRITICAL');
    });

    it('should return LOW between 15-30%', () => {
      expect(getTankStatus({ capacity: 20000, current: 4000 })).toBe('LOW');
      expect(getTankStatus({ capacity: 20000, current: 5000 })).toBe('LOW');
    });

    it('should return OK above 30%', () => {
      expect(getTankStatus({ capacity: 20000, current: 7000 })).toBe('OK');
      expect(getTankStatus({ capacity: 20000, current: 20000 })).toBe('OK');
    });
  });

  describe('getOverallTankLevel', () => {
    it('should calculate overall level across all tanks', () => {
      const tanks = {
        Petrol: { capacity: 20000, current: 10000 },
        Diesel: { capacity: 10000, current: 5000 }
      };
      expect(getOverallTankLevel(tanks)).toBe(50);
    });

    it('should handle empty tanks object', () => {
      expect(getOverallTankLevel({})).toBe(0);
    });
  });

  describe('createDelivery', () => {
    const tanks = {
      Petrol: { capacity: 20000, current: 12500 },
      Diesel: { capacity: 15000, current: 8200 }
    };

    it('should create a valid delivery', () => {
      const result = createDelivery({
        fuel: 'Petrol', litres: 5000, cost: 2800, supplier: 'PUMA Energy'
      }, tanks);
      expect(result.error).toBeUndefined();
      expect(result.delivery.fuel).toBe('Petrol');
      expect(result.delivery.litres).toBe(5000);
      expect(result.delivery.total).toBe(14000000);
      expect(result.delivery.supplier).toBe('PUMA Energy');
    });

    it('should reject zero litres', () => {
      const result = createDelivery({ fuel: 'Petrol', litres: 0, cost: 2800 }, tanks);
      expect(result.error).toContain('litres');
    });

    it('should reject zero cost', () => {
      const result = createDelivery({ fuel: 'Petrol', litres: 1000, cost: 0 }, tanks);
      expect(result.error).toContain('cost');
    });

    it('should reject tank overflow', () => {
      const result = createDelivery({ fuel: 'Petrol', litres: 10000, cost: 2800 }, tanks);
      expect(result.error).toContain('overflow');
    });

    it('should reject invalid fuel type', () => {
      const result = createDelivery({ fuel: 'LPG', litres: 100, cost: 2800 }, tanks);
      expect(result.error).toContain('Invalid');
    });

    it('should default supplier to Unknown', () => {
      const result = createDelivery({ fuel: 'Diesel', litres: 1000, cost: 2700 }, tanks);
      expect(result.delivery.supplier).toBe('Unknown');
    });
  });

  describe('applyDelivery', () => {
    it('should add litres to tank', () => {
      const tanks = { Petrol: { capacity: 20000, current: 12500 } };
      applyDelivery(tanks, 'Petrol', 5000);
      expect(tanks.Petrol.current).toBe(17500);
    });

    it('should not crash for invalid fuel', () => {
      const tanks = { Petrol: { capacity: 20000, current: 12500 } };
      applyDelivery(tanks, 'LPG', 100);
      expect(tanks.Petrol.current).toBe(12500);
    });
  });
});
