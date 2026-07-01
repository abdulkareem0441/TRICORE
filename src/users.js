/**
 * User management logic for TricorePOS
 */
const { uid, today } = require('./utils');

function createUser(data, existingUsers) {
  const { name, email, role } = data;
  if (!name || !name.trim() || !email || !email.trim()) return null;
  if (existingUsers && existingUsers.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return null;
  }
  return {
    id: data.id || uid(),
    name: name.trim(),
    email: email.trim(),
    role: role || 'cashier',
    status: data.status || 'active',
    notes: data.notes || '',
    companies: data.companies || [],
    created: data.created || today()
  };
}

function updateUser(users, userId, data) {
  const idx = users.findIndex(u => u.id === userId);
  if (idx < 0) return users;
  users[idx] = {
    ...users[idx],
    name: data.name || users[idx].name,
    email: data.email || users[idx].email,
    role: data.role || users[idx].role,
    status: data.status !== undefined ? data.status : users[idx].status,
    notes: data.notes !== undefined ? data.notes : users[idx].notes,
    companies: data.companies !== undefined ? data.companies : users[idx].companies
  };
  return users;
}

function deleteUser(users, userId) {
  return users.filter(u => u.id !== userId);
}

function assignUserToCompany(users, userId, companyId) {
  const user = users.find(u => u.id === userId);
  if (!user) return users;
  if (!user.companies) user.companies = [];
  if (!user.companies.includes(companyId)) {
    user.companies.push(companyId);
  }
  return users;
}

function removeUserFromCompany(users, userId, companyId) {
  const user = users.find(u => u.id === userId);
  if (!user || !user.companies) return users;
  user.companies = user.companies.filter(id => id !== companyId);
  return users;
}

function getUsersForCompany(users, companyId) {
  return users.filter(u => u.role === 'owner' || (u.companies || []).includes(companyId));
}

module.exports = {
  createUser,
  updateUser,
  deleteUser,
  assignUserToCompany,
  removeUserFromCompany,
  getUsersForCompany
};
