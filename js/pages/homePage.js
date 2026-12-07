/* ============ HOME PAGE & CAREER PROFILE SUBPANEL ============ */
function renderCareerProfileSubpanel() {
  const box = document.getElementById('career-profile-content');
  if (!box) return;
  const team = allTeams.find(t => Number(t.team_id) === Number(myTeamId));
  if (!managerProfile) {
    box.innerHTML = '<div class="card" style="color:var(--mut);">Profil manajer belum tersedia.</div>';
    return;
  }

  box.innerHTML = `
    <div class="card">
      <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
        <div class="ob-av" style="--ac:${managerProfile.color || 'var(--accent)'};">${managerProfile.avatar || '🏎️'}</div>
        <div style="min-width:0; flex:1;">
          <h3 style="font:800 22px/1.1 var(--fd); text-transform:uppercase;">${esc(managerProfile.name)}</h3>
          <div style="font-size:12px; color:var(--mut); margin-top:2px;">${esc(managerProfile.nation || '-')} • ${managerProfile.age || 30} Tahun</div>
          ${managerProfile.motto ? `<div style="font-size:12px; color:var(--good); margin-top:3px;">"${esc(managerProfile.motto)}"</div>` : ''}
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:7px; font-size:12.5px; border-top:1px solid var(--line); padding-top:10px;">
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--mut);">Tim Aktif</span><b>${esc(team?.team_name || '-')}</b></div>
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--mut);">Durasi Kontrak</span><b>Season ${managerProfile.contractStartSeason} - Season ${managerProfile.contractEndSeason}</b></div>
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--mut);">Latar Belakang</span><b>${esc(managerProfile.bg || '-')}</b></div>
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--mut);">Gaya Kepemimpinan</span><b>${esc(managerProfile.style || '-')}</b></div>
      </div>
    </div>
  `;
}
