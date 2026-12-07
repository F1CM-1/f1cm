/* ============ TEAM PROFILE & R&D MODAL ============ */
function openTeamModal(teamId) {
  const team = allTeams.find(t => Number(t.team_id) === Number(teamId));
  if (!team) return;

  const vis = getTeamVisual(team.team_name);
  const av = document.getElementById('tm-avatar');
  if (av) {
    av.textContent = getTeamShortCode(team.team_name);
    av.style.background = vis.bg;
    av.style.color = contrastFg(vis.bg);
    av.style.borderColor = vis.accent;
  }

  document.getElementById('tm-name').textContent = team.team_name;
  document.getElementById('tm-meta').textContent = `Tier ${team.tier} • Reputasi ${team.reputation || 50} • ${getBotArchetype(team)}`;
  document.getElementById('tm-power').textContent = `${team.car_power || 1} / 10`;
  document.getElementById('tm-budget').textContent = fmtMoney(team.budget);
  document.getElementById('tm-board').textContent = `${team.board_confidence ?? 75}%`;

  const roster = allDrivers.filter(d => !d.is_retired && Number(d.team_id) === Number(team.team_id))
    .sort((a, b) => Number(a.seat_number || 9) - Number(b.seat_number || 9));

  const capLimit = Number(team.cost_cap_limit || (team.tier === 1 ? 135000000 : 35000000));
  const capUsed = Number(team.cost_cap_spent || roster.reduce((s, d) => s + Number(d.salary || 0), 0));
  const pct = Math.min(100, Math.round((capUsed / Math.max(capLimit, 1)) * 100));

  document.getElementById('tm-cap-text').textContent = `${fmtMoney(capUsed)} / ${fmtMoney(capLimit)}`;
  const meter = document.getElementById('tm-cap-meter');
  const fill = document.getElementById('tm-cap-fill');
  if (meter) meter.className = `meter ${pct > 100 ? 'over' : pct > 85 ? 'hot' : ''}`;
  if (fill) fill.style.width = `${pct}%`;

  const tbody = document.getElementById('tm-roster-tbody');
  if (tbody) {
    if (!roster.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--mut);">Kursi kosong</td></tr>';
    } else {
      tbody.innerHTML = roster.map(d => `
        <tr onclick="closeTeamModal(); openDriverModal(${d.driver_id})" style="cursor:pointer;">
          <td><span class="driver-link">${esc(d.driver_name)}</span></td>
          <td class="num">#${d.seat_number || '-'}</td>
          <td class="num" style="color:var(--good);">${d.speed || 1}</td>
          <td class="num" style="color:var(--warn);">${d.risk ?? 0}</td>
          <td class="num">${d.morale ?? 80}%</td>
        </tr>
      `).join('');
    }
  }

  document.getElementById('team-modal')?.classList.add('on');
}

function closeTeamModal() {
  document.getElementById('team-modal')?.classList.remove('on');
}
