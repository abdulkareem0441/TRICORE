/**
 * Fuel inventory (tank) management for Tricore Fuel Station
 */
const { uid, today } = require('./utils');

function getTankLevel(tank) {
  if (!tank || tank.capacity <= 0) return 0;
  return Math.round(tank.current / tank.capacity * 100);
}

function getTankStatus(tank) {
  const pct = getTankLevel(tank);
  if (pct < 15) return 'CRITICAL';
  if (pct < 30) return 'LOW';
  return 'OK';
}

function getOverallTankLevel(tanks) {
  const totalCapacity = Object.values(tanks).reduce((a, t) => a + t.capacity, 0);
  const totalCurrent = Object.values(tanks).reduce((a, t) => a + t.current, 0);
  if (totalCapacity <= 0) return 0;
  return Math.round(totalCurrent / totalCapacity * 100);
}

function createDelivery(data, tanks) {
  const { fuel, litres, cost, supplier, date } = data;
  if (!litres || litres <= 0) return { error: 'Enter litres delivered.' };
  if (!cost || cost <= 0) return { error: 'Enter cost per litre.' };
  if (!fuel || !tanks[fuel]) return { error: 'Invalid fuel type.' };
  const maxDelivery = tanks[fuel].capacity - tanks[fuel].current;
  if (litres > maxDelivery) {
    return { error: `Tank overflow! ${fuel} capacity: ${tanks[fuel].capacity}L, current: ${tanks[fuel].current}L, max delivery: ${maxDelivery}L` };
  }
  return {
    delivery: {
      id: uid(), date: date || today(),
      fuel, litres, cost,
      total: litres * cost,
      supplier: supplier || 'Unknown'
    }
  };
}

function applyDelivery(tanks, fuel, litres) {
  if (!tanks[fuel]) return tanks;
  tanks[fuel].current += litres;
  return tanks;
}

module.exports = {
  getTankLevel,
  getTankStatus,
  getOverallTankLevel,
  createDelivery,
  applyDelivery
};
