/* ============ MANAGER ONBOARDING & CONTRACT SIGNING ============ */
function openOnboarding(renewalOnly = false) {
  const defaultTeam = allTeams[0];
  obDraft = {
    teamId: managerProfile?.teamId || defaultTeam?.team_id || null,
    years: 2,
    avatar: managerProfile?.avatar || MGR_AVATARS[0],
    color: managerProfile?.color || MGR_COLORS[0],
    nation: managerProfile?.nation || MGR_NATIONS[0],
    age: managerProfile?.age || 30,
    bg: managerProfile?.bg || MGR_BGS[0].id,
    style: managerProfile?.style || MGR_STYLES[0],
    motto: managerProfile?.motto || ''
  };

  const nameInp = document.getElementById('ob-name');
  if (nameInp) nameInp.value = managerProfile?.name || emailToUser(currentUser?.email) || '';
  const mottoInp = document.getElementById('ob-motto');
  if (mottoInp) mottoInp.value = obDraft.motto;

  document.getElementById('ob-badge').textContent = renewalOnly ? 'Kontrak Baru' : 'Karier Baru';
  document.getElementById('ob-title').innerHTML = renewalOnly ? 'TANDA TANGAN <em>KONTRAK</em>' : 'PROFIL <em>MANAJER</em>';
  document.getElementById('ob-char').style.display = renewalOnly ? 'none' : 'block';

  renderOnboardingControls();
  renderObPreview();
  document.getElementById('onboard')?.classList.add('on');
  document.body.className = 'onboarding';
}

function cancelOnboardingToMenu() {
  document.getElementById('onboard')?.classList.remove('on');
  returnToMainMenu();
}

function pickObField(key, val) {
  obDraft[key] = val;
  renderOnboardingControls();
  renderObPreview();
}

function renderOnboardingControls() {
  const avBox = document.getElementById('ob-avatars');
  if (avBox) {
    avBox.innerHTML = MGR_AVATARS.map(ic =>
      `<button type="button" class="ob-ic ${obDraft.avatar === ic ? 'sel' : ''}" onclick="pickObField('avatar', '${ic}')">${ic}</button>`
    ).join('');
  }

  const colBox = document.getElementById('ob-colors');
  if (colBox) {
    colBox.innerHTML = MGR_COLORS.map(c =>
      `<button type="button" class="ob-sw ${obDraft.color === c ? 'sel' : ''}" style="background:${c};" onclick="pickObField('color', '${c}')"></button>`
    ).join('');
  }

  const natSel = document.getElementById('ob-nation');
  if (natSel) {
    natSel.innerHTML = MGR_NATIONS.map(n =>
      `<option value="${n}" ${obDraft.nation === n ? 'selected' : ''}>${n}</option>`
    ).join('');
  }

  const ageSel = document.getElementById('ob-age');
  if (ageSel) {
    const ages = [];
    for (let a = 24; a <= 65; a++) ages.push(a);
    ageSel.innerHTML = ages.map(a =>
      `<option value="${a}" ${Number(obDraft.age) === a ? 'selected' : ''}>${a} Tahun</option>`
    ).join('');
  }

  const bgBox = document.getElementById('ob-bg');
  if (bgBox) {
    bgBox.innerHTML = MGR_BGS.map(b => `
      <button type="button" class="ob-opt ${obDraft.bg === b.id ? 'sel' : ''}" onclick="pickObField('bg', '${b.id}')">
        <b>${esc(b.id)}</b>
        <small>${esc(b.d)}</small>
      </button>
    `).join('');
  }

  const stBox = document.getElementById('ob-style');
  if (stBox) {
    stBox.innerHTML = MGR_STYLES.map(s =>
      `<button type="button" class="ob-chip ${obDraft.style === s ? 'sel' : ''}" onclick="pickObField('style', '${s}')">${esc(s)}</button>`
    ).join('');
  }

  const yrBox = document.getElementById('ob-years');
  if (yrBox) {
    yrBox.innerHTML = [1, 2, 3, 4].map(y =>
      `<button type="button" class="${Number(obDraft.years) === y ? 'on' : ''}" onclick="pickObField('years', ${y})">${y} Musim</button>`
    ).join('');
  }

  const tmBox = document.getElementById('ob-teams');
  if (tmBox) {
    tmBox.innerHTML = allTeams.map(t => {
      const vis = getTeamVisual(t.team_name);
      const sel = Number(obDraft.teamId) === Number(t.team_id);
      return `
        <button type="button" class="ob-team ${sel ? 'sel' : ''}" style="--tc:${vis.accent};" onclick="pickObField('teamId', ${t.team_id})">
          <b>${esc(t.team_name)}</b>
          <small>Tier ${t.tier} • Power ${t.car_power || 1}/10</small>
        </button>
      `;
    }).join('');
  }
}

function renderObPreview() {
  const prev = document.getElementById('ob-prev');
  if (!prev) return;
  const name = (document.getElementById('ob-name')?.value || '').trim() || 'Nama Manajer';
  const team = allTeams.find(t => Number(t.team_id) === Number(obDraft.teamId));
  prev.innerHTML = `
    <div class="ob-av" style="--ac:${obDraft.color};">${obDraft.avatar}</div>
    <div style="min-width:0; flex:1;">
      <b>${obEsc(name)}</b>
      <small>${obEsc(obDraft.nation)} • ${obDraft.age} th • ${obEsc(obDraft.bg)}</small>
      <i>${team ? `${obEsc(team.team_name)} (${obDraft.years} Musim)` : 'Pilih tim konstruktor'}</i>
    </div>
  `;
}

async function saveManagerProfile() {
  const errEl = document.getElementById('ob-error');
  if (errEl) errEl.textContent = '';

  const name = (document.getElementById('ob-name')?.value || '').trim();
  if (!name) {
    if (errEl) errEl.textContent = 'Nama manajer wajib diisi.';
    return;
  }
  if (!obDraft.teamId) {
    if (errEl) errEl.textContent = 'Pilih salah satu tim konstruktor.';
    return;
  }

  const startS = Number(currentSeason?.season_id || currentSeason?.year_number || 1);
  const prof = {
    name,
    avatar: obDraft.avatar,
    color: obDraft.color,
    nation: obDraft.nation,
    age: obDraft.age,
    bg: obDraft.bg,
    style: obDraft.style,
    motto: (document.getElementById('ob-motto')?.value || '').trim(),
    teamId: Number(obDraft.teamId),
    contractStartSeason: startS,
    contractEndSeason: startS + Number(obDraft.years) - 1
  };

  saveManagerProfileToLocal(prof);
  await syncManagerProfileToCloud(prof);

  myTeamId = prof.teamId;
  careerSaveActive = true;
  document.getElementById('onboard')?.classList.remove('on');
  document.body.className = '';
  renderAllViews();
  switchTab('teams-drivers', document.getElementById('nav-btn-teams-drivers'));
  showToast('Kontrak resmi ditandatangani bersama tim!');
}
