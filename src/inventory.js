/**
 * Inventory management logic for TricorePOS
 */
const { uid } = require('./utils');

function createInventoryItem(data) {
  const { name, price, stock } = data;
  if (!name || isNaN(price) || isNaN(stock)) return null;
  return {
    id: data.id || uid(),
    name,
    cat: data.cat || '',
    size: data.size || '',
    color: data.color || '',
    price: parseFloat(price),
    cost: parseFloat(data.cost) || 0,
    stock: parseInt(stock),
    sku: data.sku || ''
  };
}

function updateInventoryItem(inventory, itemId, data) {
  const idx = inventory.findIndex(i => i.id === itemId);
  if (idx < 0) return inventory;
  const updated = createInventoryItem({ ...data, id: itemId });
  if (!updated) return inventory;
  inventory[idx] = updated;
  return inventory;
}

function deleteInventoryItem(inventory, itemId) {
  return inventory.filter(i => i.id !== itemId);
}

function filterInventory(inventory, searchTerm, category) {
  return inventory.filter(i =>
    i.name.toLowerCase().includes((searchTerm || '').toLowerCase()) &&
    (!category || i.cat === category)
  );
}

function getItemStatus(item) {
  if (item.stock === 0) return 'out';
  if (item.stock <= 3) return 'low';
  return 'ok';
}

function getLowStockItems(inventory) {
  return inventory.filter(i => i.stock <= 3);
}

module.exports = {
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  filterInventory,
  getItemStatus,
  getLowStockItems
};
