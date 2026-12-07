/* ============ INBOX (KOTAK MASUK) SUBPANEL ============ */
function openInboxPanel() {
  inboxFilter = 'all';
  document.querySelectorAll('#sub-inbox .fpill').forEach((b, i) => b.classList.toggle('on', i === 0));
  openMenuSubpanel('sub-inbox');
  markAllInboxRead();
}

function setInboxFilter(filter, btnEl) {
  inboxFilter = filter;
  document.querySelectorAll('#sub-inbox .fpill').forEach(b => b.classList.remove('on'));
  if (btnEl) btnEl.classList.add('on');
  renderInboxList();
}

function renderInboxList() {
  const items = buildInboxItems();
  const readSet = getReadInboxIds();
  const filtered = inboxFilter === 'all' ? items : items.filter(i => i.type === inboxFilter);

  const badge = document.getElementById('inbox-total-badge');
  if (badge) badge.textContent = `${filtered.length} Pesan`;

  const container = document.getElementById('inbox-list-container');
  if (!container) return;

  if (!filtered.length) {
    container.innerHTML = '<div class="card" style="text-align:center; color:var(--mut);">Belum ada pesan pada kategori ini.</div>';
    return;
  }

  const tagMap = {
    news: { label: 'BERITA', border: 'var(--good)' },
    lineup: { label: 'LINE-UP', border: 'var(--blue)' },
    upgrade: { label: 'UPGRADE', border: 'var(--purple)' }
  };

  container.innerHTML = filtered.slice(0, 60).map(item => {
    const meta = tagMap[item.type] || tagMap.news;
    const isUnread = !readSet.has(item.id);
    const sObj = allSeasons.find(s => Number(s.season_id) === Number(item.season_id));
    return `
      <div class="inbox-card ${isUnread ? 'unread' : ''}" style="border-left-color:${meta.border};">
        <div class="inbox-card-top">
          <span class="inbox-tag ${item.type}">${meta.label}</span>
          <span style="font-size:11px; color:var(--mut);">${esc(sObj?.season_name || '')}</span>
        </div>
        <div class="inbox-msg">${esc(item.text)}</div>
      </div>
    `;
  }).join('');
}
