/* ============ ARCHIVE SUBPANELS (TRANSFERS, RACES, CHAMPIONSHIPS) ============ */
function renderTransferHistorySubpanel() {
  const box = document.getElementById('sub-transfer-content');
  if (!box) return;
  if (!allTransfers.length) {
    box.innerHTML = '<div class="card" style="text-align:center; color:var(--mut);">Belum ada riwayat transfer tercatat.</div>';
    return;
  }

  const drvMap = new Map(allDrivers.map(d => [Number(d.driver_id), d.driver_name]));
  const tmMap = new Map(allTeams.map(t => [Number(t.team_id), t.team_name]));
  const sMap = new Map(allSeasons.map(s => [Number(s.season_id), s.season_name]));

  box.innerHTML = `
    <div class="arc-group">
      ${allTransfers.map(t => `
        <div class="arc-row">
          <div class="arc-top">
            <div class="arc-title">${esc(drvMap.get(Number(t.driver_id)) || 'Pembalap')} → ${esc(tmMap.get(Number(t.to_team_id)) || 'Free Agent')}</div>
            <span class="chip">${esc(sMap.get(Number(t.season_id)) || '-')}</span>
          </div>
          <div class="arc-sub">${esc(t.transfer_type || 'Transfer')} • Gaji ${fmtMoney(t.salary || 0)}</div>
        </div>
      `).join('')}
    </div>
  `;
}

async function renderRaceHistorySubpanel() {
  const box = document.getElementById('sub-race-content');
  if (!box || !sb) return;
  box.innerHTML = '<div class="card" style="color:var(--mut);">Memuat riwayat balapan...</div>';

  const { data: races } = await sb
    .from('races')
    .select('*, seasons(season_name), race_entries(driver_id, finish_position, is_dnf)')
    .eq('status', 'Completed')
    .order('race_id', { ascending: false })
    .limit(48);

  const list = races || [];
  if (!list.length) {
    box.innerHTML = '<div class="card" style="text-align:center; color:var(--mut);">Belum ada balapan yang selesai.</div>';
    return;
  }

  const drvMap = new Map(allDrivers.map(d => [Number(d.driver_id), d.driver_name]));
  box.innerHTML = `
    <div class="arc-group">
      ${list.map(r => {
        const podium = (r.race_entries || [])
          .filter(e => !e.is_dnf && e.finish_position != null && Number(e.finish_position) <= 3)
          .sort((a, b) => Number(a.finish_position) - Number(b.finish_position))
          .map(e => `P${e.finish_position} ${drvMap.get(Number(e.driver_id)) || '-'}`)
          .join(' • ');
        return `
          <div class="arc-row">
            <div class="arc-top">
              <div class="arc-title">R${r.round_number} • ${esc(r.race_name)}</div>
              <span class="chip go">${esc(r.seasons?.season_name || '-')}</span>
            </div>
            <div class="arc-sub">${esc(podium || 'Hasil belum tersedia')}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

async function renderChampHistorySubpanel() {
  const box = document.getElementById('sub-champ-content');
  if (!box || !sb) return;
  const { data: hof } = await sb.from('hall_of_fame').select('*, seasons(season_name)').order('hof_id', { ascending: false });
  const list = hof || [];
  if (!list.length) {
    box.innerHTML = '<div class="card" style="text-align:center; color:var(--mut);">Belum ada arsip kejuaraan yang selesai.</div>';
    return;
  }

  box.innerHTML = `
    <div class="arc-group">
      ${list.map(h => `
        <div class="arc-row">
          <div class="arc-top">
            <div class="arc-title">${esc(h.seasons?.season_name || '-')} • TIER ${h.tier || 1}</div>
            <span class="chip go">${h.wdc_points || 0} PTS</span>
          </div>
          <div class="arc-sub">WDC: ${esc(h.wdc_winner_name || '-')} • WCC: ${esc(h.wcc_winner_name || '-')} (${h.wcc_points || 0} PTS)</div>
        </div>
      `).join('')}
    </div>
  `;
}
