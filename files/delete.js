// delete.js — 削除ページ
import { dbGetAll, dbDelete, recCardHTML, showToast, openDB } from './shared.js';
import { insertNav } from './nav.js';

insertNav('delete');

let records = [];

async function loadList() {
  records = await dbGetAll();
  const el = document.getElementById('delete-list');

  if (!records.length) {
    el.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">🗑️</span>
        <p>削除できる記録がありません</p>
        <p class="sub">全ての記録が削除済みです</p>
      </div>`;
    return;
  }

  el.innerHTML = records.map(r => recCardHTML(r, 'delete')).join('');

  el.querySelectorAll('.del-action').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = parseInt(btn.dataset.id);
      const rec = records.find(r => r.id === id);
      const label = rec?.machine || rec?.date || 'この記録';
      if (!confirm(`「${label}」を削除しますか？`)) return;

      // アニメーション付き削除
      const card = btn.closest('.rec-card');
      if (card) {
        card.classList.add('removing');
        await new Promise(r => setTimeout(r, 280));
      }
      await dbDelete(id);
      showToast('削除しました', 'ng');
      await loadList();
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadList();

  // 全削除
  document.getElementById('btn-del-all').addEventListener('click', async () => {
    if (!records.length) { showToast('記録がありません'); return; }
    if (!confirm(`全${records.length}件の記録を削除しますか？\nこの操作は元に戻せません。`)) return;

    // 全件削除
    for (const rec of records) {
      await dbDelete(rec.id);
    }
    showToast(`${records.length}件を全削除しました`, 'ng');
    await loadList();
  });
});
