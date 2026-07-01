/**
 * Expense management for Tricore Fuel Station
 */
const { uid } = require('./utils');

function createExpense(data) {
  const { date, cat, desc, amount, paid } = data;
  if (!date || !desc || !amount || amount <= 0) return null;
  return {
    id: uid(), date, cat: cat || 'Other',
    desc, amount: parseFloat(amount),
    paid: paid || 'Cash'
  };
}

function deleteExpense(expenses, expenseId) {
  return expenses.filter(e => e.id !== expenseId);
}

function getMonthlyExpenses(expenses) {
  const m = new Date().toISOString().substr(0, 7);
  return expenses.filter(e => e.date.startsWith(m));
}

function getYearlyExpenses(expenses) {
  const y = new Date().getFullYear().toString();
  return expenses.filter(e => e.date.startsWith(y));
}

function sumExpenses(expenses) {
  return expenses.reduce((acc, e) => acc + e.amount, 0);
}

module.exports = {
  createExpense,
  deleteExpense,
  getMonthlyExpenses,
  getYearlyExpenses,
  sumExpenses
};
