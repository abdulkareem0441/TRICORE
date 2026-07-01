/**
 * Fuel sales logic for Tricore Fuel Station
 */
const { uid, today, nowTime } = require('./utils');

function createSale(data, tanks) {
  const { pump, fuel, litres, rate, payment, plate, attendant } = data;
  if (!litres || litres <= 0) return { error: 'Enter litres dispensed.' };
  if (!fuel) return { error: 'Fuel type is required.' };
  if (!tanks[fuel]) return { error: 'Invalid fuel type.' };
  if (tanks[fuel].current < litres) {
    return { error: `Insufficient ${fuel} in tank! Available: ${tanks[fuel].current}L` };
  }
  const total = Math.round(litres * rate);
  return {
    sale: {
      id: uid(), date: today(), time: nowTime(),
      pump: pump || 1, fuel, litres, rate, total,
      payment: payment || 'Cash',
      plate: plate || '',
      attendant: attendant || ''
    }
  };
}

function applyFuelSale(tanks, fuel, litres) {
  if (!tanks[fuel]) return tanks;
  tanks[fuel].current -= litres;
  return tanks;
}

function getTodaySales(sales) {
  const td = today();
  return sales.filter(s => s.date === td);
}

function getTotalRevenue(sales) {
  return sales.reduce((acc, s) => acc + s.total, 0);
}

function getTotalLitres(sales) {
  return sales.reduce((acc, s) => acc + s.litres, 0);
}

function getSalesByFuelType(sales) {
  const map = {};
  sales.forEach(s => { map[s.fuel] = (map[s.fuel] || 0) + s.total; });
  return map;
}

function getLitresByFuelType(sales) {
  const map = {};
  sales.forEach(s => { map[s.fuel] = (map[s.fuel] || 0) + s.litres; });
  return map;
}

module.exports = {
  createSale,
  applyFuelSale,
  getTodaySales,
  getTotalRevenue,
  getTotalLitres,
  getSalesByFuelType,
  getLitresByFuelType
};
