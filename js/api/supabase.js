/* ============ SUPABASE CLIENT & STORAGE SHIM ============ */
const memStore = {};
const SB_URL_STORAGE_KEY = 'f1cm_supabase_url';
const SB_KEY_STORAGE_KEY = 'f1cm_supabase_anon_key';

function lsGet(k) {
  try { return localStorage.getItem(k); } catch (_) { return memStore[k] ?? null; }
}
function lsSet(k, v) {
  try { localStorage.setItem(k, v); } catch (_) { memStore[k] = v; }
}
function lsDel(k) {
  try { localStorage.removeItem(k); } catch (_) { delete memStore[k]; }
}

function getSupabaseConfig() {
  const savedUrl = (lsGet(SB_URL_STORAGE_KEY) || '').trim();
  const savedKey = (lsGet(SB_KEY_STORAGE_KEY) || '').trim();
  const fallbackUrl = typeof DEFAULT_URL === 'string' ? DEFAULT_URL.trim() : '';
  const fallbackKey = typeof DEFAULT_KEY === 'string' ? DEFAULT_KEY.trim() : '';

  return {
    url: savedUrl || fallbackUrl,
    key: savedKey || fallbackKey
  };
}

function initSupabaseClient(customUrl, customKey) {
  const cfg = getSupabaseConfig();
  const url = String(customUrl ?? cfg.url ?? '').trim();
  const key = String(customKey ?? cfg.key ?? '').trim();

  if (!url || !key || !window.supabase || typeof window.supabase.createClient !== 'function') {
    return null;
  }

  sb = window.supabase.createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });
  return sb;
}

function saveConfig() {
  const url = (document.getElementById('cfg-url')?.value || '').trim();
  const key = (document.getElementById('cfg-key')?.value || '').trim();
  if (!url || !key) {
    showToast('Project URL dan Anon Key wajib diisi.', false);
    return;
  }

  lsSet(SB_URL_STORAGE_KEY, url);
  lsSet(SB_KEY_STORAGE_KEY, key);

  const client = initSupabaseClient(url, key);
  if (!client) {
    showToast('Gagal menginisialisasi klien Supabase.', false);
    return;
  }

  showToast('Konfigurasi database disimpan dan dihubungkan.', true);
  if (typeof initApp === 'function') initApp();
}

function gateSaveConfig() {
  const url = (document.getElementById('gate-url')?.value || '').trim();
  const key = (document.getElementById('gate-key')?.value || '').trim();
  const err = document.getElementById('gate-error');

  if (!url || !key) {
    if (err) err.textContent = 'URL dan Anon Key tidak boleh kosong.';
    return;
  }

  lsSet(SB_URL_STORAGE_KEY, url);
  lsSet(SB_KEY_STORAGE_KEY, key);

  const client = initSupabaseClient(url, key);
  if (!client) {
    if (err) err.textContent = 'Gagal menginisialisasi koneksi Supabase.';
    return;
  }

  if (err) err.textContent = '';
  showToast('Koneksi database diperbarui.', true);
}
