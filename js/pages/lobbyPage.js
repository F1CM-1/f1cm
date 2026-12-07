/* ============ MAIN MENU LOBBY PAGE ============ */
function renderMainMenu() {
  const uname = emailToUser(currentUser?.email) || 'Manajer';
  const av = document.getElementById('mm-acc-av');
  if (av) av.textContent = (managerProfile?.avatar || uname.slice(0, 1).toUpperCase());

  const emEl = document.getElementById('mm-acc-email');
  if (emEl) emEl.textContent = currentUser?.email || `@${uname}`;
  const nmEl = document.getElementById('mm-acc-name');
  if (nmEl) nmEl.textContent = managerProfile?.name || uname;

  const doneCount = allRaces.filter(r => r.status === 'Completed').length;
  const stSeason = document.getElementById('mm-stat-season');
  if (stSeason) {
    stSeason.textContent = currentSeason
      ? `${currentSeason.season_name} • R${doneCount}/${allRaces.length}`
      : 'Season -';
  }

  const statusBar = document.getElementById('mm-status-bar');
  const center = document.getElementById('mm-center');
  const counter = document.getElementById('mm-counter');

  if (managerProfile && managerProfile.teamId) {
    const team = allTeams.find(t => Number(t.team_id) === Number(managerProfile.teamId));
    const vis = getTeamVisual(team?.team_name);
    if (statusBar) statusBar.textContent = '1 Simpanan Karier Ditemukan';
    if (counter) counter.textContent = '1/1';
    if (center) {
      center.innerHTML = `
        <div class="mm-save-card" style="--tc:${vis.bg}; --tf:${contrastFg(vis.bg)};">
          <div class="mm-save-head">
            <span class="mm-save-tag">TIER ${team?.tier || 1}</span>
            <span>S${managerProfile.contractStartSeason || 1} - S${managerProfile.contractEndSeason || 2}</span>
          </div>
          <div class="mm-save-emblem">${getTeamShortCode(team?.team_name)}</div>
          <div class="mm-save-team">${esc(team?.team_name || 'Tim Konstruktor')}</div>
          <div class="mm-save-mgr">${esc(managerProfile.avatar || '🏎️')} ${esc(managerProfile.name)}</div>
          <div class="mm-save-date">${esc(managerProfile.bg || '')} • ${esc(managerProfile.style || '')}</div>
          <button type="button" class="mm-load-btn" onclick="continueCareerFromMenu()">
            <span>LANJUTKAN KARIER</span>
          </button>
        </div>
      `;
    }
  } else {
    if (statusBar) statusBar.textContent = 'Belum Ada Karier Aktif';
    if (counter) counter.textContent = '0/1';
    if (center) {
      center.innerHTML = `
        <div class="mm-empty-hint">
          Kamu belum menandatangani kontrak dengan tim konstruktor manapun. Ketuk <b>Game baru</b> di bawah untuk memulai.
        </div>
      `;
    }
  }
}

function continueCareerFromMenu() {
  if (!managerProfile?.teamId) return;
  myTeamId = Number(managerProfile.teamId);
  careerSaveActive = true;
  document.getElementById('main-menu')?.classList.remove('on');
  document.body.className = '';
  renderAllViews();
  switchTab('teams-drivers', document.getElementById('nav-btn-teams-drivers'));
}

function startNewGameFromMenu() {
  document.getElementById('main-menu')?.classList.remove('on');
  if (typeof openOnboarding === 'function') openOnboarding(false);
}

function returnToMainMenu() {
  renderMainMenu();
  document.getElementById('main-menu')?.classList.add('on');
  document.body.className = 'main-menu-open';
}
