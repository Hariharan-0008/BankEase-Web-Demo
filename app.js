import { loadData, saveData, resetData } from './data.js';
import { createAccount, findAccount } from './accounts.js';
import { deposit, withdraw, transfer, accountTransactions } from './transactions.js';
import { summarize, monthlyActivity, drawBarChart, drawDonut } from './analytics.js';

let data = loadData();
let activeAccountId = null;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value);
const dateTime = value => new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
const dateOnly = value => new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function persist() { saveData(data); renderAll(); }
function toast(title, message = '', type = 'success') {
  const node = document.createElement('div'); node.className = `toast ${type === 'error' ? 'error' : ''}`;
  node.innerHTML = `<strong>${escapeHTML(title)}</strong>${message ? `<small>${escapeHTML(message)}</small>` : ''}`;
  $('#toastRegion').append(node); window.setTimeout(() => node.remove(), 3600);
}
function confirmAction(title, message, confirmText = 'Confirm') {
  return new Promise(resolve => {
    const modal = $('#modalBackdrop'); $('#modalTitle').textContent = title; $('#modalMessage').textContent = message; $('#modalConfirm').textContent = confirmText; modal.hidden = false;
    const finish = value => { modal.hidden = true; $('#modalConfirm').removeEventListener('click', yes); $('#modalCancel').removeEventListener('click', no); modal.removeEventListener('click', outside); document.removeEventListener('keydown', escape); resolve(value); };
    const yes = () => finish(true); const no = () => finish(false); const outside = event => { if (event.target === modal) no(); }; const escape = event => { if (event.key === 'Escape') no(); };
    $('#modalConfirm').addEventListener('click', yes); $('#modalCancel').addEventListener('click', no); modal.addEventListener('click', outside); document.addEventListener('keydown', escape);
  });
}
function go(view) {
  const target = view === 'account-detail' ? 'account-detail' : view;
  $$('.view').forEach(section => section.classList.toggle('active-view', section.id === `view-${target}`));
  $$('.nav-link[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  const labels = { dashboard: ['OVERVIEW', 'Dashboard'], accounts: ['ACCOUNTS', 'All accounts'], create: ['ACCOUNT MANAGEMENT', 'Create account'], deposit: ['TRANSACTIONS', 'Deposit money'], withdraw: ['TRANSACTIONS', 'Withdraw money'], transfer: ['TRANSACTIONS', 'Transfer money'], history: ['TRANSACTIONS', 'Transaction history'], analytics: ['INSIGHTS', 'Analytics'], 'account-detail': ['ACCOUNT MANAGEMENT', 'Account details'] };
  $('#pageEyebrow').textContent = labels[view]?.[0] || 'BANKEASE'; $('#pageTitle').textContent = labels[view]?.[1] || 'BankEase'; $('#sidebar').classList.remove('open');
  if (view === 'analytics') renderAnalytics();
  if (view === 'accounts') renderAccounts();
  if (view === 'history') renderTransactions();
}
function renderAll() { renderDashboard(); renderAccounts(); renderTransactions(); renderAnalytics(); if (activeAccountId) renderAccountDetail(activeAccountId); }
function statCard(label, value, note, icon) { return `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></article>`; }
function renderDashboard() {
  const s = summarize(data);
  $('#dashboardStats').innerHTML = [statCard('Total balance', money(s.balance), 'Across all active demo accounts', '₹'), statCard('Total accounts', s.accountCount, 'Customer accounts in workspace', '◫'), statCard('Savings accounts', s.savings, 'Personal savings accounts', '⌂'), statCard('Current accounts', s.current, 'Everyday banking accounts', '▤')].join('');
  const recent = [...data.transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  $('#recentTransactions').innerHTML = recent.length ? recent.map(tx => transactionRow(tx)).join('') : '<div class="empty-state">No transactions yet.</div>';
  const total = Math.max(1, data.accounts.length); const savingsPct = s.savings / total * 100;
  $('#accountOverview').innerHTML = `<div class="account-type-row"><span class="type-label"><i class="type-dot"></i>Savings accounts</span><strong class="type-count">${s.savings}</strong></div><div class="type-progress"><span style="width:${savingsPct}%"></span></div><div class="account-type-row"><span class="type-label"><i class="type-dot current"></i>Current accounts</span><strong class="type-count">${s.current}</strong></div><div class="type-progress"><span style="width:${100 - savingsPct}% ;background:#a99acb"></span></div><div class="account-type-row"><span class="type-label">Total accounts</span><strong class="type-count">${s.accountCount}</strong></div>`;
  drawBarChart($('#dashboardChart'), monthlyActivity(data, 6));
}
function transactionRow(tx) {
  const account = data.accounts.find(a => a.id === tx.accountId); const positive = tx.type === 'Deposit' || tx.type === 'Transfer received'; const transferType = tx.type.startsWith('Transfer');
  return `<div class="transaction-row"><span class="tx-icon ${positive ? '' : transferType ? 'transfer' : 'withdraw'}">${positive ? '↙' : transferType ? '⇄' : '↗'}</span><div class="tx-main"><strong>${escapeHTML(tx.type)}</strong><small>${escapeHTML(account?.name || 'Unknown account')} · ${dateOnly(tx.date)}</small></div><div class="tx-amount ${positive ? 'positive-text' : 'negative-text'}">${positive ? '+' : '−'}${money(tx.amount)}</div></div>`;
}
function renderAccounts() {
  const query = ($('#accountSearch')?.value || '').trim().toLowerCase(); const filter = $('#accountFilter')?.value || 'all';
  const list = data.accounts.filter(a => (filter === 'all' || a.type === filter) && `${a.name} ${a.number}`.toLowerCase().includes(query));
  $('#accountsTable').innerHTML = list.length ? `<table><thead><tr><th>Account</th><th>Account number</th><th>Type</th><th>Balance</th><th>Status</th><th></th></tr></thead><tbody>${list.map(a => `<tr><td><div class="customer-cell"><span class="mini-avatar">${escapeHTML(a.name.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase())}</span><div><strong>${escapeHTML(a.name)}</strong><small>Created ${dateOnly(a.createdAt)}</small></div></div></td><td class="account-number">${escapeHTML(a.number)}</td><td><span class="type-pill ${a.type === 'Current' ? 'current' : ''}">${a.type}</span></td><td><strong>${money(a.balance)}</strong></td><td><span class="status-pill">● ${a.status}</span></td><td><button class="table-action" data-account="${a.id}">View details →</button></td></tr>`).join('')}</tbody></table>` : '<div class="empty-state">No matching accounts found.</div>';
  $$('[data-account]').forEach(button => button.addEventListener('click', () => { activeAccountId = button.dataset.account; renderAccountDetail(activeAccountId); go('account-detail'); }));
}
function renderTransactions() {
  if (!$('#transactionsTable')) return;
  const query = ($('#transactionSearch')?.value || '').trim().toLowerCase(); const filter = $('#transactionFilter')?.value || 'all';
  const list = [...data.transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).filter(tx => { const account = data.accounts.find(a => a.id === tx.accountId); return (filter === 'all' || tx.type === filter) && `${tx.id} ${tx.type} ${account?.number || ''} ${account?.name || ''}`.toLowerCase().includes(query); });
  $('#transactionCount').textContent = `${data.transactions.length} RECORDS`;
  $('#transactionsTable').innerHTML = list.length ? `<table><thead><tr><th>Transaction ID</th><th>Date & time</th><th>Account number</th><th>Type</th><th>Amount</th><th>Status</th></tr></thead><tbody>${list.map(tx => { const account = data.accounts.find(a => a.id === tx.accountId); const positive = tx.type === 'Deposit' || tx.type === 'Transfer received'; return `<tr><td class="account-number">${tx.id}</td><td>${dateTime(tx.date)}</td><td>${account?.number || '—'}</td><td><span class="type-pill ${positive ? '' : tx.type === 'Withdrawal' ? 'current' : ''}">${tx.type}</span></td><td class="${positive ? 'positive-text' : 'negative-text'}"><strong>${positive ? '+' : '−'}${money(tx.amount)}</strong></td><td><span class="status-pill">● ${tx.status}</span></td></tr>`; }).join('')}</tbody></table>` : '<div class="empty-state">No matching transactions found.</div>';
}
function renderAccountDetail(id) {
  const account = data.accounts.find(a => a.id === id); if (!account) { toast('Account unavailable', 'This account could not be found.', 'error'); go('accounts'); return; }
  const txs = accountTransactions(data, id);
  $('#detailTitle').textContent = account.name;
  $('#accountDetailContent').innerHTML = `<div class="detail-grid"><section class="detail-card"><span class="detail-label">CURRENT AVAILABLE BALANCE</span><div class="detail-balance">${money(account.balance)}</div><span class="status-pill">● ${account.status}</span><div class="info-rule"></div><div class="detail-item"><span>Account holder</span><strong>${escapeHTML(account.name)}</strong></div><div class="detail-item"><span>Account number</span><strong>${account.number}</strong></div><div class="detail-item"><span>Account type</span><strong>${account.type}</strong></div><div class="detail-item"><span>Created on</span><strong>${dateOnly(account.createdAt)}</strong></div><div class="detail-item"><span>Account ID</span><strong>${account.id}</strong></div></section><section class="detail-card"><div class="panel-heading"><div><h3>Account activity</h3><p>${txs.length} recorded transactions</p></div></div>${txs.length ? txs.map(tx => transactionRow(tx)).join('') : '<div class="empty-state">No transactions for this account.</div>'}</section></div>`;
}
function renderAnalytics() {
  if (!$('#analyticsStats')) return;
  const s = summarize(data); $('#analyticsStats').innerHTML = [statCard('Total deposits', money(s.totalDeposits), 'Includes incoming transfers', '↙'), statCard('Total withdrawals', money(s.totalWithdrawals), 'Includes outgoing transfers', '↗'), statCard('Transferred amount', money(s.totalTransferred), 'Outgoing transfer volume', '⇄'), statCard('Recorded transactions', data.transactions.length, 'Completed demo operations', '≡')].join('');
  drawBarChart($('#analyticsChart'), monthlyActivity(data, 6)); drawDonut($('#distributionChart'), s.savings, s.current);
  $('#distributionLegend').innerHTML = `<span><i style="background:#69b9c9"></i>Savings · ${s.savings}</span><span><i style="background:#a99acb"></i>Current · ${s.current}</span>`;
}
function handleForm(form, action) {
  form.addEventListener('submit', event => { event.preventDefault(); try { action(); form.reset(); persist(); } catch (error) { toast('Unable to complete action', error.message, 'error'); } });
}
handleForm($('#createForm'), () => {
  const account = createAccount(data, { name: $('#holderName').value, type: $('#accountType').value, initialDeposit: $('#initialDeposit').value });
  data.transactions.push({ id: `TXN-${data.nextTransaction++}`, date: new Date().toISOString(), type: 'Deposit', amount: account.balance, accountId: account.id, relatedAccountId: null, note: 'Initial deposit', status: 'Completed' });
  toast('Account created', `${account.name} · ${account.number}`); go('accounts');
});
handleForm($('#depositForm'), () => { const result = deposit(data, $('#depositAccount').value, $('#depositAmount').value); toast('Deposit successful', `${money(result.amount)} added to ${result.account.number}.`); });
handleForm($('#withdrawForm'), () => { const result = withdraw(data, $('#withdrawAccount').value, $('#withdrawAmount').value); toast('Withdrawal successful', `${money(result.amount)} withdrawn from ${result.account.number}.`); });
handleForm($('#transferForm'), () => { const result = transfer(data, $('#senderAccount').value, $('#receiverAccount').value, $('#transferAmount').value); toast('Transfer completed', `${money(result.amount)} sent to ${result.receiver.number}.`); });

$$('.nav-link[data-view]').forEach(button => button.addEventListener('click', () => go(button.dataset.view)));
$$('[data-go]').forEach(button => button.addEventListener('click', () => go(button.dataset.go)));
$('#accountSearch').addEventListener('input', renderAccounts); $('#accountFilter').addEventListener('change', renderAccounts);
$('#transactionSearch').addEventListener('input', renderTransactions); $('#transactionFilter').addEventListener('change', renderTransactions);
$('#mobileMenu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$('#resetData').addEventListener('click', async () => { const accepted = await confirmAction('Reset demo workspace?', 'This replaces the current browser demo accounts and transaction history with the original sample data. This cannot be undone.', 'Reset data'); if (!accepted) return; data = resetData(); activeAccountId = null; renderAll(); go('dashboard'); toast('Demo data restored', 'Sample accounts and transactions are ready.'); });
function updateAccountHint(inputId, hintId) { const input = $(inputId); const hint = $(hintId); input.addEventListener('input', () => { const account = findAccount(data, input.value); hint.textContent = account ? `${account.name} · Available balance ${money(account.balance)}` : input.value.trim() ? 'No matching account found.' : ''; }); }
updateAccountHint('#depositAccount', '#depositHint'); updateAccountHint('#withdrawAccount', '#withdrawHint');
window.addEventListener('resize', () => { if ($('#view-dashboard').classList.contains('active-view')) drawBarChart($('#dashboardChart'), monthlyActivity(data, 6)); if ($('#view-analytics').classList.contains('active-view')) renderAnalytics(); });
$('#todayLabel').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); $('#yearNow').textContent = new Date().getFullYear();
renderAll();
