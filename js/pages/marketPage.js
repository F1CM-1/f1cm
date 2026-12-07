/* ============ TRANSFER MARKET & NEGOTIATIONS PAGE ============ */
function switchMarketSubTab(sub) {
  const isOffers = sub === 'offers';
  document.getElementById('mkt-tab-list')?.classList.toggle('on', !isOffers);
  document.getElementById('mkt-tab-offers')?.classList.toggle('on', isOffers);
  const listPane = document.getElementById('mkt-pane-list');
  const offPane = document.getElementById('mkt-pane-offers');
  if (listPane) listPane.style.display = isOffers ? 'none' : 'block';
  if (offPane) offPane.style.display = isOffers ? 'block' : 'none';
}

function setMarketFilter(filter, btnEl) {
  marketFilter = filter;
  document.querySelectorAll('#mkt-pane-list .fpill').forEach(b => b.classList.remove('on'));
  if (btnEl) btnEl.classList.add('on');
  renderMarketDriversList();
}

function renderMarketDriversList() {
  const myTeam = allTeams.find(t => Number(t.team_id) === Number(myTeamId));
  const ico = document.getElementById('mkt-my-team-code');
  if (ico) ico.textContent = getTeamShortCode(myTeam?.team_name);
  const bud = document.getElementById('mkt-my-budget');
  if (bud) bud.textContent = fmtMoney(myTeam?.budget || 0);

  const q = (document.getElementById('mkt-search-input')?.value || '').trim().toLowerCase();
  const teamMap = new Map(allTeams.map(t => [Number(t.team_id), t]));

  let list = allDrivers.filter(d => !d.is_retired);
  if (marketFilter === 'regen') list = list.filter(d => !!d.is_regen);
  if (marketFilter === 'fa') list = list.filter(d => !d.team_id);
  if (marketFilter === 't1') list = list.filter(d => Number(teamMap.get(Number(d.team_id))?.tier) === 1);
  if (marketFilter === 't2') list = list.filter(d => Number(teamMap.get(Number(d.team_id))?.tier) === 2);

  if (q) {
    list = list.filter(d =>
      String(d.driver_name || '').toLowerCase().includes(q) ||
      String(teamMap.get(Number(d.team_id))?.team_name || 'free agent').toLowerCase().includes(q)
    );
  }

  list.sort((a, b) => (Number(b.speed || 0) - Number(a.speed || 0)) || (Number(a.age || 99) - Number(b.age || 99)));

  const lbl = document.getElementById('mkt-total-label');
  if (lbl) lbl.textContent = `Pembalap (${list.length})`;

  const container = document.getElementById('mkt-drivers-list');
  if (!container) return;

  if (!list.length) {
    container.innerHTML = '<div style="padding:18px; text-align:center; color:var(--mut); font-size:12.5px;">Tidak ada pembalap yang sesuai filter.</div>';
    return;
  }

  container.innerHTML = list.map(d => {
    const tm = teamMap.get(Number(d.team_id));
    const vis = getTeamVisual(tm?.team_name);
    const spd = Number(d.speed || 1);
    const pillCls = spd >= 8 ? '' : spd >= 5 ? 'mid' : 'low';
    const morale = Number(d.morale ?? 80);

    return `
      <div class="mkt-row" onclick="openDriverModal(${d.driver_id})">
        <div class="mkt-drv-cell">
          <div class="mkt-avatar" style="border-color:${tm ? vis.accent : 'var(--line-strong)'};">${getDriverCode(d.driver_name)}</div>
          <div style="min-width:0; flex:1;">
            <div class="nw" style="font-weight:700; font-size:13px;">${esc(d.driver_name)}</div>
            <div class="mkt-morale-bar"><i style="width:${morale}%; background:${morale >= 60 ? 'var(--good)' : 'var(--warn)'};"></i></div>
            <div class="mkt-tags">
              <span class="mkt-tag">${esc(tm ? tm.team_name : 'Free Agent')}</span>
              ${d.is_regen ? '<span class="mkt-tag gen">REGEN</span>' : ''}
            </div>
          </div>
        </div>
        <div class="mkt-pos-badge">
          <span>${d.seat_number ? '#' + d.seat_number : 'FA'}</span>
          <small>${d.contract_years || 0}th</small>
        </div>
        <div class="num" style="text-align:center; font-size:14px;">${d.age || 22}</div>
        <div class="num" style="text-align:right; font-size:13px;">${fmtMoney(d.salary)}</div>
        <div class="mkt-ovr-pill ${pillCls}">${spd}</div>
      </div>
    `;
  }).join('');
}

function renderOffersTable() {
  const badge = document.getElementById('nav-offers-badge');
  const cntEl = document.getElementById('mkt-offers-count');
  const pending = allOffers.filter(o => o.status === 'Pending');

  if (badge) {
    badge.textContent = pending.length;
    badge.style.display = pending.length ? 'inline-block' : 'none';
  }
  if (cntEl) cntEl.textContent = allOffers.length;

  const tbody = document.getElementById('offers-tbody');
  if (!tbody) return;
  if (!allOffers.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--mut);">Belum ada negosiasi kontrak berjalan</td></tr>';
    return;
  }

  tbody.innerHTML = allOffers.map(o => {
    const drv = allDrivers.find(d => Number(d.driver_id) === Number(o.driver_id));
    const tm = allTeams.find(t => Number(t.team_id) === Number(o.team_id));
    return `
      <tr>
        <td>${esc(drv?.driver_name || '-')}</td>
        <td>${esc(tm?.team_name || '-')}</td>
        <td class="num">#${o.seat_number || '-'}</td>
        <td class="num">${fmtMoney(o.offered_salary)}</td>
        <td><span class="chip ${o.status === 'Accepted' ? 'go' : o.status === 'Pending' ? 'nx' : ''}">${esc(o.status || '-')}</span></td>
        <td class="num">${o.rounds_remaining ?? '-'}</td>
      </tr>
    `;
  }).join('');
}
