/* ============ AUTHENTICATION & CLOUD SAVE SYNC ============ */
function setGateError(msg) {
  const el = document.getElementById('gate-error');
  if (el) el.textContent = msg || '';
}

function resolveUserEmail(rawUser) {
  if (typeof userToEmail === 'function') {
    return userToEmail(rawUser);
  }
  const clean = String(rawUser || '').trim().toLowerCase();
  if (!clean) return '';
  if (clean.includes('@')) return clean;

  const rawDomain = typeof AUTH_DOMAIN === 'string' && AUTH_DOMAIN.trim()
    ? AUTH_DOMAIN.trim()
    : 'f1career.local';
  const domain = rawDomain.startsWith('@') ? rawDomain.slice(1) : rawDomain;
  return `${clean}@${domain}`;
}

function getProfileStorageKey() {
  return currentUser?.id ? `f1m_mgr_${currentUser.id}` : 'f1m_mgr_guest';
}

function loadManagerProfileFromLocal() {
  try {
    const raw = lsGet(getProfileStorageKey());
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (_) {
    return null;
  }
}

function saveManagerProfileToLocal(prof) {
  managerProfile = prof;
  if (prof) {
    lsSet(getProfileStorageKey(), JSON.stringify(prof));
  } else {
    lsDel(getProfileStorageKey());
  }
}

async function syncManagerProfileToCloud(prof) {
  if (!sb || !currentUser) return;
  try {
    await sb.auth.updateUser({ data: { manager_profile: prof } });
  } catch (_) {}
}

async function loginUser() {
  setGateError('');
  if (!sb && typeof initSupabaseClient === 'function') initSupabaseClient();
  if (!sb) {
    setGateError('Koneksi database belum dikonfigurasi.');
    return;
  }

  const userInp = (document.getElementById('gate-user')?.value || '').trim();
  const passInp = document.getElementById('gate-pass')?.value || '';
  if (!userInp || !passInp) {
    setGateError('Username dan password wajib diisi.');
    return;
  }

  const email = resolveUserEmail(userInp);
  const btn = document.getElementById('gate-login-btn');
  if (btn) btn.disabled = true;

  try {
    const { data, error } = await sb.auth.signInWithPassword({ email, password: passInp });
    if (error) {
      setGateError(
        error.message === 'Invalid login credentials'
          ? 'Username atau password salah.'
          : error.message
      );
      return;
    }
    currentUser = data.user;
    await onAuthenticated();
  } catch (e) {
    setGateError('Gagal terhubung ke server: ' + (e?.message || e));
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function registerUser() {
  setGateError('');
  if (!sb && typeof initSupabaseClient === 'function') initSupabaseClient();
  if (!sb) {
    setGateError('Koneksi database belum dikonfigurasi.');
    return;
  }

  const userInp = (document.getElementById('gate-user')?.value || '').trim();
  const passInp = document.getElementById('gate-pass')?.value || '';
  if (userInp.length < 3) {
    setGateError('Username minimal 3 karakter (huruf/angka).');
    return;
  }
  if (passInp.length < 6) {
    setGateError('Password minimal 6 karakter.');
    return;
  }

  const email = resolveUserEmail(userInp);
  const btn = document.getElementById('gate-reg-btn');
  if (btn) btn.disabled = true;

  try {
    const { data, error } = await sb.auth.signUp({ email, password: passInp });
    if (error) {
      setGateError(error.message);
      return;
    }
    if (!data.session) {
      const loginRes = await sb.auth.signInWithPassword({ email, password: passInp });
      if (loginRes.error) {
        setGateError('Akun terdaftar, silakan masuk.');
        return;
      }
      currentUser = loginRes.data.user;
    } else {
      currentUser = data.user;
    }
    if (typeof showToast === 'function') showToast('Akun baru berhasil dibuat!', true);
    await onAuthenticated();
  } catch (e) {
    setGateError('Gagal mendaftar: ' + (e?.message || e));
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function logoutUser() {
  if (sb) {
    try { await sb.auth.signOut(); } catch (_) {}
  }
  currentUser = null;
  managerProfile = null;
  careerSaveActive = false;
  document.getElementById('main-menu')?.classList.remove('on');
  document.getElementById('onboard')?.classList.remove('on');
  document.getElementById('login-gate')?.classList.add('on');
  document.body.className = 'locked';
  if (typeof showToast === 'function') showToast('Berhasil keluar dari akun.', true);
}

async function onAuthenticated() {
  document.getElementById('login-gate')?.classList.remove('on');
  const cloudProf = currentUser?.user_metadata?.manager_profile || null;
  const localProf = loadManagerProfileFromLocal();
  managerProfile = cloudProf || localProf || null;
  if (managerProfile && !localProf) {
    saveManagerProfileToLocal(managerProfile);
  }

  if (typeof renderMainMenu === 'function') renderMainMenu();
  document.getElementById('main-menu')?.classList.add('on');
  document.body.className = 'main-menu-open';

  if (typeof initApp === 'function') {
    await initApp({ openLobby: true });
  }
}

function bindAuthListener() {
  if (!sb) return;
  sb.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;
  });
}
