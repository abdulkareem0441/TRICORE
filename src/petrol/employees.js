/**
 * Employee management for Tricore Fuel Station
 */
const { uid } = require('./utils');

function createEmployee(data) {
  const { name } = data;
  if (!name || !name.trim()) return null;
  return {
    id: data.id || uid(),
    name: name.trim(),
    phone: data.phone || '',
    role: data.role || 'attendant',
    status: data.status || 'active',
    notes: data.notes || ''
  };
}

function updateEmployee(employees, empId, data) {
  const idx = employees.findIndex(e => e.id === empId);
  if (idx < 0) return employees;
  const updated = createEmployee({ ...data, id: empId });
  if (!updated) return employees;
  employees[idx] = updated;
  return employees;
}

function deleteEmployee(employees, empId) {
  return employees.filter(e => e.id !== empId);
}

function getActiveEmployees(employees) {
  return employees.filter(e => e.status === 'active');
}

function getEmployeesByRole(employees, role) {
  return employees.filter(e => e.role === role);
}

module.exports = {
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getActiveEmployees,
  getEmployeesByRole
};
