// BLACKOUT: Censor's Desk — Unified Mouse Drag & Keyboard Input Controller
// Supports dragging across letters to paint blackout bars, clicking any existing bar
// to lift it, and full keyboard play (Arrows, Space anchor, Enter, Z, R, H, ?, M).

import { findBarContaining } from './redaction.js';

export function attachDeskInput(dom, getState, callbacks) {
  let dragging = false;
  let dragStartIndex = -1;
  let dragCurrentIndex = -1;
  let dragMoved = false;
  let pointerDownBar = -1;
  let hoveredBarIndex = -1;

  function letterIndexFromPoint(clientX, clientY) {
    const el = document.elementFromPoint(clientX, clientY);
    if (!el) return -1;
    const cell = el.closest('.letter-cell');
    if (cell && cell.dataset.letterIndex !== undefined) {
      return Number(cell.dataset.letterIndex);
    }
    return -1;
  }

  function barIndexFromElement(el) {
    if (!el) return -1;
    const cell = el.closest('[data-bar-index]');
    if (cell && cell.dataset.barIndex !== undefined) {
      return Number(cell.dataset.barIndex);
    }
    return -1;
  }

  function emitPreview() {
    callbacks.onInteractionChange({
      previewRange: dragging ? [dragStartIndex, dragCurrentIndex] : null,
      hoveredBarIndex: dragging ? -1 : hoveredBarIndex,
    });
  }

  dom.dispatchBoard.addEventListener('pointerdown', (event) => {
    const state = getState();
    if (state.screen !== 'desk' || state.caseSolved) return;

    const barIdx = barIndexFromElement(event.target);
    const letterIdx = letterIndexFromPoint(event.clientX, event.clientY);

    // Right-click immediately lifts a bar
    if (event.button === 2 && barIdx !== -1) {
      event.preventDefault();
      callbacks.onLiftBar(barIdx, event.clientX, event.clientY);
      return;
    }

    if (event.button !== 0) return;

    if (letterIdx === -1) {
      if (barIdx !== -1) {
        callbacks.onLiftBar(barIdx, event.clientX, event.clientY);
      }
      return;
    }

    dragging = true;
    dragStartIndex = letterIdx;
    dragCurrentIndex = letterIdx;
    dragMoved = false;
    pointerDownBar = findBarContaining(state.bars, letterIdx);
    state.keyboardMode = false;
    state.cursorIndex = letterIdx;
    state.anchorIndex = null;

    dom.dispatchBoard.setPointerCapture?.(event.pointerId);
    emitPreview();
  });

  dom.dispatchBoard.addEventListener('pointermove', (event) => {
    const state = getState();
    if (state.screen !== 'desk') return;

    if (dragging) {
      const idx = letterIndexFromPoint(event.clientX, event.clientY);
      if (idx !== -1 && idx !== dragCurrentIndex) {
        dragCurrentIndex = idx;
        dragMoved = true;
        emitPreview();
      }
      return;
    }

    const nextHover = barIndexFromElement(event.target);
    if (nextHover !== hoveredBarIndex) {
      hoveredBarIndex = nextHover;
      emitPreview();
    }
  });

  dom.dispatchBoard.addEventListener('pointerleave', () => {
    if (!dragging && hoveredBarIndex !== -1) {
      hoveredBarIndex = -1;
      emitPreview();
    }
  });

  window.addEventListener('pointerup', (event) => {
    if (!dragging) return;
    const start = dragStartIndex;
    const end = dragCurrentIndex;
    const wasClickOnBar = !dragMoved && pointerDownBar !== -1;
    const barToLift = pointerDownBar;

    dragging = false;
    dragStartIndex = -1;
    dragCurrentIndex = -1;
    pointerDownBar = -1;

    if (wasClickOnBar) {
      callbacks.onLiftBar(barToLift, event.clientX, event.clientY);
    } else if (start !== -1 && end !== -1) {
      callbacks.onPaintBar(start, end, event.clientX, event.clientY);
    } else {
      emitPreview();
    }
  });

  dom.dispatchBoard.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });

  window.addEventListener('keydown', (event) => {
    const state = getState();
    const key = event.key;

    if (key === '?' || (key === '/' && event.shiftKey)) {
      event.preventDefault();
      callbacks.onToggleHowto();
      return;
    }

    if (key === 'Escape' && state.screen === 'howto') {
      event.preventDefault();
      callbacks.onCloseHowto();
      return;
    }

    if (key === 'm' || key === 'M') {
      callbacks.onToggleMute();
      return;
    }

    if (state.screen !== 'desk') {
      if (key === 'Enter' && state.screen === 'howto') {
        event.preventDefault();
        callbacks.onCloseHowto();
      }
      return;
    }

    if (state.caseSolved) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        callbacks.onNextCase();
      }
      return;
    }

    const maxIdx = state.dispatch.letterCount - 1;
    if (key === 'ArrowRight') {
      event.preventDefault();
      state.keyboardMode = true;
      state.cursorIndex = Math.min(maxIdx, state.cursorIndex + 1);
      callbacks.onCursorMove();
      return;
    }

    if (key === 'ArrowLeft') {
      event.preventDefault();
      state.keyboardMode = true;
      state.cursorIndex = Math.max(0, state.cursorIndex - 1);
      callbacks.onCursorMove();
      return;
    }

    if (key === ' ') {
      event.preventDefault();
      state.keyboardMode = true;
      if (state.anchorIndex === null) {
        const existingBar = findBarContaining(state.bars, state.cursorIndex);
        if (existingBar !== -1) {
          callbacks.onLiftBar(existingBar);
        } else {
          state.anchorIndex = state.cursorIndex;
          callbacks.onCursorMove();
        }
      } else {
        const start = state.anchorIndex;
        const end = state.cursorIndex;
        state.anchorIndex = null;
        callbacks.onPaintBar(start, end);
      }
      return;
    }

    if (key === 'Enter') {
      event.preventDefault();
      const start = state.anchorIndex !== null ? state.anchorIndex : state.cursorIndex;
      const end = state.cursorIndex;
      state.anchorIndex = null;
      callbacks.onPaintBar(start, end);
      return;
    }

    if (key === 'Backspace' || key === 'z' || key === 'Z') {
      event.preventDefault();
      if (state.anchorIndex !== null) {
        state.anchorIndex = null;
        callbacks.onCursorMove();
      } else {
        callbacks.onUndo();
      }
      return;
    }

    if (key === 'r' || key === 'R') {
      event.preventDefault();
      callbacks.onClear();
      return;
    }

    if (key === 'h' || key === 'H') {
      event.preventDefault();
      callbacks.onHint();
    }
  });
}
