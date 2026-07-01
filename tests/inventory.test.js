const {
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  filterInventory,
  getItemStatus,
  getLowStockItems
} = require('../src/inventory');

describe('inventory', () => {
  describe('createInventoryItem', () => {
    it('should create a valid inventory item', () => {
      const item = createInventoryItem({
        name: 'Blue Denim Jeans',
        cat: "Men's Wear",
        size: '32',
        color: 'Blue',
        price: 45000,
        cost: 28000,
        stock: 15,
        sku: 'JNS-001'
      });
      expect(item).not.toBeNull();
      expect(item.name).toBe('Blue Denim Jeans');
      expect(item.cat).toBe("Men's Wear");
      expect(item.price).toBe(45000);
      expect(item.stock).toBe(15);
      expect(item.sku).toBe('JNS-001');
      expect(item.id).toBeDefined();
    });

    it('should return null for missing name', () => {
      const item = createInventoryItem({ price: 100, stock: 5 });
      expect(item).toBeNull();
    });

    it('should return null for invalid price', () => {
      const item = createInventoryItem({ name: 'Test', price: NaN, stock: 5 });
      expect(item).toBeNull();
    });

    it('should return null for invalid stock', () => {
      const item = createInventoryItem({ name: 'Test', price: 100, stock: NaN });
      expect(item).toBeNull();
    });

    it('should use provided id if given', () => {
      const item = createInventoryItem({
        id: 'custom-id',
        name: 'Test',
        price: 100,
        stock: 5
      });
      expect(item.id).toBe('custom-id');
    });

    it('should default optional fields to empty strings', () => {
      const item = createInventoryItem({ name: 'Test', price: 100, stock: 5 });
      expect(item.cat).toBe('');
      expect(item.size).toBe('');
      expect(item.color).toBe('');
      expect(item.sku).toBe('');
      expect(item.cost).toBe(0);
    });
  });

  describe('updateInventoryItem', () => {
    it('should update an existing item', () => {
      const inventory = [
        { id: 'i1', name: 'Old Name', cat: 'Shoes', price: 100, stock: 5, size: '', color: '', cost: 0, sku: '' }
      ];
      updateInventoryItem(inventory, 'i1', {
        name: 'New Name',
        cat: 'Shoes',
        price: 200,
        stock: 10
      });
      expect(inventory[0].name).toBe('New Name');
      expect(inventory[0].price).toBe(200);
      expect(inventory[0].stock).toBe(10);
    });

    it('should not modify inventory for non-existent id', () => {
      const inventory = [
        { id: 'i1', name: 'Test', price: 100, stock: 5 }
      ];
      const result = updateInventoryItem(inventory, 'nonexistent', {
        name: 'New', price: 200, stock: 10
      });
      expect(result[0].name).toBe('Test');
    });

    it('should not update with invalid data', () => {
      const inventory = [
        { id: 'i1', name: 'Test', price: 100, stock: 5 }
      ];
      updateInventoryItem(inventory, 'i1', { name: '', price: NaN, stock: 5 });
      expect(inventory[0].name).toBe('Test');
    });
  });

  describe('deleteInventoryItem', () => {
    it('should remove item by id', () => {
      const inventory = [
        { id: 'i1', name: 'A' },
        { id: 'i2', name: 'B' }
      ];
      const result = deleteInventoryItem(inventory, 'i1');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('i2');
    });

    it('should return unchanged array for non-existent id', () => {
      const inventory = [{ id: 'i1', name: 'A' }];
      const result = deleteInventoryItem(inventory, 'nonexistent');
      expect(result).toHaveLength(1);
    });
  });

  describe('filterInventory', () => {
    const inventory = [
      { id: 'i1', name: 'Blue Denim Jeans', cat: "Men's Wear" },
      { id: 'i2', name: 'Floral Dress', cat: "Women's Wear" },
      { id: 'i3', name: 'White T-Shirt', cat: "Men's Wear" },
      { id: 'i4', name: 'Running Shoes', cat: 'Shoes' }
    ];

    it('should filter by search term (case insensitive)', () => {
      const result = filterInventory(inventory, 'blue', '');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Blue Denim Jeans');
    });

    it('should filter by category', () => {
      const result = filterInventory(inventory, '', "Men's Wear");
      expect(result).toHaveLength(2);
    });

    it('should filter by both search and category', () => {
      const result = filterInventory(inventory, 'white', "Men's Wear");
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('White T-Shirt');
    });

    it('should return all items with no filters', () => {
      const result = filterInventory(inventory, '', '');
      expect(result).toHaveLength(4);
    });

    it('should return empty for no matches', () => {
      const result = filterInventory(inventory, 'xyz', '');
      expect(result).toHaveLength(0);
    });
  });

  describe('getItemStatus', () => {
    it('should return "out" for zero stock', () => {
      expect(getItemStatus({ stock: 0 })).toBe('out');
    });

    it('should return "low" for stock between 1-3', () => {
      expect(getItemStatus({ stock: 1 })).toBe('low');
      expect(getItemStatus({ stock: 2 })).toBe('low');
      expect(getItemStatus({ stock: 3 })).toBe('low');
    });

    it('should return "ok" for stock above 3', () => {
      expect(getItemStatus({ stock: 4 })).toBe('ok');
      expect(getItemStatus({ stock: 100 })).toBe('ok');
    });
  });

  describe('getLowStockItems', () => {
    it('should return items with stock <= 3', () => {
      const inventory = [
        { id: 'i1', name: 'A', stock: 0 },
        { id: 'i2', name: 'B', stock: 2 },
        { id: 'i3', name: 'C', stock: 10 },
        { id: 'i4', name: 'D', stock: 3 }
      ];
      const result = getLowStockItems(inventory);
      expect(result).toHaveLength(3);
      expect(result.map(i => i.id)).toEqual(['i1', 'i2', 'i4']);
    });

    it('should return empty array when all items are in stock', () => {
      const inventory = [
        { id: 'i1', name: 'A', stock: 10 },
        { id: 'i2', name: 'B', stock: 50 }
      ];
      expect(getLowStockItems(inventory)).toHaveLength(0);
    });
  });
});
