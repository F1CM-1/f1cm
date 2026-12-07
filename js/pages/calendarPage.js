/* ============ SEASON CALENDAR & PADDOCK NEWS PAGE ============ */
function renderCalendar() {
  const doneCount = allRaces.filter(r => r.status === 'Completed').length;
  const totalCount = allRaces.length;

  const badge = document.getElementById('calendar-progress-badge');
  if (badge) badge.textContent = `${doneCount} / ${totalCount} Selesai`;

  const eosCard = document.getElementById('eos-card');
  if (eosCard) {
    eosCard.style.display = (totalCount > 0 && doneCount >= totalCount) ? 'block' : 'none';
  }

  const nextRace = allRaces.find(r => r.status !== 'Completed');
  const listEl = document.getElementById('calendar-list');
  if (listEl) {
    if (!allRaces.length) {
      listEl.innerHTML = '<div class="card" style="text-align:center; color:var(--mut);">Kalender belum tersedia untuk musim ini.</div>';
    } else {
      listEl.innerHTML = allRaces.map(r => {
        const isDone = r.status === 'Completed';
        const isQualiDone = r.status === 'Quali Done';
        const isNext = nextRace && Number(nextRace.race_id) === Number(r.race_id);
        const winnerEntry = isDone
          ? (r.race_entries || []).find(e => Number(e.finish_position) === 1 && !e.is_dnf)
          : null;
        const winnerDrv = winnerEntry
          ? allDrivers.find(d => Number(d.driver_id) === Number(winnerEntry.driver_id))
          : null;

        return `
          <div class="cal ${isNext ? 'next' : ''} ${isDone ? 'done' : ''}">
            <div class="r">${r.round_number}</div>
            <div class="cal-info">
              <b>${esc(r.race_name)}</b>
              <small>${esc(r.circuit_name || '')} ${winnerDrv ? `• Pemenang: ${esc(winnerDrv.driver_name)}` : ''}</small>
            </div>
            <span class="chip ${isDone ? 'go' : isNext ? 'nx' : ''}">${isDone ? 'SELESAI' : isQualiDone ? 'QUALI OK' : 'UPCOMING'}</span>
            <div class="cal-actions">
              <button type="button" class="cal-session ${isQualiDone || isDone ? 'done' : isNext ? 'ready' : ''}" onclick="openSessionModal(${r.race_id}, 'Quali')">
                ${isQualiDone || isDone ? '✓ Kualifikasi' : 'Input Quali'}
              </button>
              <button type="button" class="cal-session ${isDone ? 'done' : isQualiDone ? 'ready' : ''}" onclick="openSessionModal(${r.race_id}, 'Race')">
                ${isDone ? '✓ Balapan' : 'Input Race'}
              </button>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  const newsEl = document.getElementById('news-feed-list');
  if (newsEl) {
    const seasonNews = currentSeason
      ? allNews.filter(n => Number(n.season_id) === Number(currentSeason.season_id))
      : allNews;
    if (!seasonNews.length) {
      newsEl.innerHTML = '<div style="font-size:12px; color:var(--mut);">Belum ada berita paddock pada musim ini.</div>';
    } else {
      newsEl.innerHTML = seasonNews.slice(0, 12).map(n => `
        <div class="news-item" style="border-left-color:var(--accent);">
          <div class="news-msg">${esc(n.headline)}</div>
        </div>
      `).join('');
    }
  }
}
