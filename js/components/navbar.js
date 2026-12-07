/* ============ TOP NAVBAR & SUBPANEL ROUTING ============ */
function updateLeftNavIcon(isSubpanel) {
  const icon = document.getElementById('nav-icon-left');
  const btn = document.getElementById('nav-btn-constructors');
  if (!icon || !btn) return;
  if (isSubpanel) {
    icon.innerHTML = '<path d="M19 12H5M12 19l-7-7 7-7"/>';
    btn.title = 'Kembali';
    btn.setAttribute('aria-label', 'Kembali');
  } else {
    icon.innerHTML = '<path d="M4 6h16M4 12h16M4 18h10"/>';
    btn.title = 'Menu Samping';
    btn.setAttribute('aria-label', 'Menu Samping');
  }
}

function handleLeftNavClick() {
  if (activeSubpanelId) {
    closeActiveSubpanel();
    return;
  }
  openNavDrawer();
}

function switchTab(sectionId, btnEl) {
  closeQuickMenu();
  closeNavDrawer();
  activeSubpanelId = null;
  updateLeftNavIcon(false);

  document.querySelectorAll('.stage > .section').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(sectionId);
  if (target) target.classList.add('active');

  document.querySelectorAll('.bnav button').forEach(b => b.classList.remove('on'));
  if (btnEl) {
    btnEl.classList.add('on');
  } else {
    const fallbackBtn = document.getElementById(`nav-btn-${sectionId}`);
    if (fallbackBtn) fallbackBtn.classList.add('on');
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function openMenuSubpanel(subId) {
  closeQuickMenu();
  closeNavDrawer();
  activeSubpanelId = subId;
  updateLeftNavIcon(true);

  document.querySelectorAll('.stage > .section').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(subId);
  if (target) target.classList.add('active');

  if (subId === 'sub-transfer-history' && typeof renderTransferHistorySubpanel === 'function') renderTransferHistorySubpanel();
  if (subId === 'sub-race-history' && typeof renderRaceHistorySubpanel === 'function') renderRaceHistorySubpanel();
  if (subId === 'sub-champ-history' && typeof renderChampHistorySubpanel === 'function') renderChampHistorySubpanel();
  if (subId === 'sub-teams-overview' && typeof renderTeamsOverviewSubpanel === 'function') renderTeamsOverviewSubpanel();
  if (subId === 'sub-career-profile' && typeof renderCareerProfileSubpanel === 'function') renderCareerProfileSubpanel();
  if (subId === 'sub-inbox' && typeof renderInboxList === 'function') renderInboxList();

  window.scrollTo({ top: 0, behavior: 'instant' });
}

function closeActiveSubpanel() {
  activeSubpanelId = null;
  updateLeftNavIcon(false);
  switchTab('teams-drivers', document.getElementById('nav-btn-teams-drivers'));
}
