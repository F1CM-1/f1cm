/* ============ RACE SESSION PROCESSING & SEASON RESET ============ */
function validateSessionTransition(race, isQuali) {
  const status = String(race?.status || 'Upcoming');
  if (!isQuali && status === 'Completed') {
    return 'Race ini sudah berstatus Completed dan tidak dapat diproses ulang.';
  }
  if (!isQuali && status !== 'Quali Done') {
    return 'Selesaikan sesi Kualifikasi terlebih dahulu sebelum menyimpan hasil Race.';
  }
  return null;
}

async function saveSessionResults() {
  if (!sb || !currentSessionRace || !currentSessionType) return;
  if (sessionOrder.length < 20) {
    showToast(`Urutkan seluruh 20 pembalap terlebih dahulu (${sessionOrder.length}/20).`, false);
    return;
  }

  const isQuali = currentSessionType === 'Quali';
  const transitionErr = validateSessionTransition(currentSessionRace, isQuali);
  if (transitionErr) {
    showToast(transitionErr, false);
    return;
  }

  const btn = document.getElementById('sm-save-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'MENYIMPAN HASIL...';
  }

  try {
    const raceId = currentSessionRace.race_id;

    if (isQuali) {
      const qualiRows = sessionOrder.map((item, i) => ({
        race_id: raceId,
        driver_id: item.driver_id,
        team_id: item.team_id,
        quali_position: i + 1
      }));

      const { error: qualiUpsertErr } = await sb
        .from('race_entries')
        .upsert(qualiRows, { onConflict: 'race_id,driver_id' });

      if (qualiUpsertErr) {
        throw new Error(`Gagal menyimpan hasil kualifikasi: ${qualiUpsertErr.message}`);
      }

      const { error: raceStatusErr } = await sb
        .from('races')
        .update({ status: 'Quali Done' })
        .eq('race_id', raceId);

      if (raceStatusErr) {
        throw new Error(`Hasil kualifikasi tersimpan, tetapi gagal memperbarui status seri: ${raceStatusErr.message}`);
      }

      showToast(`Hasil Kualifikasi ${currentSessionRace.race_name || ''} tersimpan!`, true);
    } else {
      const payload = sessionOrder.map((item, idx) => ({
        driver_id: item.driver_id,
        team_id: item.team_id,
        finish_position: idx + 1,
        is_dnf: !!item.is_dnf,
        fastest_lap: !!item.fastest_lap
      }));

      const { error: rpcErr } = await sb.rpc('process_race_round', {
        p_race_id: raceId,
        p_results: payload
      });

      if (rpcErr) {
        const f1Pts = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
        const f2Pts = [15, 12, 10, 8, 6, 5, 4, 3, 2, 1];
        const fallbackRows = [];
        let activePos = 0;

        for (let i = 0; i < sessionOrder.length; i++) {
          const item = sessionOrder[i];
          const isDnf = !!item.is_dnf;
          const pos = isDnf ? null : ++activePos;
          const team = allTeams.find(t => Number(t.team_id) === Number(item.team_id));
          const tablePts = (team?.tier === 2) ? f2Pts : f1Pts;
          let pts = (!isDnf && pos && pos <= 10) ? tablePts[pos - 1] : 0;
          if (item.fastest_lap && !isDnf && pos && pos <= 10) pts += 1;

          fallbackRows.push({
            race_id: raceId,
            driver_id: item.driver_id,
            team_id: item.team_id,
            finish_position: pos,
            is_dnf: isDnf,
            fastest_lap: !isDnf && !!item.fastest_lap,
            points_earned: pts
          });
        }

        const { error: fbUpsertErr } = await sb
          .from('race_entries')
          .upsert(fallbackRows, { onConflict: 'race_id,driver_id' });

        if (fbUpsertErr) {
          throw new Error(`RPC gagal (${rpcErr.message}) dan fallback upsert gagal: ${fbUpsertErr.message}`);
        }

        const { error: doneErr } = await sb
          .from('races')
          .update({ status: 'Completed' })
          .eq('race_id', raceId);

        if (doneErr) {
          throw new Error(`Hasil tersimpan, tetapi gagal menandai seri Completed: ${doneErr.message}`);
        }

        if (currentSeason) {
          const { error: newsErr } = await sb.from('news_feed').insert({
            season_id: currentSeason.season_id,
            headline: `Balapan ${currentSessionRace.race_name || ''} selesai! Pemenang: ${sessionOrder[0]?.driver_name || '-'}.`,
            category: 'Race'
          });
          if (newsErr) {
            console.warn('Gagal menambahkan berita hasil balapan:', newsErr.message);
          }
        }
      }

      if (typeof runBotAiTurn === 'function') {
        await runBotAiTurn(Number(currentSessionRace.round_number || 1));
      }

      showToast(`Hasil Race ${currentSessionRace.race_name || ''} diproses!`, true);
    }

    if (typeof closeSessionModal === 'function') closeSessionModal();
    if (typeof initApp === 'function') await initApp();
  } catch (err) {
    if (typeof showError === 'function') {
      showError('Gagal menyimpan hasil sesi: ' + (err?.message || err));
    } else {
      showToast('Gagal menyimpan hasil sesi: ' + (err?.message || err), false);
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = isQuali ? 'SIMPAN HASIL KUALIFIKASI' : 'SIMPAN HASIL RACE';
    }
  }
}

async function resetCurrentSeason() {
  if (!sb || !currentSeason) return;
  const ok = await pageConfirm(`Reset seluruh hasil balapan pada ${currentSeason.season_name || 'musim ini'} ke awal?`);
  if (!ok) return;

  try {
    const raceIds = (allRaces || []).map(r => r.race_id);
    if (raceIds.length) {
      const { error: delErr } = await sb.from('race_entries').delete().in('race_id', raceIds);
      if (delErr) {
        throw new Error(`Gagal menghapus data race_entries: ${delErr.message}`);
      }

      const { error: updErr } = await sb.from('races').update({ status: 'Upcoming' }).in('race_id', raceIds);
      if (updErr) {
        throw new Error(`Gagal mengembalikan status seri ke Upcoming: ${updErr.message}`);
      }
    }

    showToast(`${currentSeason.season_name || 'Musim'} berhasil di-reset ke awal.`, true);
    if (typeof initApp === 'function') await initApp();
  } catch (err) {
    if (typeof showError === 'function') {
      showError('Gagal mereset musim: ' + (err?.message || err));
    } else {
      showToast('Gagal mereset musim: ' + (err?.message || err), false);
    }
  }
}
