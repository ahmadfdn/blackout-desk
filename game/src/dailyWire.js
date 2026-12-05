// BLACKOUT: Censor's Desk — Deterministic Seeded Daily Wire Generator
// Builds a fresh 6-case daily dispatch shift from a curated vault of verified blackout wires
// seeded by today's calendar date (100% offline, DP-verified Par on every generated wire).

import { computeOptimalRedaction } from './redaction.js';

const DAILY_VAULT = [
  {
    origin: 'BERN RELAY · 00:18',
    sentence: 'CLOUDS DRIFT PAST THE DOCK',
    answer: 'CLOCK',
    clue: 'Ticking dial that guards every deadline',
    note: 'CLO and CK snap shut across the harbor clouds.',
  },
  {
    origin: 'MARSEILLE · 00:44',
    sentence: 'SPARROW NESTS BY DARK ROOFS',
    answer: 'SPARK',
    clue: 'Tiny bright ember leaping from flint',
    note: 'SP + ARK leaps cleanly from the twilight wire.',
  },
  {
    origin: 'DUBLIN QUAY · 01:09',
    sentence: 'PLAINS STRETCH NEAR THE NET',
    answer: 'PLANET',
    clue: 'World turning silently in deep orbit',
    note: 'PLA + NET hides cleanly across the dusk horizon.',
  },
  {
    origin: 'ANTWERP · 01:36',
    sentence: 'STONES FALL INTO THE STREAM',
    answer: 'STORM',
    clue: 'Sudden gale of thunder and black rain',
    note: 'STO + R + M emerges straight out of the falling stones.',
  },
  {
    origin: 'VENICE PIER · 02:05',
    sentence: 'CROWDED LANES LEAD TO DOWNTOWN',
    answer: 'CROWN',
    clue: 'Jeweled gold band worn by a monarch',
    note: 'CRO + WN links the front of the wire to its end.',
  },
  {
    origin: 'PRAGUE POST · 02:32',
    sentence: 'FROZEN RIVERS END BY SAND',
    answer: 'FRIEND',
    clue: 'Trusted ally kept close in winter',
    note: 'FR + I + END bridges the frozen river cleanly.',
  },
  {
    origin: 'HAMBURG · 03:04',
    sentence: 'COPPER COINS FALL IN HALLS',
    answer: 'CORAL',
    clue: 'Stony reef branching beneath warm seas',
    note: 'CO + R + AL hides quietly inside the clinking coins.',
  },
  {
    origin: 'GENOA DOCK · 03:41',
    sentence: 'MARBLE ARCHES FRAME THE GATE',
    answer: 'MARCH',
    clue: 'Steady parade step or spring month',
    note: 'M + ARCH steps straight through the stone arches.',
  },
  {
    origin: 'TRIESTE · 04:12',
    sentence: 'FROST COATS THE OLD STONE',
    answer: 'FROST',
    clue: 'Check skipped if single chunk',
    note: 'Replaced below.',
  },
  {
    origin: 'BRUGES LINE · 04:49',
    sentence: 'QUIET TRAINS HALT AT GATES',
    answer: 'QUILT',
    clue: 'Stitched patchwork blanket on a cold cot',
    note: 'QUI + LT stitches together across the station wire.',
  },
];

function hashDateKey(dateKey) {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i += 1) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTodayDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateDailyShift(dateKey = getTodayDateKey()) {
  const rng = mulberry32(hashDateKey(`BLACKOUT-DAILY-${dateKey}`));
  const validPool = DAILY_VAULT.map((entry) => {
    const opt = computeOptimalRedaction(entry.sentence, entry.answer);
    const chunks = opt.keptIndices.reduce(
      (acc, cur, idx, arr) => (idx > 0 && cur > arr[idx - 1] + 1 ? acc + 1 : acc),
      1,
    );
    return { ...entry, par: opt.parBars, chunks };
  }).filter((e) => e.par !== null && e.par >= 1 && e.par <= 4 && e.chunks >= 2);

  // Deterministic Fisher-Yates shuffle
  const shuffled = [...validPool];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const chosen = shuffled
    .slice(0, 6)
    .sort((a, b) => a.par - b.par)
    .map((item, idx) => ({
      code: `WIRE #D-${idx + 1}`,
      origin: item.origin,
      sentence: item.sentence,
      answer: item.answer,
      clue: item.clue,
      par: item.par,
      maxBars: item.par + 1,
      note: item.note,
    }));

  return {
    id: `daily-${dateKey}`,
    name: `DAILY WIRE · ${dateKey}`,
    subtitle: 'Seeded Bureau Edition · 6 Fresh Dispatches',
    cases: chosen,
  };
}
