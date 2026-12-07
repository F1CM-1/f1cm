/* ============ SEASON LIFECYCLE & DATA LOADER ============ */
async function runEndOfSeason() {
  if (!sb || !currentSeason) return;
  const ok = await pageConfirm(`Proses akhir musim untuk ${currentSeason.season_name} dan lanjut ke musim berikutnya?`);
  if (!ok) return;

  const btn = document.getElementById('eos-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'MEMPROSES AKHIR MUSIM...';
  }

  try {
    const { error: eosErr } = await sb.rpc('process_end_of_season', {
      p_season_id: currentSeason.season_id
    });
    if (eosErr) throw eosErr;

    try {
      await sb.rpc('ai_run_end_of_season', { p_season_id: currentSeason.season_id });
    } catch (_) {}

    const { error: nextErr } = await sb.rpc('start_next_season');
    if (nextErr) throw nextErr;

    if (typeof ensureAllSeatsFilled === 'function') {
      await ensureAllSeatsFilled();
    }

    if (managerProfile && managerProfile.contractEndSeason) {
      const nextNum = Number(currentSeason.season_id || 1) + 1;
      if (nextNum > Number(managerProfile.contractEndSeason)) {
        showToast('Kontrak manajermu telah berakhir! Silakan perpanjang atau pilih tim baru.', false);
      }
    }

    showToast('Musim baru telah dimulai!');
    await initApp();
  } catch (err) {
    showError('Gagal memproses akhir musim: ' + (err.message || err));
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Proses Akhir Musim & Aktifkan Musim Berikutnya';
    }
  }
}

async function initApp(opts = {}) {
  if (!sb && typeof initSupabaseClient === 'function') initSupabaseClient();
  if (!sb) return;

  showError('');
  try {
    const [seasonsRes, teamsRes, driversRes, transfersRes, newsRes, financeRes, offersRes] = await Promise.all([
      sb.from('seasons').select('*').order('season_id', { ascending: true }),
      sb.from('teams').select('*').order('tier', { ascending: true }).order('team_name', { ascending: true }),
      sb.from('drivers').select('*').order('speed', { ascending: false }),
      sb.from('transfers').select('*').order('transfer_id', { ascending: false }).limit(100),
      sb.from('news_feed').select('*').order('news_id', { ascending: false }).limit(80),
      sb.from('finance_ledger').select('*').order('ledger_id', { ascending: false }).limit(120),
      sb.from('contract_offers').select('*').order('offer_id', { ascending: false }).limit(60)
    ]);

    if (seasonsRes.error) throw seasonsRes.error;
    allSeasons = seasonsRes.data || [];
    allTeams = teamsRes.data || [];
    allDrivers = driversRes.data || [];
    allTransfers = transfersRes.data || [];
    allNews = newsRes.data || [];
    allFinance = financeRes.data || [];
    allOffers = offersRes.data || [];

    currentSeason = allSeasons.find(s => s.status === 'Active') || allSeasons[allSeasons.length - 1] || null;

    if (currentSeason) {
      const racesRes = await sb.from('races')
        .select('*, race_entries(*)')
        .eq('season_id', currentSeason.season_id)
        .order('round_number', { ascending: true });
      if (racesRes.error) throw racesRes.error;
      allRaces = racesRes.data || [];
    } else {
      allRaces = [];
    }

    const badge = document.getElementById('season-badge');
    if (badge) badge.textContent = currentSeason ? `${currentSeason.season_name} (${currentSeason.status})` : 'Offline';

    if (managerProfile?.teamId && allTeams.some(t => Number(t.team_id) === Number(managerProfile.teamId))) {
      myTeamId = Number(managerProfile.teamId);
    } else if (!myTeamId && allTeams.length) {
      myTeamId = Number(allTeams[0].team_id);
    }

    if (opts.openLobby) {
      if (typeof renderMainMenu === 'function') renderMainMenu();
      document.getElementById('main-menu')?.classList.add('on');
      document.body.className = 'main-menu-open';
      return;
    }

    renderAllViews();
  } catch (err) {
    const msg = 'DB Error: ' + (err.message || err);
    showError(msg);
    const sbBar = document.getElementById('mm-status-bar');
    if (sbBar) sbBar.textContent = msg;
  }
}

function renderAllViews() {
  if (typeof updateDrawerProfile === 'function') updateDrawerProfile();
  if (typeof renderTeamSelector === 'function') renderTeamSelector();
  if (typeof renderHomeHero === 'function') renderHomeHero();
  if (typeof renderCalendar === 'function') renderCalendar();
  if (typeof renderStandings === 'function') renderStandings();
  if (typeof renderMarketDriversList === 'function') renderMarketDriversList();
  if (typeof renderOffersTable === 'function') renderOffersTable();
  if (typeof renderSponsorsFinance === 'function') renderSponsorsFinance();
  if (typeof refreshInboxBadge === 'function') refreshInboxBadge();
  if (typeof updateSettingsAuthCard === 'function') updateSettingsAuthCard();
}
