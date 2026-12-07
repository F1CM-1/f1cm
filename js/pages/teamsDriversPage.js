/* ============ TEAMS & DRIVERS OVERVIEW SUBPANEL ============ */
function renderTeamsOverviewSubpanel() {
  const titleEl = document.getElementById('sub-teams-title');
  const subEl = document.getElementById('sub-teams-sub');
  const box = document.getElementById('sub-teams-content');
  if (!box) return;

  if (titleEl) titleEl.textContent = `Tim • ${currentSeason ? currentSeason.season_name : 'Musim Aktif'}`;
  if (subEl) subEl.textContent = `${allTeams.length} konstruktor aktif • ketuk tim untuk detail`;

  const f1Teams = allTeams.filter(t => Number(t.tier) === 1);
  const f2Teams = allTeams.filter(t => Number(t.tier) === 2);

  const renderGroup = (label, list) => {
    if (!list.length) return '';
    return `
      <div class="sec"><span>${label}</span><span class="chip">${list.length} TIM</span></div>
      ${list.map(t => {
        const vis = getTeamVisual(t.team_name);
        const roster = allDrivers.filter(d => !d.is_retired && Number(d.team_id) === Number(t.team_id))
          .sort((a, b) => Number(a.seat_number || 9) - Number(b.seat_number || 9));
        const names = roster.map(d => d.driver_name).join(' • ') || 'Kursi kosong';
        return `
          <div class="arc-team-card" onclick="openTeamModal(${t.team_id})">
            <div style="width:3px; height:32px; border-radius:3px; background:${vis.accent};"></div>
            <div style="min-width:0;">
              <div class="arc-title">${esc(t.team_name)}</div>
              <div class="arc-sub">${esc(names)}</div>
            </div>
            <span class="chip">PWR ${t.car_power || 1}/10</span>
            <span class="num" style="font-size:14px; color:var(--good);">${fmtMoney(t.budget)}</span>
          </div>
        `;
      }).join('')}
    `;
  };

  box.innerHTML = renderGroup('Formula 1 World Championship (Tier 1)', f1Teams) +
                  renderGroup('Formula 2 Championship (Tier 2)', f2Teams);
}
