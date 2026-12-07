/* ============ DRIVER PROFILE & CAREER STATS MODAL ============ */
async function openDriverModal(driverId) {
  const drv = allDrivers.find(d => Number(d.driver_id) === Number(driverId));
  if (!drv) return;

  const team = allTeams.find(t => Number(t.team_id) === Number(drv.team_id));
  const vis = getTeamVisual(team?.team_name);

  const av = document.getElementById('m-avatar');
  if (av) {
    av.textContent = getDriverCode(drv.driver_name);
    av.style.borderColor = vis.accent;
  }
  const nm = document.getElementById('m-name');
  if (nm) nm.textContent = drv.driver_name;

  const spdRsk = document.getElementById('m-spd-rsk');
  if (spdRsk) spdRsk.textContent = `${drv.speed || 1} / ${drv.risk ?? 0}`;
  const morPu = document.getElementById('m-morale-pu');
  if (morPu) morPu.textContent = `${drv.morale ?? 80}% / ${team?.car_power ?? '-'}`;
  const ctr = document.getElementById('m-contract');
  if (ctr) ctr.textContent = `${fmtMoney(drv.salary)} (${drv.contract_years || 0}th)`;

  const xp = Number(drv.xp || 0);
  const xpTxt = document.getElementById('m-xp-text');
  if (xpTxt) xpTxt.textContent = `${xp % 100} / 100 XP`;
  const xpBar = document.getElementById('m-xp-bar');
  if (xpBar) xpBar.style.width = `${Math.min(100, xp % 100)}%`;
  const foc = document.getElementById('m-focus-badge');
  if (foc) foc.textContent = drv.training_focus || 'Balanced';

  document.getElementById('driver-modal')?.classList.add('on');

  if (!sb) return;
  const { data: entries } = await sb
    .from('race_entries')
    .select('*, races(round_number, race_name, seasons(season_name))')
    .eq('driver_id', drv.driver_id)
    .order('entry_id', { ascending: false });

  const list = entries || [];
  const starts = list.filter(e => e.finish_position != null).length;
  const wins = list.filter(e => Number(e.finish_position) === 1 && !e.is_dnf).length;
  const podiums = list.filter(e => Number(e.finish_position) <= 3 && !e.is_dnf).length;
  const poles = list.filter(e => Number(e.quali_position) === 1).length;
  const fls = list.filter(e => e.fastest_lap).length;
  const dnfs = list.filter(e => e.is_dnf).length;
  const pts = list.reduce((s, e) => s + Number(e.points_earned || 0), 0);
  const finished = list.filter(e => !e.is_dnf && e.finish_position != null);
  const avgFin = finished.length
    ? (finished.reduce((s, e) => s + Number(e.finish_position), 0) / finished.length).toFixed(1)
    : '-';

  document.getElementById('m-starts').textContent = starts;
  document.getElementById('m-wins').textContent = wins;
  document.getElementById('m-podiums').textContent = podiums;
  document.getElementById('m-poles').textContent = poles;
  document.getElementById('m-fl').textContent = fls;
  document.getElementById('m-dnfs').textContent = dnfs;
  document.getElementById('m-pts').textContent = pts;
  document.getElementById('m-avg-fin').textContent = avgFin;

  const recentBody = document.getElementById('m-recent-tbody');
  if (recentBody) {
    const recent = list.slice(0, 5);
    if (!recent.length) {
      recentBody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--mut);">Belum ada catatan balapan</td></tr>';
    } else {
      recentBody.innerHTML = recent.map(r => {
        const sName = r.races?.seasons?.season_name || '';
        const rnd = r.races?.round_number ? `R${r.races.round_number}` : '';
        return `
          <tr>
            <td class="num">${esc(sName)} ${rnd}</td>
            <td>${esc(r.races?.race_name || '-')}</td>
            <td class="num">${r.quali_position ? 'P' + r.quali_position : '-'}</td>
            <td class="num" style="color:${r.is_dnf ? 'var(--danger)' : 'var(--good)'};">${r.is_dnf ? 'DNF' : (r.finish_position ? 'P' + r.finish_position : '-')}</td>
            <td class="num">${r.points_earned || 0}</td>
          </tr>
        `;
      }).join('');
    }
  }
}

function closeDriverModal() {
  document.getElementById('driver-modal')?.classList.remove('on');
}
