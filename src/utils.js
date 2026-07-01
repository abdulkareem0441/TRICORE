/**
 * Utility functions for TricorePOS
 */

const ROLES = {
  owner: { l: 'Owner', e: '👑' },
  manager: { l: 'Manager', e: '🧑‍💼' },
  cashier: { l: 'Cashier', e: '🧾' },
  viewer: { l: 'Viewer', e: '👁' }
};

const RC = {
  owner: '#c9a96e',
  manager: '#5298e0',
  cashier: '#52c97a',
  viewer: '#8a8990'
};

const PL = { owner: 4, manager: 3, cashier: 2, viewer: 1 };

function uid() {
  return '_' + Math.random().toString(36).substr(2, 9);
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function fmt(n, currency) {
  const c = currency || 'TZS';
  return c + ' ' + Math.round(n).toLocaleString();
}

function canRole(currentRole, minRole) {
  return PL[currentRole] >= PL[minRole];
}

module.exports = { ROLES, RC, PL, uid, today, fmt, canRole };
