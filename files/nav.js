// nav.js — 全ページ共通ナビゲーション挿入
// 各ページの <div id="page-nav-mount"></div> に挿入する

export function insertNav(activePage) {
  const mount = document.getElementById("page-nav-mount");
  if (!mount) return;

  mount.innerHTML = `
  <nav class="page-nav">
    <a href="index.html" class="page-nav-btn ${activePage==='play'?'active':''}" data-page="play">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <polygon points="10 8 16 12 10 16 10 8"/>
      </svg>
      <span>プレイ</span>
    </a>
    <a href="input.html" class="page-nav-btn ${activePage==='input'?'active':''}" data-page="input">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="16"/>
        <line x1="8" y1="12" x2="16" y2="12"/>
      </svg>
      <span>入力</span>
    </a>
    <a href="edit.html" class="page-nav-btn ${activePage==='edit'?'active':''}" data-page="edit">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 20h9"/>
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
      </svg>
      <span>編集</span>
    </a>
    <a href="delete.html" class="page-nav-btn ${activePage==='delete'?'active':''}" data-page="delete">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="3 6 5 6 21 6"/>
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
        <path d="M10 11v6"/><path d="M14 11v6"/>
        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
      </svg>
      <span>削除</span>
    </a>
    <a href="total.html" class="page-nav-btn ${activePage==='total'?'active':''}" data-page="total">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="20" x2="18" y2="10"/>
        <line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/>
      </svg>
      <span>累計</span>
    </a>
  </nav>`;
}
