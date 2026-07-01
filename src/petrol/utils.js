/**
 * Utility functions for Tricore Fuel Station Management
 */

const FUEL_COLORS = { Petrol: '#f59e0b', Diesel: '#3b82f6', Kerosene: '#10b981' };
const ROLE_LABELS = { owner: 'Owner/Manager', attendant: 'Pump Attendant', accountant: 'Accountant', guard: 'Security Guard', cleaner: 'Cleaner' };
const PL = { owner: 3, accountant: 2, attendant: 1 };

function uid() {
  return '_' + Math.random().toString(36).substr(2, 9);
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function nowTime() {
  return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function fmt(n) {
  return 'TZS ' + Math.round(n).toLocaleString();
}

function canRole(currentRole, minRole) {
  return (PL[currentRole] || 0) >= (PL[minRole] || 99);
}

module.exports = { FUEL_COLORS, ROLE_LABELS, PL, uid, today, nowTime, fmt, canRole };
