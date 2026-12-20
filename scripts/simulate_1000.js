#!/usr/bin/env node
'use strict';

const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const NUM_LIVES = Number(process.argv[2]) || 1000;
const MAX_YEARS_PER_LIFE = 120;

// Minimal headless browser globals
const memoryStorage = {};
global.window = {};
global.document = { documentElement: {} };
global.localStorage = {
  getItem: (k) => (Object.prototype.hasOwnProperty.call(memoryStorage, k) ? memoryStorage[k] : null),
  setItem: (k, v) => { memoryStorage[k] = String(v); },
  removeItem: (k) => { delete memoryStorage[k]; }
};

for (const mod of [
  'i18n',
  'careers',
  'nobility',
  'estates',
  'governance',
  'chronicle',
  'world',
  'state',
  'events',
  'actions'
]) {
  require(path.join(ROOT, 'js', `${mod}.js`));
}

const App = global.window.AshAndCrown;
const { gameStore } = App.state;
const {
  EVENTS,
  shouldTriggerYearlyEvent,
  pickRandomEvent,
  getAnnualPassiveChanges
} = App.events;
const {
  CAREER_TRACKS,
  getEligibleEducationTracks,
  getCurrentRankDef
} = App.careers;
const { YEARLY_ACTIONS } = App.actions;

// Disable localStorage writes during bulk simulation for speed
gameStore.save = () => {};

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Metrics
const ages = [];
const deathCauses = {};
const eventCounts = {};
for (const evt of EVENTS) {
  eventCounts[evt.id] = 0;
}

// Profession income tracking:
// grossWageGold: exact prorated monthly wage earned while holding that rank
// netGoldDelta: actual gold change while holding that rank (wages + events - expenses)
// monthsWorked: total months held
// livesHeld: how many distinct lives held this rank at least once
const professionStats = {};
function ensureProfStat(rankId) {
  if (!professionStats[rankId]) {
    professionStats[rankId] = {
      rankId,
      monthsWorked: 0,
      grossWageGold: 0,
      netGoldDelta: 0,
      livesHeld: 0
    };
  }
  return professionStats[rankId];
}

let totalEventsTriggered = 0;

for (let life = 0; life < NUM_LIVES; life += 1) {
  gameStore.reset('historical');
  const seenRanksThisLife = new Set();

  for (let y = 0; y < MAX_YEARS_PER_LIFE; y += 1) {
    const state = gameStore.getState();
    if (!state.alive) break;

    const c = state.character;

    // Random player agency: Education (6-17)
    if (c.age >= 6 && c.age <= 17 && !c.education.activeId) {
      const tracks = getEligibleEducationTracks(state);
      if (tracks.length > 0 && Math.random() < 0.7) {
        gameStore.enrollEducation(pickRandom(tracks).id);
      }
    }

    // Random player agency: Join a career track at 16+
    if (c.age >= 16 && !c.career.trackId) {
      const joinable = CAREER_TRACKS.filter((t) => t.canJoin(state));
      if (joinable.length > 0) {
        gameStore.joinCareerTrack(pickRandom(joinable).id);
      }
    }

    // Random player agency: Work harder occasionally
    if (c.career.trackId && !c.workedHardThisYear && c.health >= 35 && Math.random() < 0.35) {
      gameStore.workHarder();
    }

    // Random player agency: Treat afflictions when affordable
    if (c.afflictions.length > 0 && Math.random() < 0.5) {
      gameStore.treatAffliction(c.afflictions[0]);
    }

    // Random player agency: Yearly pursuit
    if (c.age >= 12 && state.actionsRemaining > 0 && Math.random() < 0.15) {
      const validActions = YEARLY_ACTIONS.filter((a) => a.canPerform(state));
      if (validActions.length > 0) {
        const act = pickRandom(validActions);
        if (gameStore.consumeAction()) {
          const out = act.execute(state);
          gameStore.applyEffects(out.effects || {});
        }
      }
    }

    // Random player agency: Marriage at 18+
    if (c.age >= 18 && !state.family.spouse && Math.random() < 0.08) {
      if (gameStore.generateSpouseCandidates()) {
        const affordable = state.family.spouseCandidates.filter(
          (cand) => cand.dowry >= 0 || c.gold >= Math.abs(cand.dowry)
        );
        if (affordable.length > 0) {
          gameStore.marryCandidate(pickRandom(affordable).id);
        }
      }
    }

    // Random player agency: Buy a small estate if wealthy enough
    if (c.age >= 18 && c.gold >= 60 && state.estates.length < 2 && Math.random() < 0.05) {
      gameStore.buyProperty(Math.random() < 0.5 ? 'field' : 'cottage');
    }

    // Random player agency: Petition nobility if eligible
    const nextTitle = App.nobility.getNextTitle(c.titleId);
    if (nextTitle && nextTitle.canPetition(state)) {
      gameStore.petitionNextTitle();
    }

    // Track gold before yearly tick
    const goldBefore = c.gold;
    const rankBefore = c.professionId || 'unemployed';
    const rankDef = c.career && c.career.trackId ? getCurrentRankDef(c.career) : null;

    gameStore.advanceYear();

    const pStat = ensureProfStat(rankBefore);
    pStat.monthsWorked += 12;
    if (rankDef) {
      pStat.grossWageGold += rankDef.yearlyWage;
    }
    if (!seenRanksThisLife.has(rankBefore)) {
      seenRanksThisLife.add(rankBefore);
      pStat.livesHeld += 1;
    }

    const passive = getAnnualPassiveChanges(gameStore.getState());
    gameStore.applyEffects(passive);
    if (gameStore.checkMortality()) {
      pStat.netGoldDelta += gameStore.getState().character.gold - goldBefore;
      break;
    }

    // Yearly random event check
    if (shouldTriggerYearlyEvent(gameStore.getState())) {
      const evt = pickRandomEvent(gameStore.getState());
      if (evt) {
        eventCounts[evt.id] = (eventCounts[evt.id] || 0) + 1;
        totalEventsTriggered += 1;
        gameStore.setActiveEvent(evt.id);

        const curState = gameStore.getState();
        const validChoices = evt.choices.filter((ch) => {
          if (ch.requiresTrait && !curState.character.traits.includes(ch.requiresTrait)) return false;
          if (ch.canChoose && !ch.canChoose(curState)) return false;
          return true;
        });

        if (validChoices.length > 0) {
          const picked = pickRandom(validChoices);
          const outcome = picked.resolve(curState);
          gameStore.applyEffects(outcome.effects || {});
        }
        gameStore.setActiveEvent(null);
        gameStore.checkMortality();
      }
    }

    pStat.netGoldDelta += gameStore.getState().character.gold - goldBefore;

    if (!gameStore.getState().alive) break;
  }

  const finalState = gameStore.getState();
  ages.push(finalState.character.age);

  const causeKey = finalState.causeOfDeath
    ? finalState.causeOfDeath.tr
    : 'Maksimum yaş sınırına ulaştı (Hayatta)';
  deathCauses[causeKey] = (deathCauses[causeKey] || 0) + 1;
}

// Compute age stats
ages.sort((a, b) => a - b);
const avgAge = ages.reduce((s, a) => s + a, 0) / ages.length;
const medianAge = ages[Math.floor(ages.length / 2)];
const minAge = ages[0];
const maxAge = ages[ages.length - 1];

// Event analysis
const neverTriggered = EVENTS
  .filter((e) => (eventCounts[e.id] || 0) === 0)
  .map((e) => ({ id: e.id, title: e.title.tr, stage: e.stage }));

const sortedEvents = Object.entries(eventCounts)
  .sort((a, b) => b[1] - a[1]);

const topEvents = sortedEvents.slice(0, 12).map(([id, count]) => {
  const def = EVENTS.find((e) => e.id === id);
  return {
    id,
    title: def ? def.title.tr : id,
    count,
    pct: ((count / Math.max(1, totalEventsTriggered)) * 100).toFixed(2)
  };
});

// Profession analysis
const profRows = Object.values(professionStats)
  .sort((a, b) => b.grossWageGold - a.grossWageGold)
  .map((row) => {
    const yrs = row.monthsWorked / 12;
    return {
      rankId: row.rankId,
      lives: row.livesHeld,
      yearsWorked: Number(yrs.toFixed(1)),
      totalGrossGold: Math.round(row.grossWageGold),
      avgGrossPerYear: yrs > 0 ? Number((row.grossWageGold / yrs).toFixed(1)) : 0,
      avgNetPerYear: yrs > 0 ? Number((row.netGoldDelta / yrs).toFixed(1)) : 0
    };
  });

console.log('====================================================');
console.log(`SIMULASYON RAPORU (${NUM_LIVES} HAYAT)`);
console.log('====================================================');
console.log(`Ortalama Omur : ${avgAge.toFixed(2)} yas`);
console.log(`Medyan Omur   : ${medianAge} yas (Min: ${minAge}, Maks: ${maxAge})`);
console.log(`Toplam Olay   : ${totalEventsTriggered} (Hayat basina ort. ${(totalEventsTriggered / NUM_LIVES).toFixed(1)})`);

console.log('\n--- OLUM NEDENLERI ---');
for (const [cause, cnt] of Object.entries(deathCauses).sort((a, b) => b[1] - a[1])) {
  console.log(`  ${cnt} (${((cnt / NUM_LIVES) * 100).toFixed(1)}%) - ${cause}`);
}

console.log('\n--- MESLEK BASINA KAZANILAN PARA ---');
console.table(profRows);

console.log('\n--- EN SIK TEKRAR EDEN OLAYLAR (TOP 12) ---');
console.table(topEvents);

console.log(`\n--- HIC TETIKLENMEYEN OLAYLAR (${neverTriggered.length} / ${EVENTS.length}) ---`);
if (neverTriggered.length === 0) {
  console.log('  Yok (Tum olaylar en az bir kez tetiklendi).');
} else {
  console.table(neverTriggered);
}
