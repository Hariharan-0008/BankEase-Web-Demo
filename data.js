const STORAGE_KEY = 'bankease_web_demo_v1';

function daysAgo(days, hour = 10) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 15, 0, 0);
  return date.toISOString();
}

export function createSeedData() {
  const accounts = [
    { id: 'acc-1001', number: 'BE10012001', name: 'Aarav Sharma', type: 'Savings', balance: 42850, status: 'Active', createdAt: daysAgo(94, 9) },
    { id: 'acc-1002', number: 'BE10012002', name: 'Maya Krishnan', type: 'Current', balance: 126400, status: 'Active', createdAt: daysAgo(76, 11) },
    { id: 'acc-1003', number: 'BE10012003', name: 'Rohan Mehta', type: 'Savings', balance: 18750, status: 'Active', createdAt: daysAgo(51, 14) },
    { id: 'acc-1004', number: 'BE10012004', name: 'Ananya Iyer', type: 'Current', balance: 79200, status: 'Active', createdAt: daysAgo(28, 12) }
  ];
  const transactions = [
    tx('TXN-8041', 0, 'Deposit', 12000, 'acc-1001', null, 'Monthly savings'),
    tx('TXN-8040', 1, 'Withdrawal', 4500, 'acc-1002', null, 'Office expenses'),
    tx('TXN-8039', 2, 'Transfer sent', 3500, 'acc-1001', 'acc-1003', 'Shared expense'),
    tx('TXN-8038', 3, 'Transfer received', 3500, 'acc-1003', 'acc-1001', 'Shared expense'),
    tx('TXN-8037', 4, 'Deposit', 18000, 'acc-1004', null, 'Business income'),
    tx('TXN-8036', 5, 'Withdrawal', 2200, 'acc-1003', null, 'Personal expense'),
    tx('TXN-8035', 8, 'Deposit', 8000, 'acc-1002', null, 'Cash deposit'),
    tx('TXN-8034', 11, 'Transfer sent', 5000, 'acc-1004', 'acc-1002', 'Vendor payment'),
    tx('TXN-8033', 11, 'Transfer received', 5000, 'acc-1002', 'acc-1004', 'Vendor payment'),
    tx('TXN-8032', 15, 'Deposit', 6500, 'acc-1003', null, 'Savings top-up'),
    tx('TXN-8031', 19, 'Withdrawal', 3000, 'acc-1001', null, 'Utility bills'),
    tx('TXN-8030', 24, 'Deposit', 15000, 'acc-1004', null, 'Business income')
  ];
  return { accounts, transactions, nextAccount: 1005, nextTransaction: 8042 };
}
function tx(id, days, type, amount, accountId, relatedAccountId, note) {
  return { id, date: daysAgo(days), type, amount, accountId, relatedAccountId, note, status: 'Completed' };
}

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return saveData(createSeedData());
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.accounts) || !Array.isArray(parsed.transactions)) throw new Error('Invalid saved data');
    return parsed;
  } catch (error) {
    console.warn('BankEase data could not be loaded. Starting with demo data.', error);
    return saveData(createSeedData());
  }
}
export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}
export function resetData() {
  localStorage.removeItem(STORAGE_KEY);
  return saveData(createSeedData());
}
