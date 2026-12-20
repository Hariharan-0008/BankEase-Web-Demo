export function findAccount(data, accountNumber) {
  const normalized = String(accountNumber || '').trim().toUpperCase();
  return data.accounts.find(account => account.number.toUpperCase() === normalized) || null;
}
export function createAccount(data, { name, type, initialDeposit }) {
  const cleanName = String(name || '').trim().replace(/\s+/g, ' ');
  if (!/^[\p{L}][\p{L}\s.'-]{1,58}$/u.test(cleanName)) throw new Error('Enter a valid customer name (2–59 characters).');
  if (!['Savings', 'Current'].includes(type)) throw new Error('Choose a valid account type.');
  const amount = Number(initialDeposit);
  if (!Number.isFinite(amount) || amount < 0) throw new Error('Initial deposit cannot be negative.');
  const minimum = type === 'Savings' ? 500 : 1000;
  if (amount < minimum) throw new Error(`${type} accounts require a minimum initial deposit of ₹${minimum.toLocaleString('en-IN')}.`);
  const serial = Number(data.nextAccount || 1001);
  const number = `BE${String(serial).padStart(4, '0')}2001`;
  if (data.accounts.some(account => account.number === number)) throw new Error('Could not generate a unique account number. Please try again.');
  const account = { id: `acc-${serial}`, number, name: cleanName, type, balance: roundMoney(amount), status: 'Active', createdAt: new Date().toISOString() };
  data.accounts.push(account);
  data.nextAccount = serial + 1;
  return account;
}
export function roundMoney(value) { return Math.round((Number(value) + Number.EPSILON) * 100) / 100; }
