/* ============ HOME HERO CARD & BOTTOM QUICK MENU ============ */
function renderTeamSelector() {
  const sel = document.getElementById('my-team-select');
  if (!sel) return;
  sel.innerHTML = allTeams.map(t =>
    `<option value="${t.team_id}" ${Number(t.team_id) === Number(myTeamId) ? 'selected' : ''}>${esc(t.team_name)}</option>`
  ).join('');

  const hasContract = !!(managerProfile && managerProfile.teamId && currentSeason &&
    Number(currentSeason.season_number || 1) <= Number(managerProfile.contractEndSeason || 0));
  sel.disabled = hasContract;
}

function setMyTeam(teamId) {
  myTeamId = Number(teamId);
  renderHomeHero();
  if (typeof renderMarketDriversList === 'function') renderMarketDriversList();
  if (typeof renderStandings === 'function') renderStandings();
}

function renderHomeHero() {
  const team = allTeams.find(t => Number(t.team_id) === Number(myTeamId)) || allTeams[0];
  if (!team) return;
  myTeamId = Number(team.team_id);

  const vis = getTeamVisual(team.team_name);
  document.documentElement.style.setProperty('--accent', vis.accent);
  document.documentElement.style.setProperty('--accent-fg', contrastFg(vis.accent));

  const logo = document.getElementById('hero-team-logo');
  if (logo) {
    logo.textContent = getTeamShortCode(team.team_name);
    logo.style.background = vis.bg;
    logo.style.color = contrastFg(vis.bg);
  }

  const roster = allDrivers.filter(d => !d.is_retired && Number(d.team_id) === Number(team.team_id))
    .sort((a, b) => Number(a.seat_number || 9) - Number(b.seat_number || 9));

  const subEl = document.getElementById('hero-team-sub');
  if (subEl) subEl.textContent = `Tier ${team.tier} • ${currentSeason ? currentSeason.season_name : 'Offline'}`;

  const powEl = document.getElementById('hero-team-power');
  if (powEl) powEl.textContent = `Car Power ${team.car_power || 1}/10 • ${getBotArchetype(team)}`;

  const mgrEl = document.getElementById('hero-manager');
  if (mgrEl) {
    mgrEl.textContent = managerProfile
      ? `${managerProfile.avatar || '🏎️'} ${managerProfile.name} • Kontrak s/d S${managerProfile.contractEndSeason}`
      : '';
  }

  const sqEl = document.getElementById('hero-squad-count');
  if (sqEl) sqEl.textContent = `${roster.length}/2`;

  const budEl = document.getElementById('hero-budget-val');
  if (budEl) budEl.textContent = fmtMoney(team.budget);

  const boardBadge = document.getElementById('hero-board-badge');
  if (boardBadge) boardBadge.textContent = `Board ${team.board_confidence ?? 75}%`;

  const capLimit = Number(team.cost_cap_limit || (team.tier === 1 ? 135000000 : 35000000));
  const salaryUsed = roster.reduce((s, d) => s + Number(d.salary || 0), 0);
  const capUsed = Number(team.cost_cap_spent || salaryUsed);
  const pct = Math.min(100, Math.round((capUsed / Math.max(capLimit, 1)) * 100));

  const capTxt = document.getElementById('hero-cap-text');
  if (capTxt) capTxt.textContent = `${fmtMoney(capUsed)} / ${fmtMoney(capLimit)}`;
  const capMeter = document.getElementById('hero-cap-meter');
  const capFill = document.getElementById('hero-cap-fill');
  if (capMeter) capMeter.className = `meter ${pct > 100 ? 'over' : pct > 85 ? 'hot' : ''}`;
  if (capFill) capFill.style.width = `${pct}%`;

  const repEl = document.getElementById('hero-rep-val');
  if (repEl) repEl.textContent = `Rep ${team.reputation || 50} • Tier ${team.tier}`;

  const chipEl = document.getElementById('active-drivers-count-chip');
  if (chipEl) chipEl.textContent = `${roster.length}/2 KURSI`;

  const tbody = document.getElementById('my-active-drivers-tbody');
  if (tbody) {
    if (!roster.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--mut);">Belum ada pembalap dikontrak</td></tr>';
    } else {
      tbody.innerHTML = roster.map(d => `
        <tr onclick="openDriverModal(${d.driver_id})" style="cursor:pointer;">
          <td>
            <div class="active-drv-name-cell">
              <span class="active-drv-bar" style="background:${vis.accent};"></span>
              <span class="driver-link">${esc(d.driver_name)}</span>
              ${d.is_regen ? '<span class="chip gen" style="margin-left:5px;">REGEN</span>' : ''}
            </div>
          </td>
          <td class="num">${d.age || 22}</td>
          <td class="num">${fmtMoney(d.salary)}</td>
          <td class="num" style="color:var(--good);">${d.speed || 1}</td>
          <td class="num" style="color:var(--warn);">${d.risk ?? 0}</td>
        </tr>
      `).join('');
    }
  }

  updateHomeDockCta();
}

function updateHomeDockCta() {
  const btn = document.getElementById('dock-input-btn');
  if (!btn) return;
  const nextRace = allRaces.find(r => r.status !== 'Completed');
  if (!nextRace) {
    btn.textContent = allRaces.length ? 'PROSES AKHIR MUSIM' : 'INPUT SESI';
    return;
  }
  const nextSess = nextRace.status === 'Quali Done' ? 'RACE' : 'QUALI';
  btn.textContent = `R${nextRace.round_number} ${nextSess} • ${nextRace.race_name}`;
}

function openNextActiveSession() {
  const nextRace = allRaces.find(r => r.status !== 'Completed');
  if (!nextRace) {
    openMenuSubpanel('race-control');
    return;
  }
  const type = nextRace.status === 'Quali Done' ? 'Race' : 'Quali';
  openSessionModal(nextRace.race_id, type);
}

function toggleQuickMenu() {
  const sheet = document.getElementById('quick-menu-modal');
  const bg = document.getElementById('menu-backdrop');
  const chev = document.getElementById('dock-menu-chevron');
  if (!sheet || !bg) return;
  const willOpen = !sheet.classList.contains('on');
  sheet.classList.toggle('on', willOpen);
  bg.classList.toggle('on', willOpen);
  if (chev) chev.textContent = willOpen ? 'v' : '^';
  const sub = document.getElementById('menu-teams-sub');
  if (sub && currentSeason) sub.textContent = `${allTeams.length} tim • ${currentSeason.season_name}`;
}

function closeQuickMenu() {
  document.getElementById('quick-menu-modal')?.classList.remove('on');
  document.getElementById('menu-backdrop')?.classList.remove('on');
  const chev = document.getElementById('dock-menu-chevron');
  if (chev) chev.textContent = '^';
}
