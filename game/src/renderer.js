// BLACKOUT: Censor's Desk — Tactile Editorial Renderer & Ink Particle Canvas
// Renders the telegram slip, continuous blackout bars, live surviving-letter slots,
// case pips, shift summary ledger, and subtle ink-fleck / stamp-dust effects.

import { findBarContaining, previewSurvivingWithStroke } from './redaction.js';
import { getShiftSummary } from './state.js';

export function createDeskRenderer(dom) {
  const particles = [];
  let rafId = null;

  function resizeFxCanvas() {
    const canvas = dom.fxCanvas;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnInkBurst(x, y, color = '#141311', count = 14) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 1.4 + Math.random() * 3.8;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        size: 2.2 + Math.random() * 3.4,
        alpha: 0.92,
        decay: 0.025 + Math.random() * 0.02,
        color,
      });
    }
    if (!rafId) {
      rafId = requestAnimationFrame(tickParticles);
    }
  }

  function tickParticles() {
    const canvas = dom.fxCanvas;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.11;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
      } else {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        ctx.restore();
      }
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tickParticles);
    } else {
      rafId = null;
    }
  }

  function renderHeader(state) {
    dom.shiftNameLabel.textContent = state.shift.name;
    dom.dailyWireBtn.classList.toggle('active', Boolean(state.isDaily));
    dom.scoreValue.textContent = state.totalScore.toLocaleString('en-US');
    dom.sealsValue.textContent = `${state.parSeals}/${state.shift.cases.length}`;
    dom.muteIcon.textContent = state.muted ? '✕' : '♪';

    dom.casePips.innerHTML = '';
    state.shift.cases.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'case-pip';
      btn.dataset.caseIndex = String(idx);
      const result = state.results.find((r) => r.code === c.code);
      if (idx === state.caseIndex && state.screen === 'desk') {
        btn.classList.add('active');
      } else if (result) {
        btn.classList.add(result.isPar ? 'done-par' : 'done');
      }
      btn.textContent = result ? (result.isPar ? '★' : '✓') : `0${idx + 1}`;
      btn.title = `${c.code} (${c.answer.length} letters)`;
      dom.casePips.appendChild(btn);
    });
  }

  function renderDossierRail(state) {
    if (dom.streakPill) {
      dom.streakPill.classList.toggle('hidden', state.parStreak < 1);
      dom.streakPill.textContent = `★ ×${state.parStreak}`;
    }

    if (dom.dossierCaseList) {
      dom.dossierCaseList.innerHTML = '';
      state.shift.cases.forEach((c, idx) => {
        const li = document.createElement('li');
        li.className = 'dossier-case-row';
        li.dataset.caseIndex = String(idx);
        const res = state.results.find((r) => r.code === c.code);
        const isActive = idx === state.caseIndex && state.screen === 'desk';
        if (isActive) li.classList.add('active');
        if (res?.isPar) li.classList.add('solved-par');

        const shortCode = c.code.replace('CABLE ', '').replace('WIRE ', '');
        const wordText = res ? res.answer : `${c.answer.length} LETTERS`;
        const badgeText = res ? (res.isPar ? '★' : '✓') : isActive ? '●' : '·';
        const badgeClass = res?.isPar ? 'par' : isActive ? 'active-dot' : '';

        li.innerHTML = `
          <span class="dossier-row-code">${shortCode}</span>
          <span class="dossier-row-word ${res ? '' : 'pending'}">${wordText}</span>
          <span class="dossier-row-badge ${badgeClass}">${badgeText}</span>
        `;
        dom.dossierCaseList.appendChild(li);
      });
    }

    if (dom.ghostWordChips) {
      dom.ghostWordChips.innerHTML = '';
      if (state.ghostWords.length === 0) {
        const empty = document.createElement('span');
        empty.className = 'ghost-empty';
        empty.textContent = 'Carve any extra real word to log +150';
        dom.ghostWordChips.appendChild(empty);
      } else {
        state.ghostWords.slice(-6).forEach((gw) => {
          const chip = document.createElement('span');
          chip.className = 'ghost-chip';
          chip.textContent = gw;
          dom.ghostWordChips.appendChild(chip);
        });
      }
    }
  }

  function renderBarBudget(state) {
    const { par, maxBars } = state.currentCase;
    const used = state.bars.length;
    dom.barBudget.classList.toggle('over', used > maxBars);
    dom.barPips.innerHTML = '';

    const pipCount = Math.max(maxBars, used);
    for (let i = 0; i < pipCount; i += 1) {
      const pip = document.createElement('span');
      pip.className = 'bar-pip';
      if (i < par) {
        pip.classList.add('par-slot');
      } else if (i < maxBars) {
        pip.classList.add('extra-slot');
      } else {
        pip.classList.add('overflow');
      }
      if (i < used) {
        pip.classList.add('used');
      }
      dom.barPips.appendChild(pip);
    }

    dom.barCounterText.textContent = `${used} / ${maxBars} · PAR ${par}`;
  }

  function renderDispatchBoard(state, previewRange = null, hoveredBarIndex = -1) {
    const { dispatch, bars, revealedHints, caseSolved, cursorIndex, anchorIndex } = state;
    dom.dispatchBoard.innerHTML = '';
    dom.dispatchBoard.classList.toggle('has-bars', bars.length > 0);
    dom.dispatchBoard.classList.toggle('solved', caseSolved);

    const previewMin = previewRange ? Math.min(previewRange[0], previewRange[1]) : -1;
    const previewMax = previewRange ? Math.max(previewRange[0], previewRange[1]) : -1;

    // Group tokens into visual words so lines wrap cleanly between words, never mid-word.
    let currentGroup = document.createElement('span');
    currentGroup.className = 'word-group';
    let lastLetterIdx = -1;

    const tokens = dispatch.tokens;
    for (let t = 0; t < tokens.length; t += 1) {
      const tok = tokens[t];
      if (!tok.isLetter && tok.char === ' ') {
        dom.dispatchBoard.appendChild(currentGroup);
        const spaceEl = document.createElement('span');
        spaceEl.className = 'space-cell';
        const nextLetterIdx = lastLetterIdx + 1;
        const leftBar = findBarContaining(bars, lastLetterIdx);
        const rightBar = findBarContaining(bars, nextLetterIdx);
        if (leftBar !== -1 && leftBar === rightBar) {
          spaceEl.classList.add('redacted');
          spaceEl.dataset.barIndex = String(leftBar);
          if (leftBar === hoveredBarIndex) {
            spaceEl.classList.add('bar-hover');
          }
        }
        if (previewRange && lastLetterIdx >= previewMin && nextLetterIdx <= previewMax) {
          spaceEl.classList.add('preview-ink');
        }
        dom.dispatchBoard.appendChild(spaceEl);
        currentGroup = document.createElement('span');
        currentGroup.className = 'word-group';
        continue;
      }

      const cell = document.createElement('span');
      cell.className = 'letter-cell';
      const idx = tok.letterIndex;
      lastLetterIdx = idx;
      cell.dataset.letterIndex = String(idx);

      const barIdx = findBarContaining(bars, idx);
      if (barIdx !== -1) {
        cell.classList.add('redacted');
        cell.dataset.barIndex = String(barIdx);
        const [bStart, bEnd] = bars[barIdx];
        if (idx === bStart) {
          cell.classList.add('bar-start');
          const tag = document.createElement('span');
          tag.className = 'bar-tag';
          tag.textContent = barIdx === hoveredBarIndex ? '×' : `#${barIdx + 1}`;
          cell.appendChild(tag);
        }
        if (idx === bEnd) {
          cell.classList.add('bar-end');
        }
        if (barIdx === hoveredBarIndex) {
          cell.classList.add('bar-hover');
        }
      } else {
        cell.classList.add('surviving');
      }

      if (revealedHints.includes(idx)) {
        cell.classList.add('hinted');
        const hb = document.createElement('span');
        hb.className = 'hint-badge';
        hb.textContent = 'KEEP';
        cell.appendChild(hb);
      }
      if (!caseSolved && state.keyboardMode && idx === cursorIndex) {
        cell.classList.add('kbd-cursor');
      }
      if (!caseSolved && state.keyboardMode && anchorIndex !== null && idx === anchorIndex) {
        cell.classList.add('kbd-anchor');
      }
      if (previewRange && idx >= previewMin && idx <= previewMax) {
        cell.classList.add('preview-ink');
        if (idx === previewMax) {
          const nib = document.createElement('span');
          nib.className = 'nib-tag';
          nib.textContent = `✎ ${previewMax - previewMin + 1}`;
          cell.appendChild(nib);
        }
      }

      const glyph = document.createElement('span');
      glyph.className = 'glyph-char';
      glyph.textContent = tok.char;
      cell.appendChild(glyph);
      currentGroup.appendChild(cell);
    }

    if (currentGroup.childNodes.length > 0) {
      dom.dispatchBoard.appendChild(currentGroup);
    }
  }

  function renderExtractedMessage(state, previewRange = null) {
    const targetLen = state.currentCase.answer.length;
    const isPreviewing = Boolean(previewRange && !state.caseSolved);
    const active = isPreviewing
      ? previewSurvivingWithStroke(state.dispatch, state.bars, previewRange)
      : state.evaluation;
    const { word } = active;
    dom.extractionCount.textContent = isPreviewing
      ? `PREVIEW: ${word.length} / ${targetLen} LETTERS`
      : `${word.length} / ${targetLen} LETTERS`;
    dom.extractedSlots.innerHTML = '';

    if (word.length > targetLen + 5) {
      const condensed = document.createElement('div');
      condensed.className = 'extract-condensed';
      const clipped = word.length > 26 ? `${word.slice(0, 26)}…` : word;
      condensed.textContent = clipped;
      dom.extractedSlots.appendChild(condensed);
      return;
    }

    const totalSlots = Math.max(targetLen, word.length);
    for (let i = 0; i < totalSlots; i += 1) {
      const tile = document.createElement('span');
      tile.className = 'extract-tile';
      const ch = word[i];
      if (!ch) {
        tile.classList.add('empty-slot');
        tile.textContent = '·';
      } else {
        tile.textContent = ch;
        if (state.caseSolved) {
          tile.classList.add('solved-tile');
        } else if (isPreviewing) {
          tile.classList.add('preview-tile');
        } else if (i >= targetLen) {
          tile.classList.add('overflow-tile');
        }
      }
      dom.extractedSlots.appendChild(tile);
    }
  }

  function renderFeedbackAndStamp(state) {
    const ev = state.evaluation;
    dom.feedbackStrip.className = `feedback-strip status-${ev.status}`;
    dom.feedbackHeadline.textContent = ev.headline;
    dom.feedbackDetail.textContent = ev.detail;

    if (state.caseSolved) {
      const lastRes = state.results[state.results.length - 1];
      const isLastCase = state.caseIndex + 1 >= state.shift.cases.length;
      dom.nextCaseBtn.classList.remove('hidden');
      dom.nextCaseBtn.querySelector('span').textContent = isLastCase
        ? 'FILE SHIFT DOSSIER →'
        : 'NEXT CABLE →';

      dom.stampBadge.classList.remove('hidden');
      dom.stampBadge.classList.toggle('par-seal', Boolean(ev.isPar));
      dom.stampTitle.textContent = ev.isPar ? 'PAR SEAL' : 'DECLASSIFIED';
      dom.stampSub.textContent = ev.isPar
        ? `★ ${ev.barCount}/${state.currentCase.par} BARS · +${lastRes ? lastRes.score : 1350}`
        : `${ev.barCount} BARS · +${lastRes ? lastRes.score : 1000}`;
    } else {
      dom.nextCaseBtn.classList.add('hidden');
      dom.stampBadge.classList.add('hidden');
    }

    dom.undoBtn.disabled = state.caseSolved || state.undoStack.length === 0;
    dom.clearBtn.disabled = state.caseSolved || state.bars.length === 0;
    dom.hintBtn.disabled =
      state.caseSolved || state.revealedHints.length >= state.currentCase.answer.length;
  }

  function renderSummary(state) {
    const summary = getShiftSummary(state);
    dom.summaryGrade.textContent = summary.rank.grade;
    dom.summaryRankTitle.textContent = summary.rank.title;
    dom.summaryShiftName.textContent = summary.shiftName;
    dom.summaryCaption.textContent = summary.rank.caption;
    dom.summaryScore.textContent = summary.totalScore.toLocaleString('en-US');
    dom.summarySeals.textContent = `${summary.parSeals} / ${summary.totalCases}`;
    if (dom.summaryGhosts) {
      const gc = summary.ghostWords.length;
      dom.summaryGhosts.textContent = gc > 0 ? `${gc} (+${gc * 150})` : '0';
    }
    dom.summaryBest.textContent = summary.bestScore.toLocaleString('en-US');

    dom.summaryLedger.innerHTML = '';
    summary.results.forEach((row) => {
      const li = document.createElement('li');
      li.className = 'ledger-row';
      li.innerHTML = `
        <span class="ledger-code">${row.code}</span>
        <span class="ledger-word">${row.answer}</span>
        <span class="ledger-par ${row.isPar ? 'par-hit' : ''}">
          ${row.barsUsed}/${row.par} ${row.isPar ? '★ PAR' : 'BARS'}
        </span>
        <span class="ledger-score">+${row.score}</span>
      `;
      dom.summaryLedger.appendChild(li);
    });
  }

  function renderAll(state, interaction = {}) {
    renderHeader(state);

    const onSummary = state.screen === 'summary';
    const onHowto = state.screen === 'howto';
    dom.deskView.classList.toggle('hidden', onSummary);
    dom.summaryView.classList.toggle('hidden', !onSummary);
    dom.howtoModal.classList.toggle('hidden', !onHowto);

    if (onSummary) {
      renderSummary(state);
      return;
    }

    dom.caseCode.textContent = state.currentCase.code;
    dom.caseOrigin.textContent = state.currentCase.origin;
    dom.clueText.textContent = state.currentCase.clue;
    dom.targetLengthBadge.textContent = `${state.currentCase.answer.length} LETTERS`;

    renderDossierRail(state);
    renderBarBudget(state);
    renderDispatchBoard(
      state,
      interaction.previewRange || null,
      interaction.hoveredBarIndex !== undefined ? interaction.hoveredBarIndex : -1,
    );
    renderExtractedMessage(state, interaction.previewRange || null);
    renderFeedbackAndStamp(state);
  }

  return {
    resizeFxCanvas,
    spawnInkBurst,
    renderAll,
  };
}
