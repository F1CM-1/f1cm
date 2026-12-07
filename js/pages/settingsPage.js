/* ============ SETTINGS & CLOUD CONNECTION PAGE ============ */
function populateSettingsInputs() {
  const { url, key } = getSupabaseConfig();
  const urlInp = document.getElementById('cfg-url');
  const keyInp = document.getElementById('cfg-key');
  const gUrl = document.getElementById('gate-url');
  const gKey = document.getElementById('gate-key');

  if (urlInp) urlInp.value = url;
  if (keyInp) keyInp.value = key;
  if (gUrl) gUrl.value = url;
  if (gKey) gKey.value = key;
}

function updateSettingsAuthCard() {
  const lbl = document.getElementById('auth-state-label');
  const mgr = document.getElementById('acct-manager');
  if (lbl) lbl.textContent = currentUser ? `@${emailToUser(currentUser.email)}` : 'Belum masuk';
  if (mgr) {
    mgr.textContent = managerProfile
      ? `Manajer aktif: ${managerProfile.name} (Kontrak s/d Season ${managerProfile.contractEndSeason})`
      : 'Belum ada kontrak manajer aktif.';
  }
}
