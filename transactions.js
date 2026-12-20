import { findAccount, roundMoney } from './accounts.js';

function validAmount(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter an amount greater than ₹0.');
  if (amount > 1000000000) throw new Error('Amount is above the demo limit.');
  return roundMoney(amount);
}
function nextId(data) { const id = `TXN-${data.nextTransaction || 9000}`; data.nextTransaction = Number(data.nextTransaction || 9000) + 1; return id; }
function record(data, type, amount, account, relatedAccountId = null, note = '') {
  data.transactions.push({ id: nextId(data), date: new Date().toISOString(), type, amount, accountId: account.id, relatedAccountId, note, status: 'Completed' });
}
export function deposit(data, accountNumber, rawAmount) {
  const account = findAccount(data, accountNumber);
  if (!account) throw new Error('Account not found. Check the account number.');
  const amount = validAmount(rawAmount);
  account.balance = roundMoney(account.balance + amount);
  record(data, 'Deposit', amount, account, null, 'Cash deposit');
  return { account, amount };
}
export function withdraw(data, accountNumber, rawAmount) {
  const account = findAccount(data, accountNumber);
  if (!account) throw new Error('Account not found. Check the account number.');
  const amount = validAmount(rawAmount);
  if (amount > account.balance) throw new Error('Insufficient balance. Withdrawal was not processed.');
  account.balance = roundMoney(account.balance - amount);
  record(data, 'Withdrawal', amount, account, null, 'Cash withdrawal');
  return { account, amount };
}
export function transfer(data, senderNumber, receiverNumber, rawAmount) {
  const sender = findAccount(data, senderNumber);
  const receiver = findAccount(data, receiverNumber);
  if (!sender || !receiver) throw new Error('Both sender and receiver accounts must exist.');
  if (sender.id === receiver.id) throw new Error('Sender and receiver must be different accounts.');
  const amount = validAmount(rawAmount);
  if (amount > sender.balance) throw new Error('Insufficient sender balance. Transfer was not processed.');
  // Validate everything before changing either account: the transfer is atomic.
  const senderBalance = roundMoney(sender.balance - amount);
  const receiverBalance = roundMoney(receiver.balance + amount);
  sender.balance = senderBalance;
  receiver.balance = receiverBalance;
  record(data, 'Transfer sent', amount, sender, receiver.id, `To ${receiver.number}`);
  record(data, 'Transfer received', amount, receiver, sender.id, `From ${sender.number}`);
  return { sender, receiver, amount };
}
export function accountTransactions(data, accountId) {
  return data.transactions.filter(tx => tx.accountId === accountId).sort((a, b) => new Date(b.date) - new Date(a.date));
}
