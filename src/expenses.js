/**
 * Expense management logic for TricorePOS
 */
const { uid } = require('./utils');

function createExpense(data) {
  const { date, desc, amount } = data;
  if (!date || !desc || isNaN(amount) || amount <= 0) return null;
  return {
    id: uid(),
    date,
    cat: data.cat || 'Other',
    desc,
    amount: parseFloat(amount),
    paid: data.paid || 'Cash',
    by: data.by || ''
  };
}

function deleteExpense(expenses, expenseId) {
  return expenses.filter(e => e.id !== expenseId);
}

function getMonthlyExpenses(expenses, yearMonth) {
  return expenses.filter(e => e.date.startsWith(yearMonth));
}

function getYearlyExpenses(expenses, year) {
  return expenses.filter(e => e.date.startsWith(year));
}

function sumExpenses(expenses) {
  return expenses.reduce((acc, e) => acc + e.amount, 0);
}

function sortExpensesByDate(expenses) {
  return [...expenses].sort((a, b) => b.date.localeCompare(a.date));
}

module.exports = {
  createExpense,
  deleteExpense,
  getMonthlyExpenses,
  getYearlyExpenses,
  sumExpenses,
  sortExpensesByDate
};
