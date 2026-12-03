// BLACKOUT: Censor's Desk — Shift Progression, Undo History, and Clerk Ranking

import { SHIFTS, getShift, getCase } from './puzzles.js';
import {
  parseDispatch,
  applyBarStroke,
  removeBarAt,
  evaluateRedaction,
  computeNextHint,
  computeCaseScore,
} from './redaction.js';
import { isValidEnglishWord } from './dictionary.js';

const STORAGE_KEY = 'blackout_censors_desk_v1';

export function loadBestRecord() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { bestScore: 0, shiftsCleared: 0 };
    return JSON.parse(raw);
  } catch {
    return { bestScore: 0, shiftsCleared: 0 };
  }
}

export function saveBestRecord(score) {
  try {
    const prev = loadBestRecord();
    const next = {
      bestScore: Math.max(prev.bestScore || 0, score),
      shiftsCleared: (prev.shiftsCleared || 0) + 1,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore restricted storage environments.
  }
}

export function computeClerkRank(parSeals, totalCases, hintsUsed) {
  if (parSeals === totalCases && hintsUsed === 0) {
    return { title: 'CHIEF CENSOR', grade: 'S', caption: 'Every dispatch cleared at Par without a single pencil hint.' };
  }
  if (parSeals >= totalCases - 1) {
    return { title: 'SENIOR REDACTOR', grade: 'A', caption: 'Razor-sharp ink economy across the entire shift.' };
  }
  if (parSeals >= Math.ceil(totalCases / 2)) {
    return { title: 'ARCHIVE CLERK', grade: 'B', caption: 'Clean extractions with steady bureau discipline.' };
  }
  return { title: 'NIGHT APPRENTICE', grade: 'C', caption: 'All cables filed — tighten your strokes to earn Par Seals.' };
}

export function createGameState(shiftIndex = 0) {
  const shift = getShift(shiftIndex);
  const firstCase = getCase(shiftIndex, 0);
  const dispatch = parseDispatch(firstCase.sentence);

  return {
    screen: 'desk', // 'desk' | 'howto' | 'summary'
    shiftIndex: shiftIndex % SHIFTS.length,
    caseIndex: 0,
    shift,
    currentCase: firstCase,
    dispatch,
    bars: [],
    undoStack: [],
    revealedHints: [],
    hintsUsedOnCase: 0,
    caseSolved: false,
    evaluation: evaluateRedaction(firstCase, dispatch, [], isValidEnglishWord),
    cursorIndex: 0,
    anchorIndex: null,
    keyboardMode: false,
    results: [], // { code, answer, par, barsUsed, isPar, hintsUsed, score }
    totalScore: 0,
    parSeals: 0,
    totalHints: 0,
    muted: false,
    bestRecord: loadBestRecord(),
  };
}

export function loadCaseIntoState(state, caseIndex) {
  const nextCase = getCase(state.shiftIndex, caseIndex);
  const dispatch = parseDispatch(nextCase.sentence);
  state.caseIndex = caseIndex;
  state.currentCase = nextCase;
  state.dispatch = dispatch;
  state.bars = [];
  state.undoStack = [];
  state.revealedHints = [];
  state.hintsUsedOnCase = 0;
  state.caseSolved = false;
  state.cursorIndex = 0;
  state.anchorIndex = null;
  state.evaluation = evaluateRedaction(nextCase, dispatch, [], isValidEnglishWord);
  return state;
}

export function startShift(state, shiftIndex) {
  const fresh = createGameState(shiftIndex);
  Object.assign(state, fresh, { muted: state.muted });
  return state;
}

export function paintBar(state, startIdx, endIdx) {
  if (state.caseSolved) return { changed: false, solvedNow: false };
  const prevBars = state.bars.map((b) => [...b]);
  const nextBars = applyBarStroke(state.bars, startIdx, endIdx, state.dispatch.letterCount);
  const same =
    prevBars.length === nextBars.length &&
    prevBars.every((b, i) => b[0] === nextBars[i][0] && b[1] === nextBars[i][1]);
  if (same) return { changed: false, solvedNow: false };

  state.undoStack.push(prevBars);
  state.bars = nextBars;
  return finalizeEvaluation(state);
}

export function liftBar(state, barIndex) {
  if (state.caseSolved) return { changed: false, solvedNow: false };
  if (barIndex < 0 || barIndex >= state.bars.length) return { changed: false, solvedNow: false };
  state.undoStack.push(state.bars.map((b) => [...b]));
  state.bars = removeBarAt(state.bars, barIndex);
  return finalizeEvaluation(state);
}

export function undoBar(state) {
  if (state.caseSolved || state.undoStack.length === 0) return { changed: false, solvedNow: false };
  state.bars = state.undoStack.pop();
  return finalizeEvaluation(state);
}

export function clearBars(state) {
  if (state.caseSolved || state.bars.length === 0) return { changed: false, solvedNow: false };
  state.undoStack.push(state.bars.map((b) => [...b]));
  state.bars = [];
  return finalizeEvaluation(state);
}

export function usePencilHint(state) {
  if (state.caseSolved) return null;
  const idx = computeNextHint(state.currentCase, state.dispatch, state.bars, state.revealedHints);
  if (idx === null) return null;
  state.revealedHints.push(idx);
  state.hintsUsedOnCase += 1;
  return idx;
}

function finalizeEvaluation(state) {
  const ev = evaluateRedaction(state.currentCase, state.dispatch, state.bars, isValidEnglishWord);
  state.evaluation = ev;
  const solvedNow = ev.status === 'solved_par' || ev.status === 'solved';
  if (solvedNow && !state.caseSolved) {
    state.caseSolved = true;
    const score = computeCaseScore(state.currentCase.par, ev.barCount, state.hintsUsedOnCase);
    state.results.push({
      code: state.currentCase.code,
      answer: state.currentCase.answer,
      sentence: state.currentCase.sentence,
      par: state.currentCase.par,
      barsUsed: ev.barCount,
      isPar: ev.isPar,
      hintsUsed: state.hintsUsedOnCase,
      score,
    });
    state.totalScore += score;
    if (ev.isPar) state.parSeals += 1;
    state.totalHints += state.hintsUsedOnCase;
  }
  return { changed: true, solvedNow };
}

export function advanceAfterSolve(state) {
  const totalCases = state.shift.cases.length;
  if (state.caseIndex + 1 < totalCases) {
    loadCaseIntoState(state, state.caseIndex + 1);
    return 'next_case';
  }
  saveBestRecord(state.totalScore);
  state.bestRecord = loadBestRecord();
  state.screen = 'summary';
  return 'summary';
}

export function getShiftSummary(state) {
  const totalCases = state.shift.cases.length;
  const rank = computeClerkRank(state.parSeals, totalCases, state.totalHints);
  return {
    shiftName: state.shift.name,
    shiftSubtitle: state.shift.subtitle,
    results: state.results,
    totalScore: state.totalScore,
    parSeals: state.parSeals,
    totalCases,
    totalHints: state.totalHints,
    rank,
    bestScore: Math.max(state.bestRecord.bestScore || 0, state.totalScore),
  };
}
