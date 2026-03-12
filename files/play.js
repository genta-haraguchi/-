// play.js — プレイ画面
import { dbAdd, fmt, fmtS, setValColor, showToast, today } from './shared.js';
import { insertNav } from './nav.js';

insertNav('play');

// ─── Session State ──────────────────────────────────
const sess = { invest: 0, recover: 0, history: [] };
let selectedRate = null;

// ─── Play UI ────────────────────────────────────────
function refreshUI() {
  const bal = sess.recover - sess.invest;
  const iEl = document.getElementById('play-invest');
  const rEl = document.getElementById('play-recover');
  const bEl = document.getElementById('play-balance');
  iEl.textContent = fmt(sess.invest);
  rEl.textContent = fmt(sess.recover);
  bEl.textContent = bal === 0 ? '¥0' : fmtS(bal);
  setValColor(bEl, bal);
  [iEl, rEl, bEl].forEach(el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
}

function addAmount(type, amount) {
  sess[type] += amount;
  sess.history.push({ type, amount });
  refreshUI();
}

function undoLast(type) {
  const h   = sess.history;
  const idx = [...h].reverse().findIndex(x => x.type === type);
  if (idx < 0) { showToast('戻す操作がありません'); return; }
  const ri = h.length - 1 - idx;
  sess[type] -= h[ri].amount;
  h.splice(ri, 1);
  refreshUI();
  showToast('1つ戻しました');
}

function resetSession() {
  sess.invest = 0; sess.recover = 0; sess.history = [];
  refreshUI();
}

// ─── End Modal ──────────────────────────────────────
function openModal() {
  if (!sess.invest && !sess.recover) { showToast('金額を入力してください'); return; }
  const bal = sess.recover - sess.invest;
  document.getElementById('ms-invest').textContent  = fmt(sess.invest);
  document.getElementById('ms-recover').textContent = fmt(sess.recover);
  const bEl = document.getElementById('ms-balance');
  bEl.textContent = bal === 0 ? '¥0' : fmtS(bal);
  setValColor(bEl, bal);
  selectedRate = null;
  document.querySelectorAll('.mr-btn').forEach(b => b.classList.remove('selected'));
  document.getElementById('ms-shop').value    = '';
  document.getElementById('ms-machine').value = '';
  document.getElementById('btn-modal-save').disabled = true;
  document.getElementById('modal-end').classList.add('active');
}

function closeModal() {
  document.getElementById('modal-end').classList.remove('active');
}

// ─── Init ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  refreshUI();

  // Quick buttons
  document.querySelectorAll('.qbtn').forEach(btn => {
    btn.addEventListener('click', () => addAmount(btn.dataset.type, parseInt(btn.dataset.amount)));
  });

  // Undo buttons
  document.querySelectorAll('.undo-btn').forEach(btn => {
    btn.addEventListener('click', () => undoLast(btn.dataset.type));
  });

  // Mode toggle
  document.querySelectorAll('.mode-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const isManual = btn.dataset.mode === 'manual';
      document.getElementById('panel-quick').style.display = isManual ? 'none' : 'flex';
      document.getElementById('panel-manual').style.display = isManual ? 'block' : 'none';
    });
  });

  // Manual add buttons
  document.querySelectorAll('.mf-add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById(btn.dataset.input);
      const val = parseInt(inp.value) || 0;
      if (val <= 0) { showToast('金額を入力してください'); return; }
      addAmount(btn.dataset.type, val);
      inp.value = '';
      showToast(`${btn.dataset.type === 'invest' ? '📉 投資' : '📈 回収'} +¥${val.toLocaleString()} 追加`, 'ok');
    });
  });

  // End / Reset
  document.getElementById('btn-end').addEventListener('click', openModal);
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (confirm('現在の数値をリセットしますか？')) { resetSession(); showToast('リセットしました'); }
  });

  // Modal rate buttons
  document.querySelectorAll('.mr-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mr-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedRate = btn.dataset.rate;
      document.getElementById('btn-modal-save').disabled = false;
    });
  });

  // Modal save
  document.getElementById('btn-modal-save').addEventListener('click', async () => {
    if (!selectedRate) { showToast('レートを選択してください'); return; }
    const rec = {
      date: today(), shop: document.getElementById('ms-shop').value.trim(),
      machine: document.getElementById('ms-machine').value.trim(),
      invest: sess.invest, recover: sess.recover,
      balance: sess.recover - sess.invest,
      rate: selectedRate, memo: ''
    };
    await dbAdd(rec);
    closeModal();
    resetSession();
    showToast('保存しました 🎉', 'ok');
  });

  document.getElementById('btn-modal-cancel').addEventListener('click', closeModal);
  document.getElementById('modal-end').addEventListener('click', e => {
    if (e.target.id === 'modal-end') closeModal();
  });

  // Logout button (placeholder — ゲストモードではリロード)
  document.getElementById('btn-logout').addEventListener('click', () => {
    if (confirm('ログアウトしますか？')) location.reload();
  });

  // SW
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.warn);
});
