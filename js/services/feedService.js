/* ============ INBOX & PADDOCK FEED CLASSIFIER ============ */
function classifyInboxItem(headline, category) {
  const cat = String(category || '').toLowerCase();
  const txt = String(headline || '').toLowerCase();
  if (cat.includes('upgrade') || txt.includes('upgrade') || txt.includes('car power') || txt.includes('r&d') || txt.includes('level up')) {
    return 'upgrade';
  }
  if (cat.includes('line') || cat.includes('transfer') || cat.includes('contract') || txt.includes('kursi') || txt.includes('kontrak') || txt.includes('rekrut') || txt.includes('transfer')) {
    return 'lineup';
  }
  return 'news';
}

function buildInboxItems() {
  const items = [];
  for (const n of allNews) {
    const type = classifyInboxItem(n.headline, n.category);
    items.push({
      id: `news-${n.news_id}`,
      type,
      season_id: n.season_id,
      text: n.headline,
      unread: false
    });
  }
  for (const t of allTransfers) {
    const drv = allDrivers.find(d => Number(d.driver_id) === Number(t.driver_id));
    const toTeam = allTeams.find(tm => Number(tm.team_id) === Number(t.to_team_id));
    items.push({
      id: `trf-${t.transfer_id}`,
      type: 'lineup',
      season_id: t.season_id,
      text: `${drv?.driver_name || 'Pembalap'} bergabung dengan ${toTeam?.team_name || 'Tim'} (${t.transfer_type || 'Transfer'}).`,
      unread: false
    });
  }
  inboxItemsCache = items;
  return items;
}

function getInboxReadKey() {
  return `f1m_inbox_read_${currentUser?.id || 'guest'}`;
}

function getReadInboxIds() {
  try {
    return new Set(JSON.parse(lsGet(getInboxReadKey()) || '[]'));
  } catch (_) {
    return new Set();
  }
}

function markAllInboxRead() {
  const ids = inboxItemsCache.map(i => i.id);
  lsSet(getInboxReadKey(), JSON.stringify(ids.slice(0, 200)));
  refreshInboxBadge();
}

function refreshInboxBadge() {
  const items = buildInboxItems();
  const readSet = getReadInboxIds();
  const hasUnread = items.some(i => !readSet.has(i.id));
  const dot = document.getElementById('inbox-dot');
  if (dot) dot.style.display = hasUnread ? 'block' : 'none';
}
