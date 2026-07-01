/**
 * Shift management for Tricore Fuel Station
 */
const { uid, today, nowTime } = require('./utils');

function startShift(currentShift, attendantName) {
  if (currentShift) return { error: 'A shift is already active. End it first.' };
  if (!attendantName) return { error: 'Attendant name is required.' };
  return {
    shift: {
      id: uid(), date: today(), attendant: attendantName,
      start: nowTime(), end: null, sales: 0, litres: 0, status: 'active'
    }
  };
}

function endShift(currentShift) {
  if (!currentShift) return { error: 'No active shift to end.' };
  return {
    completedShift: {
      ...currentShift,
      end: nowTime(),
      status: 'closed'
    }
  };
}

function addSaleToShift(shift, saleTotal, saleLitres) {
  if (!shift) return shift;
  shift.sales += saleTotal;
  shift.litres += saleLitres;
  return shift;
}

function getShiftsByAttendant(shifts, attendantName) {
  return shifts.filter(s => s.attendant === attendantName);
}

function getShiftsByDate(shifts, date) {
  return shifts.filter(s => s.date === date);
}

module.exports = {
  startShift,
  endShift,
  addSaleToShift,
  getShiftsByAttendant,
  getShiftsByDate
};
