/* ============ TAP-TO-ORDER SESSION SHEET (QUALI & RACE) ============ */
function openSessionModal(raceId, type) {
  const race = allRaces.find(r => Number(r.race_id) === Number(raceId));
  if (!race) return;

  currentSessionRace = race;
  currentSessionType = type;
  expandedRowIdx = -1;

  const isQuali = type === 'Quali';
  document.getElementById('sm-title').textContent = `R${race.round_number} • ${race.race_name}`;
  document.getElementById('sm-sub').textContent = `${isQuali ? 'Sesi Kualifikasi' : 'Sesi Balapan Utama'} • ${race.circuit_name || ''}`;
  document.getElementById('sm-window-badge').textContent = type.toUpperCase();
  document.getElementById('sm-instruction').textContent = isQuali ? 'KETUK SESUAI GRID START' : 'KETUK SESUAI URUTAN FINIS';
  document.getElementById('sm-order-hint').style.display = isQuali ? 'none' : 'inline';

  const entries = (race.race_entries || []).slice();
  const fieldDrivers = getEligibleSessionDrivers();

  sessionOrder = [];
  if (isQuali) {
    const sorted = entries.filter(e => e.quali_position != null).sort((a, b) => a.quali_position - b.quali_position);
    for (const e of sorted) {
      const drv = fieldDrivers.find(d => Number(d.driver_id) === Number(e.driver_id));
      if (drv) sessionOrder.push({ ...drv, is_dnf: false, fastest_lap: false });
    }
  } else {
    const sorted = entries.filter(e => e.finish_position != null).sort((a, b) => a.finish_position - b.finish_position);
    for (const e of sorted) {
      const drv = fieldDrivers.find(d => Number(d.driver_id) === Number(e.driver_id));
      if (drv) sessionOrder.push({ ...drv, is_dnf: !!e.is_dnf, fastest_lap: !!e.fastest_lap });
    }
  }

  renderSessionSheet();
  document.getElementById('session-modal')?.classList.add('on');
}

function closeSessionModal() {
  document.getElementById('session-modal')?.classList.remove('on');
  currentSessionRace = null;
  currentSessionType = null;
}

function getEligibleSessionDrivers() {
  const f1Teams = allTeams.filter(t => Number(t.tier) === 1);
  const f1TeamIds = new Set(f1Teams.map(t => Number(t.team_id)));
  let list = allDrivers.filter(d => !d.is_retired && f1TeamIds.has(Number(d.team_id)));
  if (list.length < 20) {
    const extra = allDrivers.filter(d => !d.is_retired && !f1TeamIds.has(Number(d.team_id)));
    list = list.concat(extra).slice(0, 20);
  }
  return list.slice(0, 20);
}

function tapDriverToOrder(driverId) {
  if (sessionOrder.some(d => Number(d.driver_id) === Number(driverId))) return;
  const drv = getEligibleSessionDrivers().find(d => Number(d.driver_id) === Number(driverId));
  if (!drv) return;
  sessionOrder.push({ ...drv, is_dnf: false, fastest_lap: false });
  renderSessionSheet();
}

function moveOrderRow(idx, dir) {
  const target = idx + dir;
  if (target < 0 || target >= sessionOrder.length) return;
  const tmp = sessionOrder[idx];
  sessionOrder[idx] = sessionOrder[target];
  sessionOrder[target] = tmp;
  expandedRowIdx = target;
  renderSessionSheet();
}

function toggleOrderDnf(idx) {
  if (!sessionOrder[idx]) return;
  sessionOrder[idx].is_dnf = !sessionOrder[idx].is_dnf;
  if (sessionOrder[idx].is_dnf) sessionOrder[idx].fastest_lap = false;
  renderSessionSheet();
}

function toggleOrderFl(idx) {
  if (!sessionOrder[idx] || sessionOrder[idx].is_dnf) return;
  const nextVal = !sessionOrder[idx].fastest_lap;
  sessionOrder.forEach(item => { item.fastest_lap = false; });
  sessionOrder[idx].fastest_lap = nextVal;
  renderSessionSheet();
}

function removeOrderRow(idx) {
  sessionOrder.splice(idx, 1);
  expandedRowIdx = -1;
  renderSessionSheet();
}

function resetSessionOrder() {
  sessionOrder = [];
  expandedRowIdx = -1;
  renderSessionSheet();
}

function renderSessionSheet() {
  const total = 20;
  const placed = sessionOrder.length;
  const rem = Math.max(0, total - placed);

  document.getElementById('sm-remaining').textContent = `${rem} SISA`;
  document.getElementById('sm-prog-bar').style.width = `${Math.round((placed / total) * 100)}%`;

  const saveBtn = document.getElementById('sm-save-btn');
  if (saveBtn) {
    saveBtn.disabled = placed < total;
    saveBtn.textContent = placed < total ? `URUTKAN ${rem} PEMBALAP LAGI` : 'SIMPAN HASIL SESI';
  }

  const usedIds = new Set(sessionOrder.map(d => Number(d.driver_id)));
  const eligible = getEligibleSessionDrivers();
  const f1Teams = allTeams.filter(t => Number(t.tier) === 1);

  const gridEl = document.getElementById('sm-team-grid');
  if (gridEl) {
    gridEl.innerHTML = f1Teams.map(team => {
      const vis = getTeamVisual(team.team_name);
      const tf = contrastFg(vis.bg);
      const seats = eligible.filter(d => Number(d.team_id) === Number(team.team_id))
        .sort((a, b) => Number(a.seat_number || 9) - Number(b.seat_number || 9));
      const d1 = seats[0];
      const d2 = seats[1];
      const isMe = Number(team.team_id) === Number(myTeamId);

      const pillHtml = (drv) => {
        if (!drv) return '<button type="button" class="tp empty" disabled>-</button>';
        const used = usedIds.has(Number(drv.driver_id));
        const posIdx = sessionOrder.findIndex(x => Number(x.driver_id) === Number(drv.driver_id));
        return `
          <button type="button" class="tp ${used ? 'used' : ''}" ${used ? 'disabled' : ''} onclick="tapDriverToOrder(${drv.driver_id})">
            <span>${getDriverCode(drv.driver_name)}</span>
            ${used ? `<small>P${posIdx + 1}</small>` : ''}
          </button>
        `;
      };

      return `
        <div class="tc ${isMe ? 'me' : ''}" style="--tc:${vis.bg}; --tf:${tf};">
          ${pillHtml(d1)}
          <span class="tm">${getTeamShortCode(team.team_name)}</span>
          ${pillHtml(d2)}
        </div>
      `;
    }).join('');
  }

  const isQuali = currentSessionType === 'Quali';
  const f1Pts = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
  const listEl = document.getElementById('sm-order-list');
  if (listEl) {
    if (!sessionOrder.length) {
      listEl.innerHTML = '<div style="text-align:center; color:var(--mut); padding:20px 10px; font-size:12.5px;">Ketuk kode pembalap di atas sesuai urutan hasil.</div>';
    } else {
      listEl.innerHTML = sessionOrder.map((item, idx) => {
        const pos = idx + 1;
        const team = allTeams.find(t => Number(t.team_id) === Number(item.team_id));
        const vis = getTeamVisual(team?.team_name);
        const isMe = Number(item.team_id) === Number(myTeamId);
        const isExp = expandedRowIdx === idx;
        let pts = (!isQuali && !item.is_dnf && pos <= 10) ? f1Pts[pos - 1] : 0;
        if (!isQuali && item.fastest_lap && !item.is_dnf && pos <= 10) pts += 1;

        const cls = [
          'or',
          pos === 1 ? 'p1' : pos === 2 ? 'p2' : pos === 3 ? 'p3' : '',
          !isQuali && pos <= 10 && !item.is_dnf ? 'pts-zone' : '',
          isMe ? 'me' : '',
          item.is_dnf ? 'isdnf' : '',
          isExp ? 'expanded' : ''
        ].filter(Boolean).join(' ');

        return `
          <div class="${cls}">
            <div class="orh" onclick="expandedRowIdx = (expandedRowIdx === ${idx} ? -1 : ${idx}); renderSessionSheet();">
              <div class="pos">${item.is_dnf ? 'NC' : pos}</div>
              <div class="bar" style="background:${vis.accent};"></div>
              <div class="nm">
                <b>${esc(item.driver_name)}</b>
                <small>${esc(team?.team_name || '-')}</small>
              </div>
              <div class="rt">
                ${item.is_dnf ? '<span class="tag dnf">DNF</span>' : ''}
                ${item.fastest_lap ? '<span class="tag fl">FL</span>' : ''}
                ${!isQuali ? `<span>${pts} <u>pts</u></span>` : ''}
              </div>
            </div>
            <div class="oact">
              <button type="button" onclick="moveOrderRow(${idx}, -1)" ${idx === 0 ? 'disabled' : ''}>NAIK</button>
              <button type="button" onclick="moveOrderRow(${idx}, 1)" ${idx === sessionOrder.length - 1 ? 'disabled' : ''}>TURUN</button>
              <button type="button" class="${item.is_dnf ? 'on dng' : ''}" onclick="toggleOrderDnf(${idx})" ${isQuali ? 'disabled' : ''}>DNF</button>
              <button type="button" class="${item.fastest_lap ? 'on' : ''}" onclick="toggleOrderFl(${idx})" ${isQuali || item.is_dnf ? 'disabled' : ''}>FL</button>
              <button type="button" class="dng" onclick="removeOrderRow(${idx})">HAPUS</button>
            </div>
          </div>
        `;
      }).join('');
    }
  }
}
