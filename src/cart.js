/**
 * Cart / POS logic for TricorePOS
 */
const { uid, today } = require('./utils');

function createEmptyCart() {
  return [];
}

function addItemToCart(cart, inventoryItem) {
  if (!inventoryItem || inventoryItem.stock <= 0) return cart;
  const existing = cart.find(c => c.id === inventoryItem.id);
  if (existing) {
    if (existing.qty < inventoryItem.stock) {
      existing.qty++;
    }
  } else {
    cart.push({
      id: inventoryItem.id,
      name: inventoryItem.name,
      price: inventoryItem.price,
      qty: 1,
      max: inventoryItem.stock
    });
  }
  return cart;
}

function changeQuantity(cart, itemId, delta) {
  const idx = cart.findIndex(c => c.id === itemId);
  if (idx < 0) return cart;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) {
    cart.splice(idx, 1);
  } else if (cart[idx].qty > cart[idx].max) {
    cart[idx].qty = cart[idx].max;
  }
  return cart;
}

function calculateSubtotal(cart) {
  return cart.reduce((acc, item) => acc + item.price * item.qty, 0);
}

function calculateTotal(cart, discountPercent) {
  const subtotal = calculateSubtotal(cart);
  return subtotal * (1 - discountPercent / 100);
}

function buildSaleRecord(cart, discountPercent, payment, customer, cashierName) {
  if (!cart.length) return null;
  const subtotal = calculateSubtotal(cart);
  const total = calculateTotal(cart, discountPercent);
  return {
    id: uid(),
    date: today(),
    items: cart.map(c => ({ name: c.name, qty: c.qty, price: c.price })),
    subtotal,
    discount: discountPercent,
    total,
    payment,
    customer: customer || 'Walk-in',
    cashier: cashierName
  };
}

function deductInventory(inventory, cart) {
  cart.forEach(cartItem => {
    const invItem = inventory.find(i => i.id === cartItem.id);
    if (invItem) {
      invItem.stock -= cartItem.qty;
    }
  });
  return inventory;
}

module.exports = {
  createEmptyCart,
  addItemToCart,
  changeQuantity,
  calculateSubtotal,
  calculateTotal,
  buildSaleRecord,
  deductInventory
};
