const {
  createEmptyCart,
  addItemToCart,
  changeQuantity,
  calculateSubtotal,
  calculateTotal,
  buildSaleRecord,
  deductInventory
} = require('../src/cart');

describe('cart', () => {
  const sampleItem = {
    id: 'i1',
    name: 'Blue Denim Jeans',
    price: 45000,
    stock: 15
  };

  const sampleItem2 = {
    id: 'i2',
    name: 'Floral Dress',
    price: 38000,
    stock: 8
  };

  describe('createEmptyCart', () => {
    it('should return an empty array', () => {
      expect(createEmptyCart()).toEqual([]);
    });
  });

  describe('addItemToCart', () => {
    it('should add an item to an empty cart', () => {
      const cart = [];
      const result = addItemToCart(cart, sampleItem);
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: 'i1',
        name: 'Blue Denim Jeans',
        price: 45000,
        qty: 1,
        max: 15
      });
    });

    it('should increment quantity for existing item', () => {
      const cart = [{ id: 'i1', name: 'Blue Denim Jeans', price: 45000, qty: 1, max: 15 }];
      addItemToCart(cart, sampleItem);
      expect(cart[0].qty).toBe(2);
    });

    it('should not exceed stock limit', () => {
      const cart = [{ id: 'i1', name: 'Blue Denim Jeans', price: 45000, qty: 15, max: 15 }];
      addItemToCart(cart, sampleItem);
      expect(cart[0].qty).toBe(15);
    });

    it('should not add item with zero stock', () => {
      const cart = [];
      const outOfStock = { ...sampleItem, stock: 0 };
      const result = addItemToCart(cart, outOfStock);
      expect(result).toHaveLength(0);
    });

    it('should not add null item', () => {
      const cart = [];
      const result = addItemToCart(cart, null);
      expect(result).toHaveLength(0);
    });

    it('should handle multiple different items', () => {
      const cart = [];
      addItemToCart(cart, sampleItem);
      addItemToCart(cart, sampleItem2);
      expect(cart).toHaveLength(2);
    });
  });

  describe('changeQuantity', () => {
    it('should increase quantity', () => {
      const cart = [{ id: 'i1', name: 'Test', price: 100, qty: 2, max: 10 }];
      changeQuantity(cart, 'i1', 1);
      expect(cart[0].qty).toBe(3);
    });

    it('should decrease quantity', () => {
      const cart = [{ id: 'i1', name: 'Test', price: 100, qty: 3, max: 10 }];
      changeQuantity(cart, 'i1', -1);
      expect(cart[0].qty).toBe(2);
    });

    it('should remove item when quantity reaches zero', () => {
      const cart = [{ id: 'i1', name: 'Test', price: 100, qty: 1, max: 10 }];
      changeQuantity(cart, 'i1', -1);
      expect(cart).toHaveLength(0);
    });

    it('should not exceed max stock', () => {
      const cart = [{ id: 'i1', name: 'Test', price: 100, qty: 9, max: 10 }];
      changeQuantity(cart, 'i1', 5);
      expect(cart[0].qty).toBe(10);
    });

    it('should handle non-existent item gracefully', () => {
      const cart = [{ id: 'i1', name: 'Test', price: 100, qty: 2, max: 10 }];
      changeQuantity(cart, 'nonexistent', 1);
      expect(cart).toHaveLength(1);
      expect(cart[0].qty).toBe(2);
    });
  });

  describe('calculateSubtotal', () => {
    it('should calculate subtotal for single item', () => {
      const cart = [{ id: 'i1', name: 'Test', price: 45000, qty: 2, max: 10 }];
      expect(calculateSubtotal(cart)).toBe(90000);
    });

    it('should calculate subtotal for multiple items', () => {
      const cart = [
        { id: 'i1', name: 'A', price: 45000, qty: 2, max: 10 },
        { id: 'i2', name: 'B', price: 38000, qty: 1, max: 5 }
      ];
      expect(calculateSubtotal(cart)).toBe(128000);
    });

    it('should return 0 for empty cart', () => {
      expect(calculateSubtotal([])).toBe(0);
    });
  });

  describe('calculateTotal', () => {
    it('should apply zero discount', () => {
      const cart = [{ id: 'i1', name: 'Test', price: 100000, qty: 1, max: 10 }];
      expect(calculateTotal(cart, 0)).toBe(100000);
    });

    it('should apply 10% discount', () => {
      const cart = [{ id: 'i1', name: 'Test', price: 100000, qty: 1, max: 10 }];
      expect(calculateTotal(cart, 10)).toBe(90000);
    });

    it('should apply 50% discount', () => {
      const cart = [{ id: 'i1', name: 'Test', price: 100000, qty: 1, max: 10 }];
      expect(calculateTotal(cart, 50)).toBe(50000);
    });

    it('should apply 100% discount', () => {
      const cart = [{ id: 'i1', name: 'Test', price: 100000, qty: 1, max: 10 }];
      expect(calculateTotal(cart, 100)).toBe(0);
    });
  });

  describe('buildSaleRecord', () => {
    it('should build a complete sale record', () => {
      const cart = [
        { id: 'i1', name: 'Jeans', price: 45000, qty: 2, max: 10 },
        { id: 'i2', name: 'Dress', price: 38000, qty: 1, max: 5 }
      ];
      const result = buildSaleRecord(cart, 10, 'Cash', 'John', 'Grace');
      expect(result.items).toHaveLength(2);
      expect(result.subtotal).toBe(128000);
      expect(result.discount).toBe(10);
      expect(result.total).toBe(115200);
      expect(result.payment).toBe('Cash');
      expect(result.customer).toBe('John');
      expect(result.cashier).toBe('Grace');
      expect(result.id).toBeDefined();
      expect(result.date).toBeDefined();
    });

    it('should default customer to Walk-in', () => {
      const cart = [{ id: 'i1', name: 'Jeans', price: 45000, qty: 1, max: 10 }];
      const result = buildSaleRecord(cart, 0, 'Cash', '', 'Grace');
      expect(result.customer).toBe('Walk-in');
    });

    it('should return null for empty cart', () => {
      const result = buildSaleRecord([], 0, 'Cash', 'John', 'Grace');
      expect(result).toBeNull();
    });
  });

  describe('deductInventory', () => {
    it('should reduce stock by cart quantities', () => {
      const inventory = [
        { id: 'i1', name: 'Jeans', stock: 15 },
        { id: 'i2', name: 'Dress', stock: 8 }
      ];
      const cart = [
        { id: 'i1', qty: 3 },
        { id: 'i2', qty: 2 }
      ];
      deductInventory(inventory, cart);
      expect(inventory[0].stock).toBe(12);
      expect(inventory[1].stock).toBe(6);
    });

    it('should handle cart items not in inventory', () => {
      const inventory = [{ id: 'i1', name: 'Jeans', stock: 15 }];
      const cart = [{ id: 'nonexistent', qty: 1 }];
      deductInventory(inventory, cart);
      expect(inventory[0].stock).toBe(15);
    });
  });
});
