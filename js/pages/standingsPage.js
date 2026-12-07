/* ============ WDC & WCC STANDINGS PAGE ============ */
function selectStandingsTier(tier) {
  const inp = document.getElementById('tier-filter');
  if (inp) inp.value = String(tier);
  document.getElementById('pill-tier-1')?.classList.toggle('active', Number(tier) === 1);
  document.getElementById('pill-tier-2')?.classList.toggle('active', Number(tier) === 2);
  renderStandings();
}

function selectStandingsView(view) {
  const inp = document.getElementById('standings-view');
  if (inp) inp.value = view;
  document.getElementById('tab-wdc-btn')?.classList.toggle('on', view === 'wdc');
  document.getElementById('tab-wcc-btn')?.classList.toggle('on', view === 'wcc');
  renderStandings();
}

function renderStandings() {
  const tier = Number(document.getElementById('tier-filter')?.value || 1);
  const view = document.getElementById('standings-view')?.value || 'wdc';

  const doneRaces = allRaces.filter(r => r.status === 'Completed').length;
  const totalRaces = allRaces.length || 24;
  const compName = tier === 1 ? 'Formula 1 World Championship' : 'Formula 2 Championship';

  const titleEl = document.getElementById('standings-season-title');
  if (titleEl) titleEl.textContent = currentSeason ? `Klasemen • ${currentSeason.season_name}` : 'Klasemen';
  const subEl = document.getElementById('standings-sub-info');
  if (subEl) subEl.textContent = `${compName} • Seri ${doneRaces} / ${totalRaces}`;
  const rndEl = document.getElementById('standings-round-info');
  if (rndEl) rndEl.textContent = `Seri ${doneRaces} / ${totalRaces}`;

  const tierTeams = allTeams.filter(t => Number(t.tier) === tier);
  const tierTeamIds = new Set(tierTeams.map(t => Number(t.team_id)));

  const ptsByDriver = {};
  const winsByDriver = {};
  const ptsByTeam = {};

  for (const t of tierTeams) ptsByTeam[t.team_id] = 0;

  for (const race of allRaces) {
    for (const e of (race.race_entries || [])) {
      const p = Number(e.points_earned || 0);
      ptsByDriver[e.driver_id] = (ptsByDriver[e.driver_id] || 0) + p;
      if (Number(e.finish_position) === 1 && !e.is_dnf) {
        winsByDriver[e.driver_id] = (winsByDriver[e.driver_id] || 0) + 1;
      }
      if (tierTeamIds.has(Number(e.team_id))) {
        ptsByTeam[e.team_id] = (ptsByTeam[e.team_id] || 0) + p;
      }
    }
  }

  const listEl = document.getElementById('standings-card-list');
  const spotEl = document.getElementById('standings-spotlight');
  if (!listEl) return;

  if (view === 'wdc') {
    const drivers = allDrivers
      .filter(d => !d.is_retired && tierTeamIds.has(Number(d.team_id)))
      .map(d => ({
        ...d,
        pts: ptsByDriver[d.driver_id] || 0,
        wins: winsByDriver[d.driver_id] || 0
      }))
      .sort((a, b) => (b.pts - a.pts) || (b.wins - a.wins) || (Number(b.speed || 0) - Number(a.speed || 0)));

    if (!drivers.length) {
      listEl.innerHTML = '<div class="card" style="text-align:center; color:var(--mut);">Belum ada pembalap di kasta ini.</div>';
    } else {
      listEl.innerHTML = drivers.map((d, idx) => {
        const pos = idx + 1;
        const team = tierTeams.find(t => Number(t.team_id) === Number(d.team_id));
        const vis = getTeamVisual(team?.team_name);
        const isMe = Number(d.team_id) === Number(myTeamId);
        const pCls = pos === 1 ? 'p1' : pos === 2 ? 'p2' : pos === 3 ? 'p3' : '';
        return `
          <div class="st-row ${pCls} ${isMe ? 'me' : ''}" onclick="openDriverModal(${d.driver_id})">
            <div class="pos">${pos}</div>
            <div class="bar" style="background:${vis.accent};"></div>
            <div class="nm">
              <b>${esc(d.driver_name)}</b>
              <small>${esc(team?.team_name || '-')} ${d.wins ? `• ${d.wins} WIN` : ''}</small>
            </div>
            <div class="pt">${d.pts}<small>pts</small></div>
          </div>
        `;
      }).join('');
    }

    if (spotEl && drivers.length) {
      const leader = drivers[0];
      const topSpd = [...drivers].sort((a, b) => Number(b.speed || 0) - Number(a.speed || 0))[0];
      spotEl.innerHTML = `
        <div class="spotlight-card">
          <div class="spotlight-top"><span class="chip go">PEMIMPIN WDC</span><span class="spotlight-val">${leader.pts} PTS</span></div>
          <div class="spotlight-name">${esc(leader.driver_name)}</div>
        </div>
        <div class="spotlight-card">
          <div class="spotlight-top"><span class="chip">TOP SPEED</span><span class="spotlight-val">SPD ${topSpd.speed || 1}</span></div>
          <div class="spotlight-name">${esc(topSpd.driver_name)}</div>
        </div>
      `;
    }
  } else {
    const teamsSorted = tierTeams
      .map(t => ({ ...t, pts: ptsByTeam[t.team_id] || 0 }))
      .sort((a, b) => (b.pts - a.pts) || (Number(b.car_power || 0) - Number(a.car_power || 0)));

    listEl.innerHTML = teamsSorted.map((t, idx) => {
      const pos = idx + 1;
      const vis = getTeamVisual(t.team_name);
      const isMe = Number(t.team_id) === Number(myTeamId);
      const pCls = pos === 1 ? 'p1' : pos === 2 ? 'p2' : pos === 3 ? 'p3' : '';
      let zoneBadge = '';
      if (tier === 1 && pos === teamsSorted.length) zoneBadge = '<span class="zone-pill releg">ZONA DEGRADASI</span>';
      if (tier === 2 && pos === 1) zoneBadge = '<span class="zone-pill promo">ZONA PROMOSI</span>';

      return `
        <div class="st-row ${pCls} ${isMe ? 'me' : ''}" onclick="openTeamModal(${t.team_id})">
          <div class="pos">${pos}</div>
          <div class="bar" style="background:${vis.accent};"></div>
          <div class="nm">
            <b>${esc(t.team_name)} ${zoneBadge}</b>
            <small>Car Power ${t.car_power || 1}/10 • Rep ${t.reputation || 50}</small>
          </div>
          <div class="pt">${t.pts}<small>pts</small></div>
        </div>
      `;
    }).join('');

    if (spotEl && teamsSorted.length) {
      const leaderT = teamsSorted[0];
      const strongestT = [...teamsSorted].sort((a, b) => Number(b.car_power || 0) - Number(a.car_power || 0))[0];
      spotEl.innerHTML = `
        <div class="spotlight-card">
          <div class="spotlight-top"><span class="chip go">PEMIMPIN WCC</span><span class="spotlight-val">${leaderT.pts} PTS</span></div>
          <div class="spotlight-name">${esc(leaderT.team_name)}</div>
        </div>
        <div class="spotlight-card">
          <div class="spotlight-top"><span class="chip">MOBIL TERCEPAT</span><span class="spotlight-val">PWR ${strongestT.car_power || 1}/10</span></div>
          <div class="spotlight-name">${esc(strongestT.team_name)}</div>
        </div>
      `;
    }
  }
}
