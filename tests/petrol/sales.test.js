const {
  createSale,
  applyFuelSale,
  getTodaySales,
  getTotalRevenue,
  getTotalLitres,
  getSalesByFuelType,
  getLitresByFuelType
} = require('../../src/petrol/sales');

describe('petrol/sales', () => {
  const tanks = {
    Petrol: { capacity: 20000, current: 12500 },
    Diesel: { capacity: 15000, current: 8200 },
    Kerosene: { capacity: 10000, current: 6800 }
  };

  describe('createSale', () => {
    it('should create a valid fuel sale', () => {
      const result = createSale({
        pump: 1, fuel: 'Petrol', litres: 35, rate: 3200,
        payment: 'Cash', plate: 'T 123 ABC', attendant: 'Juma'
      }, tanks);
      expect(result.error).toBeUndefined();
      expect(result.sale).toBeDefined();
      expect(result.sale.fuel).toBe('Petrol');
      expect(result.sale.litres).toBe(35);
      expect(result.sale.total).toBe(112000);
      expect(result.sale.attendant).toBe('Juma');
    });

    it('should reject zero litres', () => {
      const result = createSale({ fuel: 'Petrol', litres: 0, rate: 3200 }, tanks);
      expect(result.error).toContain('litres');
    });

    it('should reject negative litres', () => {
      const result = createSale({ fuel: 'Petrol', litres: -5, rate: 3200 }, tanks);
      expect(result.error).toContain('litres');
    });

    it('should reject when exceeding tank level', () => {
      const result = createSale({ fuel: 'Petrol', litres: 15000, rate: 3200 }, tanks);
      expect(result.error).toContain('Insufficient');
    });

    it('should reject missing fuel type', () => {
      const result = createSale({ fuel: '', litres: 10, rate: 3200 }, tanks);
      expect(result.error).toBeDefined();
    });

    it('should reject invalid fuel type', () => {
      const result = createSale({ fuel: 'LPG', litres: 10, rate: 3200 }, tanks);
      expect(result.error).toContain('Invalid');
    });

    it('should default payment to Cash', () => {
      const result = createSale({ pump: 1, fuel: 'Diesel', litres: 10, rate: 3100 }, tanks);
      expect(result.sale.payment).toBe('Cash');
    });
  });

  describe('applyFuelSale', () => {
    it('should deduct litres from tank', () => {
      const testTanks = { Petrol: { capacity: 20000, current: 12500 } };
      applyFuelSale(testTanks, 'Petrol', 35);
      expect(testTanks.Petrol.current).toBe(12465);
    });

    it('should not crash for invalid fuel type', () => {
      const testTanks = { Petrol: { capacity: 20000, current: 12500 } };
      applyFuelSale(testTanks, 'LPG', 10);
      expect(testTanks.Petrol.current).toBe(12500);
    });
  });

  describe('getTodaySales', () => {
    it('should filter sales for today', () => {
      const td = new Date().toISOString().split('T')[0];
      const sales = [
        { date: td, total: 100 },
        { date: '2020-01-01', total: 200 },
        { date: td, total: 300 }
      ];
      expect(getTodaySales(sales)).toHaveLength(2);
    });
  });

  describe('getTotalRevenue', () => {
    it('should sum all sale totals', () => {
      const sales = [{ total: 112000 }, { total: 155000 }, { total: 64000 }];
      expect(getTotalRevenue(sales)).toBe(331000);
    });

    it('should return 0 for empty array', () => {
      expect(getTotalRevenue([])).toBe(0);
    });
  });

  describe('getTotalLitres', () => {
    it('should sum all litres dispensed', () => {
      const sales = [{ litres: 35 }, { litres: 50 }, { litres: 20 }];
      expect(getTotalLitres(sales)).toBe(105);
    });
  });

  describe('getSalesByFuelType', () => {
    it('should group revenue by fuel type', () => {
      const sales = [
        { fuel: 'Petrol', total: 112000 },
        { fuel: 'Diesel', total: 155000 },
        { fuel: 'Petrol', total: 64000 }
      ];
      const result = getSalesByFuelType(sales);
      expect(result.Petrol).toBe(176000);
      expect(result.Diesel).toBe(155000);
    });
  });

  describe('getLitresByFuelType', () => {
    it('should group litres by fuel type', () => {
      const sales = [
        { fuel: 'Petrol', litres: 35 },
        { fuel: 'Diesel', litres: 50 },
        { fuel: 'Petrol', litres: 20 }
      ];
      const result = getLitresByFuelType(sales);
      expect(result.Petrol).toBe(55);
      expect(result.Diesel).toBe(50);
    });
  });
});
