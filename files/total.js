// total.js — 累計ページ
import { dbGetAll, fmt, fmtS, setValColor, showToast, RATE_LABEL, RATE_CLS } from './shared.js';
import { insertNav } from './nav.js';

insertNav('total');

let allRecords = [];
let filterRate = 'all';

async function load() {
  allRecords = await dbGetAll();
  renderStats();
  renderRateBreakdown();
  renderHistList();
}

function renderStats() {
  const all = allRecords;
  if (!all.length) {
    document.getElementById('t-balance').textContent = '¥0';
    document.getElementById('t-balance').className = 'hero-val muted';
    document.getElementById('t-sub').textContent = 'まだ記録がありません';
    document.getElementById('t-count').textContent   = '0回';
    document.getElementById('t-winrate').textContent = '0%';
    document.getElementById('t-invest').textContent  = '¥0';
    document.getElementById('t-recover').textContent = '¥0';
    document.getElementById('t-avg').textContent     = '¥0';
    document.getElementById('t-best').textContent    = '¥0';
    document.getElementById('t-worst').textContent   = '¥0';
    document.getElementById('t-last').textContent    = '—';
    return;
  }

  const total   = all.reduce((s, r) => s + r.balance, 0);
  const invest  = all.reduce((s, r) => s + r.invest,  0);
  const recover = all.reduce((s, r) => s + r.recover, 0);
  const wins    = all.filter(r => r.balance > 0).length;
  const wr      = Math.round(wins / all.length * 100);
  const avg     = Math.round(total / all.length);
  const best    = Math.max(...all.map(r => r.balance));
  const worst   = Math.min(...all.map(r => r.balance));
  const lastDate= all.reduce((a, b) => a.date > b.date ? a : b).date;

  // Hero
  const hEl = document.getElementById('t-balance');
  hEl.textContent = total === 0 ? '¥0' : fmtS(total);
  setValColor(hEl, total);
  document.getElementById('t-sub').textContent = `全${all.length}回 の合計`;

  // Tiles
  document.getElementById('t-count').textContent   = all.length + '回';
  document.getElementById('t-winrate').textContent = wr + '%';
  document.getElementById('t-invest').textContent  = fmt(invest);
  document.getElementById('t-recover').textContent = fmt(recover);
  document.getElementById('t-avg').textContent     = avg === 0 ? '¥0' : fmtS(avg);
  document.getElementById('t-best').textContent    = fmtS(best);
  document.getElementById('t-worst').textContent   = fmtS(worst);
  document.getElementById('t-last').textContent    = lastDate ? lastDate.replace(/-/g, '/') : '—';
}

function renderRateBreakdown() {
  const map = {};
  allRecords.forEach(r => {
    if (!map[r.rate]) map[r.rate] = { cnt: 0, sum: 0 };
    map[r.rate].cnt++;
    map[r.rate].sum += r.balance;
  });

  const rates = ['1p', '4p', '5s', '20s'];
  const html  = rates
    .filter(rate => map[rate])
    .map(rate => {
      const { cnt, sum } = map[rate];
      const cls  = sum > 0 ? 'plus' : sum < 0 ? 'minus' : 'muted';
      const sign = sum >= 0 ? '+' : '−';
      return `
      <div class="rb-row">
        <span class="rbadge ${RATE_CLS[rate]} rb-name">${RATE_LABEL[rate]}</span>
        <span class="rb-count">${cnt}回</span>
        <span class="rb-val ${cls}">${sign}¥${Math.abs(sum).toLocaleString()}</span>
      </div>`;
    }).join('');

  document.getElementById('rb-list').innerHTML =
    html || '<p style="padding:8px 0;color:var(--txt-dim);font-size:13px">記録なし</p>';
}

function renderHistList() {
  const filtered = filterRate === 'all'
    ? allRecords
    : allRecords.filter(r => r.rate === filterRate);

  const el = document.getElementById('hist-list');
  if (!filtered.length) {
    el.innerHTML = `
      <div class="empty-state" style="padding:30px 20px">
        <span class="empty-icon">📋</span>
        <p>該当する記録がありません</p>
      </div>`;
    return;
  }

  el.innerHTML = filtered.map(rec => {
    const sign   = rec.balance >= 0 ? '+' : '−';
    const balCls = rec.balance > 0 ? 'plus' : rec.balance < 0 ? 'minus' : 'muted';
    const rCls   = RATE_CLS[rec.rate] || '';
    const date   = (rec.date || '').replace(/-/g, '/');
    return `
    <div class="mini-card">
      <div class="mini-left">
        <div class="mini-date">${date}</div>
        <div class="mini-machine">${rec.machine || '—'}</div>
        ${rec.shop ? `<div class="mini-shop">📍${rec.shop}</div>` : ''}
      </div>
      <div class="mini-center">
        <span class="rbadge ${rCls}">${RATE_LABEL[rec.rate] || rec.rate}</span>
      </div>
      <div class="mini-right">
        <div class="mini-balance ${balCls}">${sign}¥${Math.abs(rec.balance).toLocaleString()}</div>
        <div class="mini-detail">投資¥${rec.invest.toLocaleString()} 回収¥${rec.recover.toLocaleString()}</div>
      </div>
    </div>`;
  }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  load();

  // Filter
  document.querySelectorAll('#filter-row .fc').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#filter-row .fc').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterRate = btn.dataset.filter;
      renderHistList();
    });
  });
});
