// ============================================================
//  楽計簿 v3 — shared.js
//  全ページ共通: IndexedDB CRUD + 共通ユーティリティ
// ============================================================

// ─── IndexedDB ──────────────────────────────────────────────
const DB_NAME = "rakukeibo3", DB_VER = 1, STORE = "sessions";

export function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, DB_VER);
    r.onupgradeneeded = e => {
      const d = e.target.result;
      if (!d.objectStoreNames.contains(STORE)) {
        const os = d.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
        os.createIndex("date", "date", { unique: false });
      }
    };
    r.onsuccess = e => res(e.target.result);
    r.onerror   = e => rej(e.target.error);
  });
}

export async function dbAdd(rec) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(STORE, "readwrite");
    const r  = tx.objectStore(STORE).add(rec);
    r.onsuccess = () => res(r.result);
    r.onerror   = e => rej(e.target.error);
  });
}

export async function dbUpdate(id, rec) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put({ ...rec, id }).onsuccess = () => res();
  });
}

export async function dbDelete(id) {
  const db = await openDB();
  return new Promise((res) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id).onsuccess = () => res();
  });
}

export async function dbGetAll() {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(STORE, "readonly");
    const r  = tx.objectStore(STORE).getAll();
    r.onsuccess = () => res(r.result.sort((a, b) => b.date.localeCompare(a.date)));
    r.onerror   = e => rej(e.target.error);
  });
}

export async function dbGet(id) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(STORE, "readonly");
    const r  = tx.objectStore(STORE).get(id);
    r.onsuccess = () => res(r.result);
    r.onerror   = e => rej(e.target.error);
  });
}

// ─── Utilities ──────────────────────────────────────────────
export const fmt   = n => "¥" + Math.abs(n).toLocaleString();
export const fmtS  = n => (n >= 0 ? "+" : "−") + "¥" + Math.abs(n).toLocaleString();
export const today = () => new Date().toISOString().split("T")[0];

export const RATE_LABEL = { "1p":"1パチ","4p":"4パチ","5s":"5スロ","20s":"20スロ" };
export const RATE_CLS   = { "1p":"rb-1p","4p":"rb-4p","5s":"rb-5s","20s":"rb-20s" };

export function setValColor(el, n) {
  el.classList.remove("plus","minus","muted");
  if (n > 0)      el.classList.add("plus");
  else if (n < 0) el.classList.add("minus");
  else            el.classList.add("muted");
}

export function showToast(msg, type = "") {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.className = "toast show" + (type ? " " + type : "");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 2600);
}

// Rate chips helper: セレクト状態を設定
export function setRateChips(container, rate) {
  container.querySelectorAll(".rc").forEach(c => {
    c.classList.toggle("selected", c.dataset.rate === rate);
  });
}

// 共通レコードカードHTML生成（編集/削除/累計共通）
export function recCardHTML(rec, mode) {
  const signed = rec.balance >= 0 ? "+" : "−";
  const balCls = rec.balance > 0 ? "plus" : rec.balance < 0 ? "minus" : "zero";
  const rCls   = RATE_CLS[rec.rate] || "";
  const date   = (rec.date || "").replace(/-/g, "/");

  const actionBtn = mode === "edit"
    ? `<button class="rec-action edit-action" data-id="${rec.id}">✏️ 編集</button>`
    : mode === "delete"
    ? `<button class="rec-action del-action" data-id="${rec.id}">🗑️ 削除</button>`
    : "";

  return `
  <div class="rec-card" data-id="${rec.id}">
    <div class="rec-card-top">
      <div class="rec-meta">
        <span class="rec-date">${date}</span>
        <span class="rbadge ${rCls}">${RATE_LABEL[rec.rate] || rec.rate}</span>
      </div>
      <div class="rec-balance-big ${balCls}">${signed}¥${Math.abs(rec.balance).toLocaleString()}</div>
    </div>
    <div class="rec-card-mid">
      <span class="rec-machine">${rec.machine || "—"}</span>
      ${rec.shop ? `<span class="rec-shop">📍${rec.shop}</span>` : ""}
    </div>
    <div class="rec-card-bot">
      <span class="rec-detail-item red-txt">📉 投資 ¥${rec.invest.toLocaleString()}</span>
      <span class="rec-detail-item blue-txt">📈 回収 ¥${rec.recover.toLocaleString()}</span>
      ${rec.memo ? `<span class="rec-detail-item memo-txt">📝 ${rec.memo}</span>` : ""}
    </div>
    ${actionBtn ? `<div class="rec-card-action">${actionBtn}</div>` : ""}
  </div>`;
}

// 共通ナビハイライト
export function highlightNav(page) {
  document.querySelectorAll(".page-nav-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.page === page);
  });
}
