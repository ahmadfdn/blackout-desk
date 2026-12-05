// BLACKOUT: Censor's Desk — Pure Redaction Wordplay Engine
// Handles sentence tokenization, blackout-bar interval merging, surviving-letter extraction,
// exact DP Par calculation, smart hints, and case evaluation.

export function parseDispatch(sentence) {
  const upper = sentence.toUpperCase();
  const tokens = [];
  const letters = [];
  let letterIndex = 0;
  let wordIndex = 0;

  for (let i = 0; i < upper.length; i += 1) {
    const ch = upper[i];
    const isLetter = ch >= 'A' && ch <= 'Z';
    if (ch === ' ') {
      wordIndex += 1;
      tokens.push({ char: ' ', isLetter: false, letterIndex: -1, wordIndex });
    } else if (isLetter) {
      tokens.push({ char: ch, isLetter: true, letterIndex, wordIndex });
      letters.push(ch);
      letterIndex += 1;
    } else {
      tokens.push({ char: ch, isLetter: false, letterIndex: -1, wordIndex });
    }
  }

  return {
    raw: upper,
    tokens,
    letters,
    letterCount: letters.length,
  };
}

export function normalizeBars(bars, maxLetterIndex) {
  if (!bars || bars.length === 0) return [];
  const clamped = bars
    .map(([a, b]) => {
      const start = Math.max(0, Math.min(maxLetterIndex, Math.min(a, b)));
      const end = Math.max(0, Math.min(maxLetterIndex, Math.max(a, b)));
      return [start, end];
    })
    .sort((x, y) => x[0] - y[0] || x[1] - y[1]);

  const merged = [];
  for (const [start, end] of clamped) {
    if (merged.length === 0) {
      merged.push([start, end]);
    } else {
      const last = merged[merged.length - 1];
      // Adjacent or overlapping ink strokes fuse seamlessly into one continuous blackout bar.
      if (start <= last[1] + 1) {
        last[1] = Math.max(last[1], end);
      } else {
        merged.push([start, end]);
      }
    }
  }
  return merged;
}

export function applyBarStroke(bars, start, end, letterCount) {
  return normalizeBars([...bars, [start, end]], letterCount - 1);
}

export function removeBarAt(bars, barIndex) {
  return bars.filter((_, idx) => idx !== barIndex);
}

export function findBarContaining(bars, letterIndex) {
  return bars.findIndex(([s, e]) => letterIndex >= s && letterIndex <= e);
}

export function isLetterRedacted(bars, letterIndex) {
  return findBarContaining(bars, letterIndex) !== -1;
}

export function extractSurviving(dispatch, bars) {
  const keptIndices = [];
  let word = '';
  for (let i = 0; i < dispatch.letterCount; i += 1) {
    if (!isLetterRedacted(bars, i)) {
      keptIndices.push(i);
      word += dispatch.letters[i];
    }
  }
  return {
    word,
    keptIndices,
    barCount: bars.length,
  };
}

export function computeOptimalRedaction(sentence, answer) {
  const dispatch = typeof sentence === 'string' ? parseDispatch(sentence) : sentence;
  const target = answer.toUpperCase();
  const L = dispatch.letterCount;
  const T = target.length;
  const INF = 1e9;

  const dp = Array.from({ length: L }, () => new Array(T).fill(INF));
  const parent = Array.from({ length: L }, () => new Array(T).fill(-1));

  for (let i = 0; i < L; i += 1) {
    if (dispatch.letters[i] === target[0]) {
      dp[i][0] = i > 0 ? 1 : 0;
    }
  }

  for (let j = 1; j < T; j += 1) {
    for (let i = 0; i < L; i += 1) {
      if (dispatch.letters[i] !== target[j]) continue;
      let best = INF;
      let bestPrev = -1;
      for (let p = 0; p < i; p += 1) {
        if (dp[p][j - 1] >= INF) continue;
        const cost = dp[p][j - 1] + (i > p + 1 ? 1 : 0);
        if (cost < best) {
          best = cost;
          bestPrev = p;
        }
      }
      dp[i][j] = best;
      parent[i][j] = bestPrev;
    }
  }

  let bestTotal = INF;
  let bestEnd = -1;
  for (let i = 0; i < L; i += 1) {
    if (dp[i][T - 1] >= INF) continue;
    const total = dp[i][T - 1] + (i < L - 1 ? 1 : 0);
    if (total < bestTotal) {
      bestTotal = total;
      bestEnd = i;
    }
  }

  if (bestEnd === -1) {
    return { parBars: null, keptIndices: [], optimalBars: [] };
  }

  const keptIndices = new Array(T);
  let cur = bestEnd;
  for (let j = T - 1; j >= 0; j -= 1) {
    keptIndices[j] = cur;
    cur = parent[cur][j];
  }

  const optimalBars = [];
  if (keptIndices[0] > 0) {
    optimalBars.push([0, keptIndices[0] - 1]);
  }
  for (let k = 1; k < keptIndices.length; k += 1) {
    if (keptIndices[k] > keptIndices[k - 1] + 1) {
      optimalBars.push([keptIndices[k - 1] + 1, keptIndices[k] - 1]);
    }
  }
  if (keptIndices[keptIndices.length - 1] < L - 1) {
    optimalBars.push([keptIndices[keptIndices.length - 1] + 1, L - 1]);
  }

  return { parBars: bestTotal, keptIndices, optimalBars };
}

export function evaluateRedaction(caseData, dispatch, bars, isValidWord) {
  const { word, keptIndices, barCount } = extractSurviving(dispatch, bars);
  const target = caseData.answer.toUpperCase();
  const targetLen = target.length;
  const overBudget = barCount > caseData.maxBars;

  if (word === target && !overBudget) {
    const isPar = barCount <= caseData.par;
    return {
      status: isPar ? 'solved_par' : 'solved',
      word,
      keptIndices,
      barCount,
      isPar,
      headline: isPar ? `PAR SEAL · ${target}` : `DECLASSIFIED · ${target}`,
      detail: caseData.note,
    };
  }

  if (word === target && overBudget) {
    return {
      status: 'over_budget',
      word,
      keptIndices,
      barCount,
      isPar: false,
      headline: `${target} FOUND — TOO MANY BARS (${barCount}/${caseData.maxBars})`,
      detail: `Combine adjacent ink strokes so at most ${caseData.maxBars} bars remain (Par ${caseData.par}).`,
    };
  }

  if (barCount === 0) {
    return {
      status: 'empty',
      word,
      keptIndices,
      barCount,
      isPar: false,
      headline: `CARVE A ${targetLen}-LETTER WORD IN ${caseData.par} ${caseData.par === 1 ? 'BAR' : 'BARS'}`,
      detail: 'Drag across unwanted letters to paint a black censor bar. Click any bar to lift it.',
    };
  }

  if (overBudget) {
    return {
      status: 'over_budget',
      word,
      keptIndices,
      barCount,
      isPar: false,
      headline: `INK LIMIT EXCEEDED (${barCount}/${caseData.maxBars} BARS)`,
      detail: 'Click an ink bar to lift it, or bridge two bars together to fuse them into one.',
    };
  }

  if (word.length === targetLen) {
    if (isValidWord && isValidWord(word)) {
      return {
        status: 'wrong_real_word',
        word,
        keptIndices,
        barCount,
        isPar: false,
        ghostWord: word,
        headline: `GHOST WORD "${word}" LOGGED (+150) — KEEP HUNTING`,
        detail: `Real word uncovered! Now match the clue: "${caseData.clue}".`,
      };
    }
    return {
      status: 'length_match_invalid',
      word,
      keptIndices,
      barCount,
      isPar: false,
      headline: `${targetLen} LETTERS LEFT: "${word}"`,
      detail: `Not quite right for "${caseData.clue}". Click a bar to lift it and try another span.`,
    };
  }

  // Also reward discovering any real 4+ letter English Ghost Word while carving!
  if (word.length >= 4 && word.length <= 9 && word !== target && isValidWord && isValidWord(word)) {
    return {
      status: 'wrong_real_word',
      word,
      keptIndices,
      barCount,
      isPar: false,
      ghostWord: word,
      headline: `GHOST WORD "${word}" LOGGED (+150) · NEED ${targetLen} LETTERS`,
      detail: `Bonus word discovered! Keep carving toward "${caseData.clue}".`,
    };
  }

  if (word.length < targetLen) {
    return {
      status: 'too_short',
      word,
      keptIndices,
      barCount,
      isPar: false,
      headline: `TOO MUCH INKED (${word.length}/${targetLen} LETTERS LEFT)`,
      detail: 'You hid part of the secret word. Click a black bar or press Z to undo.',
    };
  }

  const barsLeft = Math.max(0, caseData.maxBars - barCount);
  return {
    status: 'in_progress',
    word,
    keptIndices,
    barCount,
    isPar: false,
    headline: `${word.length} LETTERS REMAIN · NEED ${targetLen}`,
    detail:
      barsLeft > 0
        ? `${barsLeft} ${barsLeft === 1 ? 'bar' : 'bars'} left in budget (Par ${caseData.par}). Keep carving toward the clue.`
        : 'All bars placed — lift a bar or fuse adjacent spans to tighten the message.',
  };
}

export function computeNextHint(caseData, dispatch, bars, revealedIndices) {
  const optimal = computeOptimalRedaction(dispatch, caseData.answer);
  if (!optimal.keptIndices.length) return null;

  // Prefer revealing an optimal surviving letter the player hasn't revealed yet,
  // prioritizing one currently covered by an erroneous bar if any exists.
  const hiddenOptimal = optimal.keptIndices.find(
    (idx) => !revealedIndices.includes(idx) && isLetterRedacted(bars, idx),
  );
  if (hiddenOptimal !== undefined) return hiddenOptimal;

  const nextUnrevealed = optimal.keptIndices.find((idx) => !revealedIndices.includes(idx));
  return nextUnrevealed !== undefined ? nextUnrevealed : null;
}

export function previewSurvivingWithStroke(dispatch, bars, previewRange) {
  if (!previewRange) return extractSurviving(dispatch, bars);
  const nextBars = applyBarStroke(bars, previewRange[0], previewRange[1], dispatch.letterCount);
  return extractSurviving(dispatch, nextBars);
}

export function computeCaseScore(par, barsUsed, hintsUsed, streakBefore = 0) {
  const base = 1000;
  const parBonus = barsUsed <= par ? 350 : 0;
  const streakBonus = barsUsed <= par ? Math.min(250, streakBefore * 50) : 0;
  const hintPenalty = hintsUsed * 120;
  return Math.max(300, base + parBonus + streakBonus - hintPenalty);
}
