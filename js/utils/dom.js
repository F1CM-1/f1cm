/* ============ DOM HELPERS, TOASTS & THEME ============ */
function showToast(msg, ok = true) {
  const box = document.getElementById('toasts');
  if (!box) return;
  const el = document.createElement('div');
  el.className = `toast ${ok ? 'ok' : ''}`;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all 0.2s ease';
    setTimeout(() => el.remove(), 220);
  }, 2800);
}

function showError(msg) {
  const box = document.getElementById('error-box');
  if (!box) return;
  if (!msg) {
    box.style.display = 'none';
    box.textContent = '';
    return;
  }
  box.textContent = msg;
  box.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function applyTheme(theme) {
  const t = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('f1m_theme', t); } catch (_) {}
  const lbl = document.getElementById('theme-state-label');
  if (lbl) lbl.textContent = t === 'light' ? 'Light' : 'Dark';
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(cur === 'dark' ? 'light' : 'dark');
}

function pageConfirm(msg) {
  return Promise.resolve(window.confirm(msg));
}
