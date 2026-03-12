// edit.js — 編集ページ
import { dbGetAll, dbUpdate, fmtS, setValColor, showToast, recCardHTML, RATE_LABEL } from './shared.js';
import { insertNav } from './nav.js';

insertNav('edit');

let records = [];
let editingRec = null;
let editRate   = null;

async function loadList() {
  records = await dbGetAll();
  const el = document.getElementById('edit-list');

  if (!records.length) {
    el.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">📋</span>
        <p>編集できる記録がありません</p>
        <p class="sub">プレイまたは入力から記録を追加してください</p>
      </div>`;
    return;
  }

  el.innerHTML = records.map(r => recCardHTML(r, 'edit')).join('');

  el.querySelectorAll('.edit-action').forEach(btn => {
    btn.addEventListener('click', () => openEditModal(parseInt(btn.dataset.id)));
  });
}

function openEditModal(id) {
  const rec = records.find(r => r.id === id);
  if (!rec) return;
  editingRec = rec;
  editRate   = rec.rate;

  document.getElementById('edit-date').value    = rec.date    || '';
  document.getElementById('edit-shop').value    = rec.shop    || '';
  document.getElementById('edit-machine').value = rec.machine || '';
  document.getElementById('edit-invest').value  = rec.invest  || 0;
  document.getElementById('edit-recover').value = rec.recover || 0;
  document.getElementById('edit-memo').value    = rec.memo    || '';

  document.querySelectorAll('#edit-rate-chips .rc').forEach(c => {
    c.classList.toggle('selected', c.dataset.rate === rec.rate);
  });
  updatePreview();
  document.getElementById('modal-edit').classList.add('active');
}

function closeModal() {
  document.getElementById('modal-edit').classList.remove('active');
  editingRec = null;
}

function updatePreview() {
  const inv = parseInt(document.getElementById('edit-invest').value)  || 0;
  const rec = parseInt(document.getElementById('edit-recover').value) || 0;
  const pre = document.getElementById('edit-preview');
  const val = document.getElementById('edit-preview-val');
  if (!inv && !rec) { pre.style.display = 'none'; return; }
  const bal = rec - inv;
  val.textContent = bal === 0 ? '¥0' : fmtS(bal);
  setValColor(val, bal);
  pre.style.display = 'flex';
}

document.addEventListener('DOMContentLoaded', () => {
  loadList();

  // Rate chips
  document.querySelectorAll('#edit-rate-chips .rc').forEach(c => {
    c.addEventListener('click', () => {
      document.querySelectorAll('#edit-rate-chips .rc').forEach(x => x.classList.remove('selected'));
      c.classList.add('selected');
      editRate = c.dataset.rate;
    });
  });

  // Preview on input
  document.getElementById('edit-invest').addEventListener('input', updatePreview);
  document.getElementById('edit-recover').addEventListener('input', updatePreview);

  // Save
  document.getElementById('btn-edit-save').addEventListener('click', async () => {
    if (!editingRec) return;
    if (!editRate) { showToast('レートを選択してください', 'ng'); return; }

    const invest  = parseInt(document.getElementById('edit-invest').value)  || 0;
    const recover = parseInt(document.getElementById('edit-recover').value) || 0;

    await dbUpdate(editingRec.id, {
      ...editingRec,
      date:    document.getElementById('edit-date').value,
      shop:    document.getElementById('edit-shop').value.trim(),
      machine: document.getElementById('edit-machine').value.trim(),
      invest, recover, balance: recover - invest,
      rate:    editRate,
      memo:    document.getElementById('edit-memo').value.trim(),
    });

    showToast('更新しました ✅', 'ok');
    closeModal();
    await loadList();
  });

  document.getElementById('btn-edit-cancel').addEventListener('click', closeModal);
  document.getElementById('modal-edit').addEventListener('click', e => {
    if (e.target.id === 'modal-edit') closeModal();
  });
});
