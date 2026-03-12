// input.js — 新規入力ページ
import { dbAdd, fmt, fmtS, setValColor, showToast, today } from './shared.js';
import { insertNav } from './nav.js';

insertNav('input');

let selectedRate = null;

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('inp-date').value = today();

  // Rate chips
  document.querySelectorAll('#inp-rate-chips .rc').forEach(c => {
    c.addEventListener('click', () => {
      document.querySelectorAll('#inp-rate-chips .rc').forEach(x => x.classList.remove('selected'));
      c.classList.add('selected');
      selectedRate = c.dataset.rate;
      updatePreview();
    });
  });

  // Preview
  function updatePreview() {
    const inv = parseInt(document.getElementById('inp-invest').value)  || 0;
    const rec = parseInt(document.getElementById('inp-recover').value) || 0;
    const pre = document.getElementById('inp-preview');
    const val = document.getElementById('inp-preview-val');
    if (!inv && !rec) { pre.style.display = 'none'; return; }
    const bal = rec - inv;
    val.textContent = bal === 0 ? '¥0' : fmtS(bal);
    setValColor(val, bal);
    pre.style.display = 'flex';
  }
  document.getElementById('inp-invest').addEventListener('input', updatePreview);
  document.getElementById('inp-recover').addEventListener('input', updatePreview);

  // Save
  document.getElementById('btn-inp-save').addEventListener('click', async () => {
    const date    = document.getElementById('inp-date').value;
    const shop    = document.getElementById('inp-shop').value.trim();
    const machine = document.getElementById('inp-machine').value.trim();
    const invest  = parseInt(document.getElementById('inp-invest').value)  || 0;
    const recover = parseInt(document.getElementById('inp-recover').value) || 0;
    const memo    = document.getElementById('inp-memo').value.trim();

    if (!date)                { showToast('日付を入力してください', 'ng'); return; }
    if (!selectedRate)        { showToast('レートを選択してください', 'ng'); return; }
    if (!invest && !recover)  { showToast('投資か回収を入力してください', 'ng'); return; }

    await dbAdd({ date, shop, machine, invest, recover, balance: recover - invest, rate: selectedRate, memo });
    showToast('保存しました 🎉', 'ok');

    // Reset form
    document.getElementById('inp-date').value    = today();
    document.getElementById('inp-shop').value    = '';
    document.getElementById('inp-machine').value = '';
    document.getElementById('inp-invest').value  = '';
    document.getElementById('inp-recover').value = '';
    document.getElementById('inp-memo').value    = '';
    document.querySelectorAll('#inp-rate-chips .rc').forEach(c => c.classList.remove('selected'));
    selectedRate = null;
    document.getElementById('inp-preview').style.display = 'none';

    // Jump to total after 800ms
    setTimeout(() => location.href = 'total.html', 900);
  });
});
