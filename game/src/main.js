// BLACKOUT: Censor's Desk — Main Application Bootstrap
// Connects the wordplay state, tactile editorial renderer, analog foley audio,
// and unified mouse/keyboard desk controls.

import { SHIFTS } from './puzzles.js';
import {
  createGameState,
  loadCaseIntoState,
  startShift,
  paintBar,
  liftBar,
  undoBar,
  clearBars,
  usePencilHint,
  advanceAfterSolve,
} from './state.js';
import { createDeskRenderer } from './renderer.js';
import { createDeskScene } from './deskScene.js';
import { createFoleyAudio } from './audio.js';
import { attachDeskInput } from './input.js';

function collectDomReferences() {
  return {
    deskCanvas: document.getElementById('deskCanvas'),
    fxCanvas: document.getElementById('fxCanvas'),
    prevShiftBtn: document.getElementById('prevShiftBtn'),
    nextShiftBtn: document.getElementById('nextShiftBtn'),
    dailyWireBtn: document.getElementById('dailyWireBtn'),
    shiftNameLabel: document.getElementById('shiftNameLabel'),
    casePips: document.getElementById('casePips'),
    scoreValue: document.getElementById('scoreValue'),
    sealsValue: document.getElementById('sealsValue'),
    howtoBtn: document.getElementById('howtoBtn'),
    muteBtn: document.getElementById('muteBtn'),
    muteIcon: document.getElementById('muteIcon'),
    deskView: document.getElementById('deskView'),
    streakPill: document.getElementById('streakPill'),
    dossierCaseList: document.getElementById('dossierCaseList'),
    ghostWordChips: document.getElementById('ghostWordChips'),
    telegramSlip: document.getElementById('telegramSlip'),
    caseCode: document.getElementById('caseCode'),
    caseOrigin: document.getElementById('caseOrigin'),
    barBudget: document.getElementById('barBudget'),
    barPips: document.getElementById('barPips'),
    barCounterText: document.getElementById('barCounterText'),
    clueText: document.getElementById('clueText'),
    targetLengthBadge: document.getElementById('targetLengthBadge'),
    dispatchBoard: document.getElementById('dispatchBoard'),
    extractionCount: document.getElementById('extractionCount'),
    extractedSlots: document.getElementById('extractedSlots'),
    feedbackStrip: document.getElementById('feedbackStrip'),
    feedbackHeadline: document.getElementById('feedbackHeadline'),
    feedbackDetail: document.getElementById('feedbackDetail'),
    nextCaseBtn: document.getElementById('nextCaseBtn'),
    stampBadge: document.getElementById('stampBadge'),
    stampTitle: document.getElementById('stampTitle'),
    stampSub: document.getElementById('stampSub'),
    undoBtn: document.getElementById('undoBtn'),
    clearBtn: document.getElementById('clearBtn'),
    hintBtn: document.getElementById('hintBtn'),
    summaryView: document.getElementById('summaryView'),
    summaryGrade: document.getElementById('summaryGrade'),
    summaryRankTitle: document.getElementById('summaryRankTitle'),
    summaryShiftName: document.getElementById('summaryShiftName'),
    summaryCaption: document.getElementById('summaryCaption'),
    summaryScore: document.getElementById('summaryScore'),
    summarySeals: document.getElementById('summarySeals'),
    summaryGhosts: document.getElementById('summaryGhosts'),
    summaryBest: document.getElementById('summaryBest'),
    summaryLedger: document.getElementById('summaryLedger'),
    playNextShiftBtn: document.getElementById('playNextShiftBtn'),
    replayShiftBtn: document.getElementById('replayShiftBtn'),
    howtoModal: document.getElementById('howtoModal'),
    closeHowtoBtn: document.getElementById('closeHowtoBtn'),
    startDeskBtn: document.getElementById('startDeskBtn'),
  };
}

function bootBlackoutDesk() {
  const dom = collectDomReferences();
  const state = createGameState(0);
  const deskScene = createDeskScene(dom.deskCanvas);
  const renderer = createDeskRenderer(dom);
  const audio = createFoleyAudio();
  let interaction = { previewRange: null, hoveredBarIndex: -1 };

  deskScene.start();
  renderer.resizeFxCanvas();
  window.addEventListener('resize', () => {
    deskScene.resize();
    renderer.resizeFxCanvas();
  });

  function refresh() {
    renderer.renderAll(state, interaction);
  }

  function burstNearBoard(clientX, clientY, color, count) {
    if (clientX !== undefined && clientY !== undefined) {
      renderer.spawnInkBurst(clientX, clientY, color, count);
      return;
    }
    const rect = dom.dispatchBoard.getBoundingClientRect();
    renderer.spawnInkBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, color, count);
  }

  function handleSolveEffects() {
    const isPar = state.evaluation.isPar;
    audio.playStampSlam(isPar);
    const rect = dom.telegramSlip.getBoundingClientRect();
    renderer.spawnInkBurst(
      rect.right - 130,
      rect.top + 110,
      isPar ? '#c99a3a' : '#c23327',
      24,
    );
  }

  attachDeskInput(dom, () => state, {
    onInteractionChange(next) {
      interaction = next;
      refresh();
    },
    onPaintBar(start, end, x, y) {
      interaction = { previewRange: null, hoveredBarIndex: -1 };
      const { changed, solvedNow, ghostFoundNow } = paintBar(state, start, end);
      if (changed) {
        audio.playMarkerStroke(Math.abs(end - start) + 1);
        burstNearBoard(x, y, ghostFoundNow ? '#c99a3a' : '#141311', ghostFoundNow ? 18 : 12);
        if (ghostFoundNow && !solvedNow) audio.playHintScribble();
        if (solvedNow) handleSolveEffects();
      }
      refresh();
    },
    onLiftBar(barIndex, x, y) {
      interaction = { previewRange: null, hoveredBarIndex: -1 };
      const { changed, solvedNow } = liftBar(state, barIndex);
      if (changed) {
        audio.playBarLift();
        burstNearBoard(x, y, '#655b4d', 8);
        if (solvedNow) handleSolveEffects();
      }
      refresh();
    },
    onCursorMove() {
      audio.playCursorTick();
      const preview =
        state.anchorIndex !== null ? [state.anchorIndex, state.cursorIndex] : null;
      interaction = { previewRange: preview, hoveredBarIndex: -1 };
      refresh();
    },
    onUndo() {
      const { changed, solvedNow } = undoBar(state);
      if (changed) {
        audio.playBarLift();
        if (solvedNow) handleSolveEffects();
        refresh();
      }
    },
    onClear() {
      const { changed } = clearBars(state);
      if (changed) {
        audio.playPaperFlip();
        refresh();
      }
    },
    onHint() {
      const hinted = usePencilHint(state);
      if (hinted !== null) {
        audio.playHintScribble();
        refresh();
      }
    },
    onNextCase() {
      advanceAfterSolve(state);
      audio.playPaperFlip();
      interaction = { previewRange: null, hoveredBarIndex: -1 };
      refresh();
    },
    onToggleHowto() {
      state.screen = state.screen === 'howto' ? 'desk' : 'howto';
      audio.playPaperFlip();
      refresh();
    },
    onCloseHowto() {
      if (state.screen === 'howto') {
        state.screen = 'desk';
        audio.playPaperFlip();
        refresh();
      }
    },
    onToggleMute() {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      refresh();
    },
  });

  // Button bindings
  dom.undoBtn.addEventListener('click', () => {
    const { changed, solvedNow } = undoBar(state);
    if (changed) {
      audio.playBarLift();
      if (solvedNow) handleSolveEffects();
      refresh();
    }
  });

  dom.clearBtn.addEventListener('click', () => {
    const { changed } = clearBars(state);
    if (changed) {
      audio.playPaperFlip();
      refresh();
    }
  });

  dom.hintBtn.addEventListener('click', () => {
    const hinted = usePencilHint(state);
    if (hinted !== null) {
      audio.playHintScribble();
      refresh();
    }
  });

  dom.nextCaseBtn.addEventListener('click', () => {
    advanceAfterSolve(state);
    audio.playPaperFlip();
    interaction = { previewRange: null, hoveredBarIndex: -1 };
    refresh();
  });

  dom.howtoBtn.addEventListener('click', () => {
    state.screen = 'howto';
    audio.playPaperFlip();
    refresh();
  });

  dom.closeHowtoBtn.addEventListener('click', () => {
    state.screen = 'desk';
    audio.playPaperFlip();
    refresh();
  });

  dom.startDeskBtn.addEventListener('click', () => {
    state.screen = 'desk';
    audio.playPaperFlip();
    refresh();
  });

  dom.howtoModal.addEventListener('click', (event) => {
    if (event.target === dom.howtoModal) {
      state.screen = 'desk';
      audio.playPaperFlip();
      refresh();
    }
  });

  dom.muteBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    refresh();
  });

  dom.prevShiftBtn.addEventListener('click', () => {
    const nextIdx = (state.shiftIndex - 1 + SHIFTS.length) % SHIFTS.length;
    startShift(state, nextIdx, false);
    audio.playPaperFlip();
    refresh();
  });

  dom.nextShiftBtn.addEventListener('click', () => {
    const nextIdx = (state.shiftIndex + 1) % SHIFTS.length;
    startShift(state, nextIdx, false);
    audio.playPaperFlip();
    refresh();
  });

  dom.dailyWireBtn.addEventListener('click', () => {
    startShift(state, state.shiftIndex, true);
    audio.playPaperFlip();
    refresh();
  });

  dom.casePips.addEventListener('click', (event) => {
    const pip = event.target.closest('.case-pip');
    if (!pip) return;
    const idx = Number(pip.dataset.caseIndex);
    if (Number.isNaN(idx)) return;
    state.screen = 'desk';
    loadCaseIntoState(state, idx);
    audio.playPaperFlip();
    refresh();
  });

  dom.dossierCaseList.addEventListener('click', (event) => {
    const row = event.target.closest('.dossier-case-row');
    if (!row) return;
    const idx = Number(row.dataset.caseIndex);
    if (Number.isNaN(idx)) return;
    state.screen = 'desk';
    loadCaseIntoState(state, idx);
    audio.playPaperFlip();
    refresh();
  });

  dom.playNextShiftBtn.addEventListener('click', () => {
    startShift(state, (state.shiftIndex + 1) % SHIFTS.length);
    audio.playPaperFlip();
    refresh();
  });

  dom.replayShiftBtn.addEventListener('click', () => {
    startShift(state, state.shiftIndex);
    audio.playPaperFlip();
    refresh();
  });

  refresh();
}

bootBlackoutDesk();
