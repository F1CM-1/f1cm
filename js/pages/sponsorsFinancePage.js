/* ============ SPONSORS, FINANCE LEDGER & HALL OF FAME PAGE ============ */
function switchFinanceSubTab(sub) {
  const isHof = sub === 'hof';
  document.getElementById('fin-tab-cash')?.classList.toggle('on', !isHof);
  document.getElementById('fin-tab-hof')?.classList.toggle('on', isHof);
  const cashPane = document.getElementById('fin-pane-cash');
  const hofPane = document.getElementById('fin-pane-hof');
  if (cashPane) cashPane.style.display = isHof ? 'none' : 'block';
  if (hofPane) hofPane.style.display = isHof ? 'block' : 'none';
}

async function renderSponsorsFinance() {
  const spBody = document.getElementById('active-sponsors-tbody');
  if (spBody && sb) {
    const { data: sponsors } = await sb.from('team_sponsors').select('*, teams(team_name)').order('team_id', { ascending: true });
    const rows = sponsors || [];
    if (!rows.length) {
      spBody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--mut);">Belum ada kontrak sponsor aktif</td></tr>';
    } else {
      spBody.innerHTML = rows.map(s => `
        <tr>
          <td>${esc(s.teams?.team_name || '-')}</td>
          <td><b>${esc(s.sponsor_name || '-')}</b></td>
          <td>${esc(s.race_target_desc || '-')}</td>
          <td class="num" style="color:var(--good);">${fmtMoney(s.per_race_bonus)}</td>
          <td>${esc(s.season_target_desc || '-')}</td>
          <td class="num" style="color:var(--warn);">${fmtMoney(s.season_bonus)}</td>
        </tr>
      `).join('');
    }
  }

  const ledBody = document.getElementById('ledger-tbody');
  if (ledBody) {
    const teamMap = new Map(allTeams.map(t => [Number(t.team_id), t.team_name]));
    const seasonMap = new Map(allSeasons.map(s => [Number(s.season_id), s.season_name]));
    if (!allFinance.length) {
      ledBody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--mut);">Belum ada catatan arus kas</td></tr>';
    } else {
      ledBody.innerHTML = allFinance.slice(0, 40).map(f => {
        const isInc = String(f.entry_type || '').toLowerCase() === 'income';
        return `
          <tr>
            <td class="num">${esc(seasonMap.get(Number(f.season_id)) || '-')}</td>
            <td>${esc(teamMap.get(Number(f.team_id)) || '-')}</td>
            <td>${esc(f.category || '-')}</td>
            <td><span class="chip ${isInc ? 'go' : ''}">${esc(f.entry_type || '-')}</span></td>
            <td class="num" style="color:${isInc ? 'var(--good)' : 'var(--danger)'};">${isInc ? '+' : '-'}${fmtMoney(f.amount)}</td>
          </tr>
        `;
      }).join('');
    }
  }

  const hofBody = document.getElementById('hof-tbody');
  if (hofBody && sb) {
    const { data: hof } = await sb.from('hall_of_fame').select('*, seasons(season_name)').order('hof_id', { ascending: false });
    const rows = hof || [];
    if (!rows.length) {
      hofBody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--mut);">Belum ada juara tercatat di Hall of Fame</td></tr>';
    } else {
      hofBody.innerHTML = rows.map(h => `
        <tr>
          <td class="num">${esc(h.seasons?.season_name || '-')}</td>
          <td>Tier ${h.tier || 1}</td>
          <td><b>${esc(h.wdc_winner_name || '-')}</b></td>
          <td class="num">${h.wdc_points || 0}</td>
          <td>${esc(h.wcc_winner_name || '-')}</td>
          <td class="num">${h.wcc_points || 0}</td>
        </tr>
      `).join('');
    }
  }

  const recBody = document.getElementById('records-tbody');
  if (recBody && sb) {
    const { data: entries } = await sb.from('race_entries').select('driver_id, finish_position, quali_position, is_dnf, points_earned');
    const stats = {};
    for (const e of (entries || [])) {
      const id = Number(e.driver_id);
      if (!stats[id]) stats[id] = { starts: 0, wins: 0, podiums: 0, poles: 0, pts: 0 };
      if (e.finish_position != null) stats[id].starts += 1;
      if (Number(e.finish_position) === 1 && !e.is_dnf) stats[id].wins += 1;
      if (Number(e.finish_position) <= 3 && !e.is_dnf) stats[id].podiums += 1;
      if (Number(e.quali_position) === 1) stats[id].poles += 1;
      stats[id].pts += Number(e.points_earned || 0);
    }

    const ranked = allDrivers
      .map(d => ({ ...d, ...(stats[Number(d.driver_id)] || { starts: 0, wins: 0, podiums: 0, poles: 0, pts: 0 }) }))
      .filter(d => d.starts > 0)
      .sort((a, b) => (b.wins - a.wins) || (b.pts - a.pts))
      .slice(0, 10);

    if (!ranked.length) {
      recBody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:var(--mut);">Belum ada rekor balapan tercatat</td></tr>';
    } else {
      recBody.innerHTML = ranked.map((d, i) => `
        <tr onclick="openDriverModal(${d.driver_id})" style="cursor:pointer;">
          <td class="num">#${i + 1}</td>
          <td><span class="driver-link">${esc(d.driver_name)}</span></td>
          <td class="num">${d.starts}</td>
          <td class="num" style="color:var(--warn);">${d.wins}</td>
          <td class="num" style="color:var(--good);">${d.podiums}</td>
          <td class="num">${d.poles}</td>
          <td class="num">${d.pts}</td>
        </tr>
      `).join('');
    }
  }
}
