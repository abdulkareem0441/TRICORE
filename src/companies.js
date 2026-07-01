/**
 * Company management logic for TricorePOS
 */
const { uid, today } = require('./utils');

function createCompany(data) {
  const { name } = data;
  if (!name || !name.trim()) return null;
  return {
    id: data.id || uid(),
    name: name.trim(),
    type: data.type || 'Clothing & Fashion',
    city: data.city || '',
    country: data.country || 'Tanzania',
    phone: data.phone || '',
    tin: data.tin || '',
    currency: data.currency || 'TZS',
    sheet: data.sheet || '',
    addr: data.addr || '',
    receipt: data.receipt || '',
    color: data.color || '#2563EB',
    createdAt: data.createdAt || today(),
    inventory: data.inventory || [],
    sales: data.sales || [],
    expenses: data.expenses || []
  };
}

function updateCompany(companies, companyId, data) {
  const idx = companies.findIndex(c => c.id === companyId);
  if (idx < 0) return companies;
  const existing = companies[idx];
  const updated = createCompany({
    ...data,
    id: companyId,
    createdAt: existing.createdAt,
    inventory: data.inventory !== undefined ? data.inventory : existing.inventory,
    sales: data.sales !== undefined ? data.sales : existing.sales,
    expenses: data.expenses !== undefined ? data.expenses : existing.expenses
  });
  if (!updated) return companies;
  companies[idx] = updated;
  return companies;
}

function deleteCompany(companies, users, companyId) {
  const filteredCompanies = companies.filter(c => c.id !== companyId);
  users.forEach(u => {
    if (u.companies) {
      u.companies = u.companies.filter(x => x !== companyId);
    }
  });
  return { companies: filteredCompanies, users };
}

function getAccessibleCompanies(companies, users, currentUserEmail, currentRole) {
  if (currentRole === 'owner') return companies;
  const me = users.find(u => u.email === currentUserEmail);
  if (!me) return [];
  return companies.filter(c => (me.companies || []).includes(c.id));
}

module.exports = {
  createCompany,
  updateCompany,
  deleteCompany,
  getAccessibleCompanies
};
