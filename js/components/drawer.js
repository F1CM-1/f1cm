/* ============ SIDE NAVIGATION DRAWER ============ */
function openNavDrawer() {
  updateDrawerProfile();
  document.getElementById('nav-drawer-backdrop')?.classList.add('on');
  document.getElementById('nav-drawer')?.classList.add('on');
}

function closeNavDrawer() {
  document.getElementById('nav-drawer-backdrop')?.classList.remove('on');
  document.getElementById('nav-drawer')?.classList.remove('on');
}

function updateDrawerProfile() {
  const team = allTeams.find(t => Number(t.team_id) === Number(myTeamId));
  const vis = getTeamVisual(team?.team_name);
  const logo = document.getElementById('nd-team-logo');
  if (logo) {
    logo.textContent = getTeamShortCode(team?.team_name);
    logo.style.background = vis.bg;
    logo.style.color = contrastFg(vis.bg);
  }
  const mgrEl = document.getElementById('nd-mgr-name');
  if (mgrEl) mgrEl.textContent = managerProfile?.name || emailToUser(currentUser?.email) || 'MANAJER';
  const teamEl = document.getElementById('nd-team-name');
  if (teamEl) teamEl.textContent = team ? `${team.team_name} • Tier ${team.tier}` : 'Belum Ada Tim';
}

function selectDrawerMenu(key) {
  document.querySelectorAll('.nd-item').forEach(el => el.classList.remove('on'));
  document.getElementById(`nd-item-${key}`)?.classList.add('on');
  closeNavDrawer();

  if (key === 'tim') {
    switchTab('teams-drivers', document.getElementById('nav-btn-teams-drivers'));
  } else if (key === 'karir') {
    openMenuSubpanel('sub-career-profile');
  } else if (key === 'pengaturan') {
    openMenuSubpanel('settings-panel');
  } else if (key === 'tentang') {
    openMenuSubpanel('sub-about-panel');
  }
}

async function resignFromCurrentTeam() {
  closeNavDrawer();
  const team = allTeams.find(t => Number(t.team_id) === Number(myTeamId));
  const ok = await pageConfirm(`Mengundurkan diri dari ${team?.team_name || 'tim ini'} dan menghapus kontrak aktif?`);
  if (!ok) return;

  saveManagerProfileToLocal(null);
  await syncManagerProfileToCloud(null);
  careerSaveActive = false;
  showToast('Kamu telah mengundurkan diri dari tim.');
  returnToMainMenu();
}
