/* ============ AUTONOMOUS AI BOT ENGINE (UPGRADE, TRANSFERS & SEATS) ============ */
function getBotArchetype(team) {
  const rep = Number(team?.reputation || 50);
  if (rep >= 80) return 'Title Contender';
  if (rep >= 60) return 'Upper Midfield';
  if (rep >= 40) return 'Developer';
  return 'Backmarker';
}

function evaluateDriverBotDecision(driver, targetTeam, offeredSalary) {
  const curSalary = Number(driver.salary || 500000);
  const salaryRatio = offeredSalary / Math.max(curSalary, 250000);
  const repDiff = Number(targetTeam.reputation || 50) - (driver.team_id ? 50 : 30);
  const score = (salaryRatio * 45) + (repDiff * 0.6) + (Math.random() * 20);
  return score >= 52;
}

async function simulateBotUpgradeDecision(team) {
  if (!sb || !team) return null;
  const power = Number(team.car_power || 1);
  if (power >= 10) return null;
  const cost = power * 2500000;
  const budget = Number(team.budget || 0);
  if (budget - cost < BOT_FINANCE.minBuffer) return null;
  if (Math.random() > 0.42) return null;

  const newPower = Math.min(10, power + 1);
  const newBudget = budget - cost;
  const { error } = await sb.from('teams').update({ car_power: newPower, budget: newBudget }).eq('team_id', team.team_id);
  if (error) return null;

  team.car_power = newPower;
  team.budget = newBudget;

  if (currentSeason) {
    await sb.from('finance_ledger').insert({
      season_id: currentSeason.season_id,
      team_id: team.team_id,
      category: 'R&D Car Upgrade',
      entry_type: 'Expense',
      amount: cost
    });
    await sb.from('news_feed').insert({
      season_id: currentSeason.season_id,
      headline: `[R&D] ${team.team_name} merilis paket aero baru (Car Power naik ke ${newPower}/10).`,
      category: 'Upgrade'
    });
  }
  return newPower;
}

async function ensureAllSeatsFilled() {
  if (!sb || !allTeams.length) return;
  const activeDrivers = allDrivers.filter(d => !d.is_retired);
  const freeAgents = activeDrivers
    .filter(d => !d.team_id)
    .sort((a, b) => Number(b.speed || 1) - Number(a.speed || 1));

  for (const team of allTeams) {
    const roster = activeDrivers.filter(d => Number(d.team_id) === Number(team.team_id));
    for (const seat of [1, 2]) {
      if (roster.some(d => Number(d.seat_number) === seat)) continue;
      let candidate = freeAgents.shift();
      if (!candidate) {
        const regenName = generateRegenName(allDrivers.map(d => d.driver_name));
        const { data: inserted } = await sb.from('drivers').insert({
          driver_name: regenName,
          age: 18 + Math.floor(Math.random() * 4),
          speed: team.tier === 1 ? 4 : 2,
          risk: 2,
          morale: 80,
          salary: team.tier === 1 ? 800000 : 350000,
          contract_years: 2,
          team_id: team.team_id,
          seat_number: seat,
          is_regen: true,
          is_retired: false,
          xp: 0,
          training_focus: 'Balanced'
        }).select().single();
        if (inserted) {
          allDrivers.push(inserted);
          activeDrivers.push(inserted);
          roster.push(inserted);
          if (currentSeason) {
            await sb.from('news_feed').insert({
              season_id: currentSeason.season_id,
              headline: `[LINE-UP] ${team.team_name} mempromosikan akademi ${inserted.driver_name} ke Kursi ${seat}.`,
              category: 'Line-up'
            });
          }
        }
        continue;
      }

      const { error } = await sb.from('drivers').update({
        team_id: team.team_id,
        seat_number: seat,
        contract_years: 2
      }).eq('driver_id', candidate.driver_id);

      if (!error) {
        candidate.team_id = team.team_id;
        candidate.seat_number = seat;
        candidate.contract_years = 2;
        roster.push(candidate);
        if (currentSeason) {
          await sb.from('news_feed').insert({
            season_id: currentSeason.season_id,
            headline: `[TRANSFER] ${candidate.driver_name} resmi mengisi Kursi ${seat} di ${team.team_name}.`,
            category: 'Transfer'
          });
        }
      }
    }
  }
}

async function runBotAiTurn(roundNumber) {
  if (!sb || !currentSeason) return;
  for (const team of allTeams) {
    if (Number(team.team_id) === Number(myTeamId)) continue;
    await simulateBotUpgradeDecision(team);
  }
  if (roundNumber % 4 === 0) {
    await ensureAllSeatsFilled();
  }
}
