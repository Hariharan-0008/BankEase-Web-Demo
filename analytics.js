export function summarize(data) {
  const accounts = data.accounts;
  const txs = data.transactions;
  const totalDeposits = txs.filter(t => t.type === 'Deposit' || t.type === 'Transfer received').reduce((s, t) => s + t.amount, 0);
  const totalWithdrawals = txs.filter(t => t.type === 'Withdrawal' || t.type === 'Transfer sent').reduce((s, t) => s + t.amount, 0);
  const totalTransferred = txs.filter(t => t.type === 'Transfer sent').reduce((s, t) => s + t.amount, 0);
  return { balance: accounts.reduce((s, a) => s + a.balance, 0), accountCount: accounts.length, savings: accounts.filter(a => a.type === 'Savings').length, current: accounts.filter(a => a.type === 'Current').length, totalDeposits, totalWithdrawals, totalTransferred };
}
export function monthlyActivity(data, months = 6) {
  const now = new Date(); const result = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString('en-IN', { month: 'short' }), deposits: 0, withdrawals: 0 });
  }
  const byKey = new Map(result.map(item => [item.key, item]));
  data.transactions.forEach(tx => {
    const date = new Date(tx.date); const item = byKey.get(`${date.getFullYear()}-${date.getMonth()}`);
    if (!item) return;
    if (tx.type === 'Deposit' || tx.type === 'Transfer received') item.deposits += tx.amount;
    if (tx.type === 'Withdrawal' || tx.type === 'Transfer sent') item.withdrawals += tx.amount;
  });
  return result;
}
export function drawBarChart(canvas, rows) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect(); const width = Math.max(260, rect.width); const height = Math.max(160, rect.height);
  const dpr = window.devicePixelRatio || 1; canvas.width = width * dpr; canvas.height = height * dpr;
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr); ctx.clearRect(0, 0, width, height);
  const pad = { top: 12, right: 12, bottom: 28, left: 48 }; const chartW = width - pad.left - pad.right; const chartH = height - pad.top - pad.bottom;
  const max = Math.max(1000, ...rows.flatMap(r => [r.deposits, r.withdrawals])); const step = max / 4;
  ctx.font = '9px DM Sans, sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = '#85877d';
  for (let i = 0; i <= 4; i++) { const y = pad.top + chartH - (i / 4) * chartH; ctx.strokeStyle = '#e8e2d6'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(width - pad.right, y); ctx.stroke(); ctx.fillText(formatAxis(step * i), pad.left - 8, y + 3); }
  const groupW = chartW / Math.max(rows.length, 1); const barW = Math.min(15, groupW * .25);
  rows.forEach((r, i) => { const center = pad.left + groupW * (i + .5); [[r.deposits, -barW - 2, '#205d43'], [r.withdrawals, 2, '#bd9b60']].forEach(([value, offset, color]) => { const bh = value / max * chartH; ctx.fillStyle = color; roundedRect(ctx, center + offset, pad.top + chartH - bh, barW, bh, 3); }); ctx.textAlign = 'center'; ctx.fillStyle = '#999587'; ctx.fillText(r.label, center, height - 8); });
}
function roundedRect(ctx, x, y, w, h, r) { if (h <= 0) return; ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); ctx.fill(); }
function formatAxis(value) { return value >= 100000 ? `₹${(value / 100000).toFixed(1)}L` : value >= 1000 ? `₹${(value / 1000).toFixed(0)}k` : `₹${Math.round(value)}`; }
export function drawDonut(canvas, savings, current) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect(); const width = Math.max(180, rect.width); const height = Math.max(160, rect.height); const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr; canvas.height = height * dpr; const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  const total = savings + current; const cx = width / 2; const cy = height / 2; const radius = Math.min(width, height) * .34; const line = Math.max(13, radius * .23);
  ctx.clearRect(0, 0, width, height); ctx.lineWidth = line; ctx.lineCap = 'butt'; ctx.strokeStyle = '#e8e2d6'; ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.stroke();
  if (total) { let start = -Math.PI / 2; [[savings, '#205d43'], [current, '#bd9b60']].forEach(([value, color]) => { const angle = value / total * Math.PI * 2; ctx.strokeStyle = color; ctx.beginPath(); ctx.arc(cx, cy, radius, start, start + angle); ctx.stroke(); start += angle; }); }
  ctx.textAlign = 'center'; ctx.fillStyle = '#303a32'; ctx.font = '600 22px Playfair Display, serif'; ctx.fillText(String(total), cx, cy + 3); ctx.fillStyle = '#999587'; ctx.font = '9px DM Sans, sans-serif'; ctx.fillText('ACCOUNTS', cx, cy + 19);
}
