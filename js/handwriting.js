// ==================== MODULE: HANDWRITING PRACTICE ====================
function getHwVocabData() {
  return getFilteredVocab();
}

function updateHwLearnedBtn() {
  const btn = document.getElementById('btn-hw-toggle-learned');
  const item = hwQueue[hwIndex];
  if (!btn) return;
  if (!item || hwIndex >= hwQueue.length) {
    btn.classList.add('hidden');
    return;
  }
  btn.classList.remove('hidden');
  const actual = state.vocab.find(v => v.id === item.id) || state.vocab.find(v => v.hanzi === item.hanzi) || item;
  updateLearnedToggleButton(btn, Boolean(actual.learned));
}

function toggleCurrentHwLearned() {
  const item = hwQueue[hwIndex];
  if (!item) return;
  toggleVocabLearned(item);
  updateHwLearnedBtn();
}

function drawMiZiGe(ctx, size) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.save();
  ctx.strokeStyle = '#fca5a5';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(size / 2, 0); ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2); ctx.lineTo(size, size / 2);
  ctx.moveTo(0, 0); ctx.lineTo(size, size);
  ctx.moveTo(size, 0); ctx.lineTo(0, size);
  ctx.stroke();
  ctx.restore();
}

let hwInitialTotal = 0;
let hwCanvasCount = 1;
let hwCanvasLogicalSize = 240;
let hwStrokesList = [[]];
let hwStrokeHistory = [];
let hwActiveCanvasIdx = 0;

function ensureHwCanvasHiDPI(canvas, logicalSize = hwCanvasLogicalSize) {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const targetW = Math.round(logicalSize * dpr);
  const targetH = Math.round(logicalSize * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
    canvas.style.width = `${logicalSize}px`;
    canvas.style.height = `${logicalSize}px`;
  }
  return dpr;
}

function redrawHwCanvasAt(idx) {
  const canvas = document.getElementById(`hw-canvas-${idx}`);
  if (!canvas) return;
  const dpr = ensureHwCanvasHiDPI(canvas, hwCanvasLogicalSize);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawMiZiGe(ctx, hwCanvasLogicalSize);
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = hwCanvasCount >= 3 ? 4.5 : 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const strokes = hwStrokesList[idx] || [];
  for (const stroke of strokes) {
    if (!Array.isArray(stroke) || stroke.length === 0) continue;
    ctx.beginPath();
    ctx.moveTo(stroke[0].x, stroke[0].y);
    if (stroke.length === 1) {
      ctx.lineTo(stroke[0].x + 0.01, stroke[0].y);
    } else {
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i].x, stroke[i].y);
      }
    }
    ctx.stroke();
  }
}

function redrawHwCanvas() {
  for (let i = 0; i < hwCanvasCount; i++) {
    redrawHwCanvasAt(i);
  }
}

function clearHwCanvas(idx = null) {
  if (typeof idx === 'number' && idx >= 0 && idx < hwCanvasCount) {
    hwStrokesList[idx] = [];
    hwStrokeHistory = hwStrokeHistory.filter(h => h.canvasIdx !== idx);
    hwCurrentStroke = [];
    redrawHwCanvasAt(idx);
    return;
  }
  hwStrokesList = Array.from({ length: hwCanvasCount }, () => []);
  hwStrokeHistory = [];
  hwCurrentStroke = [];
  redrawHwCanvas();
}

function undoHwStroke(idx = null) {
  if (typeof idx === 'number' && idx >= 0 && idx < hwCanvasCount) {
    const arr = hwStrokesList[idx];
    if (!arr || arr.length === 0) return;
    arr.pop();
    for (let i = hwStrokeHistory.length - 1; i >= 0; i--) {
      if (hwStrokeHistory[i].canvasIdx === idx) {
        hwStrokeHistory.splice(i, 1);
        break;
      }
    }
    redrawHwCanvasAt(idx);
    return;
  }
  const last = hwStrokeHistory.pop();
  const targetIdx = last ? last.canvasIdx : hwActiveCanvasIdx;
  const arr = hwStrokesList[targetIdx];
  if (arr && arr.length > 0) {
    arr.pop();
    redrawHwCanvasAt(targetIdx);
  }
}

function setupHwFreeCanvases(charCount) {
  const grid = document.getElementById('hw-canvas-grid');
  if (!grid) return;
  hwCanvasCount = (charCount >= 2 && charCount <= 4) ? charCount : 1;
  hwCanvasLogicalSize = hwCanvasCount === 1 ? 240 : hwCanvasCount === 2 ? 160 : hwCanvasCount === 3 ? 130 : 108;
  hwStrokesList = Array.from({ length: hwCanvasCount }, () => []);
  hwStrokeHistory = [];
  hwCurrentStroke = [];
  hwActiveCanvasIdx = 0;

  grid.innerHTML = Array.from({ length: hwCanvasCount }, (_, i) => `
    <div class="flex flex-col items-center gap-1.5">
      <canvas id="hw-canvas-${i}" data-hw-canvas-idx="${i}" width="${hwCanvasLogicalSize}" height="${hwCanvasLogicalSize}"
        style="width: ${hwCanvasLogicalSize}px; height: ${hwCanvasLogicalSize}px;"
        class="bg-white border-2 ${i === 0 && hwCanvasCount > 1 ? 'border-indigo-400 dark:border-indigo-500' : 'border-slate-300 dark:border-slate-700'} rounded-2xl cursor-crosshair touch-none shadow-sm transition"></canvas>
      ${hwCanvasCount > 1 ? `
        <div class="flex items-center gap-1">
          <button type="button" onclick="undoHwStroke(${i})" title="Hoàn tác nét ô ${i + 1}" class="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-[11px] font-medium transition">Hoàn tác</button>
          <button type="button" onclick="clearHwCanvas(${i})" title="Xóa ô ${i + 1}" class="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-600 dark:text-slate-300 hover:text-rose-600 text-[11px] font-medium transition">Xóa</button>
        </div>
      ` : ''}
    </div>
  `).join('');

  for (let i = 0; i < hwCanvasCount; i++) {
    const canvas = document.getElementById(`hw-canvas-${i}`);
    if (!canvas) continue;
    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * (hwCanvasLogicalSize / rect.width),
        y: (clientY - rect.top) * (hwCanvasLogicalSize / rect.height)
      };
    };
    const start = (e) => {
      e.preventDefault();
      hwActiveCanvasIdx = i;
      hwDrawing = true;
      if (hwCanvasCount > 1) {
        for (let j = 0; j < hwCanvasCount; j++) {
          const c = document.getElementById(`hw-canvas-${j}`);
          if (c) {
            c.classList.toggle('border-indigo-400', j === i);
            c.classList.toggle('dark:border-indigo-500', j === i);
            c.classList.toggle('border-slate-300', j !== i);
            c.classList.toggle('dark:border-slate-700', j !== i);
          }
        }
      }
      const dpr = ensureHwCanvasHiDPI(canvas, hwCanvasLogicalSize);
      hwCtx = canvas.getContext('2d');
      hwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hwCtx.strokeStyle = '#111827';
      hwCtx.lineWidth = hwCanvasCount >= 3 ? 4.5 : 6;
      hwCtx.lineCap = 'round';
      hwCtx.lineJoin = 'round';
      const p = getPos(e);
      hwCurrentStroke = [p];
      hwCtx.beginPath();
      hwCtx.moveTo(p.x, p.y);
    };
    const move = (e) => {
      if (!hwDrawing || hwActiveCanvasIdx !== i || !hwCtx) return;
      e.preventDefault();
      const p = getPos(e);
      hwCurrentStroke.push(p);
      hwCtx.lineTo(p.x, p.y);
      hwCtx.stroke();
    };
    const end = () => {
      if (hwDrawing && hwActiveCanvasIdx === i && hwCurrentStroke.length > 0) {
        if (!hwStrokesList[i]) hwStrokesList[i] = [];
        hwStrokesList[i].push(hwCurrentStroke);
        hwStrokeHistory.push({ canvasIdx: i });
      }
      hwCurrentStroke = [];
      hwDrawing = false;
    };
    canvas.addEventListener('mousedown', start);
    canvas.addEventListener('mousemove', move);
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', move, { passive: false });
    canvas.addEventListener('touchend', end);
  }
  if (!window.__hwGlobalMouseUpBound) {
    window.__hwGlobalMouseUpBound = true;
    window.addEventListener('mouseup', () => {
      if (hwDrawing && hwCurrentStroke.length > 0) {
        if (!hwStrokesList[hwActiveCanvasIdx]) hwStrokesList[hwActiveCanvasIdx] = [];
        hwStrokesList[hwActiveCanvasIdx].push(hwCurrentStroke);
        hwStrokeHistory.push({ canvasIdx: hwActiveCanvasIdx });
      }
      hwCurrentStroke = [];
      hwDrawing = false;
    });
  }
  redrawHwCanvas();
}

function initHwCanvasEvents() {
  // Handled dynamically per word in setupHwFreeCanvases()
}

function updateHwPinyinDisplay() {
  const item = hwQueue[hwIndex];
  const pinyinEl = document.getElementById('hw-pinyin');
  if (!item || !pinyinEl) return;
  const show = hwBlindMode || state.pinyinQuizMode === 'always' || (state.pinyinQuizMode === 'after' && hwRevealed);
  pinyinEl.innerHTML = show && item.pinyin ? renderColoredPinyin(item.pinyin) : '';
}

function retryHwMissedAsQuiz() {
  if (!Array.isArray(hwMissed) || hwMissed.length === 0) return;
  if (state.quizFormat === 'handwriting') {
    state.quizFormat = 'choice';
    updateQuizFormatUI();
  }
  startQuiz('missed', hwMissed);
}

function startHandwritingMode(customList = null, preserveOrder = false, mode = null) {
  clearAutoNextTimer();
  initHwCanvasEvents();
  if (state.vocab.length === 0) {
    document.getElementById('quiz-empty').classList.remove('hidden');
    return showToast('Kho từ vựng đang trống, hãy thêm từ trước nhé!', 'error');
  }

  if (mode && mode !== 'missed') {
    hwMode = mode;
    if (mode === 'custom' && Array.isArray(customList) && customList.length > 0) {
      hwCustomSourceList = [...customList];
    } else if (mode !== 'custom') {
      hwCustomSourceList = [];
    }
  }

  let list;
  let shouldPreserveOrder = preserveOrder;
  if (Array.isArray(customList) && customList.length > 0) {
    list = customList;
  } else if (hwMode === 'custom' && hwCustomSourceList.length > 0) {
    list = hwCustomSourceList;
  } else if (hwMode === 'wrong') {
    list = state.vocab
      .filter(v => (Number(v.wrongCount) || 0) > 0)
      .sort((a, b) => (Number(b.wrongCount) || 0) - (Number(a.wrongCount) || 0));
    shouldPreserveOrder = true;
  } else if (hwMode === 'srs') {
    const now = Date.now();
    list = getFilteredVocab()
      .filter(v => isVocabDueForSrs(v, now) || (Number(v.wrongCount) || 0) > 0)
      .sort((a, b) => {
        const aDue = (Number(a.nextReview) || 0) <= now ? 0 : 1;
        const bDue = (Number(b.nextReview) || 0) <= now ? 0 : 1;
        if (aDue !== bDue) return aDue - bDue;
        const wrongDiff = (Number(b.wrongCount) || 0) - (Number(a.wrongCount) || 0);
        if (wrongDiff !== 0) return wrongDiff;
        return (Number(a.nextReview) || 0) - (Number(b.nextReview) || 0);
      });
    shouldPreserveOrder = true;
  } else {
    list = getHwVocabData();
  }

  if (!list.length) {
    return showToast('Không có từ nào phù hợp với bộ lọc hiện tại!', 'info');
  }

  let finalQueue = shouldPreserveOrder ? [...list] : shuffleArray(list);
  if (!customList && hwMode === 'quick10') {
    finalQueue = finalQueue.slice(0, Math.min(10, finalQueue.length));
  }
  hwQueue = finalQueue;
  hwInitialTotal = finalQueue.length;
  hwIndex = 0;
  hwMissed = [];
  hwRevealed = false;
  hwStartedAt = Date.now();
  state.quiz.active = false;

  document.getElementById('quiz-empty').classList.add('hidden');
  document.getElementById('quiz-stage').classList.add('hidden');
  document.getElementById('flashcard-area')?.classList.add('hidden');
  document.getElementById('dictation-area')?.classList.add('hidden');
  document.getElementById('quiz-summary').classList.add('hidden');
  document.getElementById('hw-mode-area').classList.remove('hidden');
  document.getElementById('hw-active-view').classList.remove('hidden');
  document.getElementById('hw-summary-view').classList.add('hidden');

  renderHwCard();
}

function renderHwSummary() {
  document.getElementById('hw-active-view').classList.add('hidden');
  document.getElementById('hw-summary-view').classList.remove('hidden');

  const total = hwInitialTotal > 0 ? hwInitialTotal : hwQueue.length;
  const missedCount = hwMissed.length;
  const rememberedCount = Math.max(0, total - missedCount);

  document.getElementById('hw-summary-score').textContent = `Đã nhớ ${rememberedCount} / ${total} từ`;
  const hwTimeEl = document.getElementById('hw-summary-time');
  if (hwTimeEl) {
    hwTimeEl.textContent = hwStartedAt > 0
      ? `Thời gian hoàn thành: ${formatElapsedDuration(Date.now() - hwStartedAt)}`
      : '';
  }
  document.getElementById('hw-summary-msg').textContent = missedCount === 0
    ? 'Xuất sắc! Bạn đã viết và nhớ toàn bộ các Hán tự trong phiên này.'
    : `Có ${missedCount} từ bạn bấm "Chưa nhớ", hãy viết lại hoặc làm Quiz để ghi nhớ chắc chắn nhé.`;

  const missedWrapper = document.getElementById('hw-missed-wrapper');
  const missedList = document.getElementById('hw-missed-list');
  const retryWriteBtn = document.getElementById('btn-hw-retry-missed-write');
  const retryQuizBtn = document.getElementById('btn-hw-retry-missed-quiz');

  if (missedCount > 0) {
    missedWrapper.classList.remove('hidden');
    retryWriteBtn.classList.remove('hidden');
    retryQuizBtn.classList.remove('hidden');
    missedList.innerHTML = hwMissed.map(m => `
      <div class="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/60 flex items-center justify-between gap-2">
        <div>
          <span class="font-hanzi text-xl font-bold text-slate-900 dark:text-white mr-2">${escapeHtml(m.hanzi)}</span>
          <span class="text-xs text-blue-600 dark:text-blue-400">${escapeHtml(m.pinyin || '')}</span>
        </div>
        <span class="text-sm font-medium text-slate-700 dark:text-slate-200">${escapeHtml(m.meaning)}</span>
      </div>
    `).join('');
  } else {
    missedWrapper.classList.add('hidden');
    retryWriteBtn.classList.add('hidden');
    retryQuizBtn.classList.add('hidden');
  }
  window.lucide?.createIcons({ root: document.getElementById('hw-mode-area') });
}

function speakCurrentHw() {
  const item = hwQueue[hwIndex];
  if (item?.hanzi && hwRevealed) speakChinese(item.hanzi);
}

function updateHwSubModeUI() {
  document.querySelectorAll('.hw-submode-btn').forEach(btn => {
    const active = btn.dataset.hwSubmode === state.hwSubMode;
    btn.className = active
      ? 'hw-submode-btn px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm transition'
      : 'hw-submode-btn px-2.5 py-1 rounded-md text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
}

function setHwSubMode(mode) {
  state.hwSubMode = mode === 'quiz' ? 'quiz' : 'free';
  updateHwSubModeUI();
  const hwArea = document.getElementById('hw-mode-area');
  if (hwArea && !hwArea.classList.contains('hidden') && hwQueue.length > 0 && hwIndex < hwQueue.length) {
    renderHwCard();
  }
}

function setHwGradeButtonsVisible(showAll, showAgainOnly = false) {
  document.getElementById('btn-hw-again')?.classList.toggle('hidden', !(showAll || showAgainOnly));
  document.getElementById('btn-hw-hard')?.classList.toggle('hidden', !showAll);
  document.getElementById('btn-hw-good')?.classList.toggle('hidden', !showAll);
  document.getElementById('btn-hw-easy')?.classList.toggle('hidden', !showAll);
}

let hwActiveQuizWriters = [];
let hwActiveQuizCharIdx = 0;
let hwBlindMode = false;

function setHwBlindMode(enabled) {
  hwBlindMode = Boolean(enabled);
  const chk = document.getElementById('chk-hw-blind');
  if (chk && chk.checked !== hwBlindMode) chk.checked = hwBlindMode;
  if (hwBlindMode && state.hwSubMode !== 'quiz') {
    state.hwSubMode = 'quiz';
    updateHwSubModeUI();
  }
  const hwArea = document.getElementById('hw-mode-area');
  if (hwArea && !hwArea.classList.contains('hidden') && hwQueue.length > 0 && hwIndex < hwQueue.length) {
    renderHwCard();
  }
}

function runHwQuizCharAt(charIdx, quizWriters, chars, item) {
  hwActiveQuizCharIdx = charIdx;
  if (charIdx >= quizWriters.length) {
    hwRevealed = true;
    updateHwPinyinDisplay();
    document.getElementById('btn-hw-speak')?.classList.remove('hidden');
    document.getElementById('btn-hw-quiz-hint')?.classList.add('hidden');
    setHwGradeButtonsVisible(true);
    const statusEl = document.getElementById('hw-quiz-status');
    if (statusEl) statusEl.textContent = `Hoàn thành "${item.hanzi}"! Chọn mức độ ghi nhớ (1–4) để tiếp tục.`;
    if (state.autoSpeak && item?.hanzi) speakChinese(item.hanzi);
    return;
  }

  const writer = quizWriters[charIdx];
  const box = document.getElementById(`hw-quiz-char-${charIdx}`);
  if (box) {
    box.classList.add('ring-2', 'ring-indigo-500');
  }
  const statusEl = document.getElementById('hw-quiz-status');
  if (statusEl) {
    statusEl.textContent = hwBlindMode
      ? `Chế độ Viết mù — Chữ ${charIdx + 1}/${chars.length} (sai quá 2 lần sẽ tự gợi ý nét tiếp theo)`
      : `Đang viết chữ thứ ${charIdx + 1}/${chars.length}`;
  }

  let strokeMistakes = 0;
  writer.quiz({
    onCorrectStroke: () => {
      strokeMistakes = 0;
      if (statusEl) {
        statusEl.textContent = hwBlindMode
          ? `Chế độ Viết mù — Chữ ${charIdx + 1}/${chars.length} (Nét chuẩn! Tiếp tục...)`
          : `Đang viết chữ thứ ${charIdx + 1}/${chars.length}`;
      }
    },
    onMistake: () => {
      strokeMistakes++;
      if (statusEl) {
        statusEl.textContent = strokeMistakes > 2
          ? `Sai nét hoặc ngược chiều (${strokeMistakes} lần) — Đang nháy gợi ý nét tiếp theo!`
          : `Sai nét hoặc ngược chiều (${strokeMistakes}/2) — Hãy thử lại theo đúng thứ tự nét!`;
      }
      if (box) {
        box.classList.remove('animate-shake');
        void box.offsetWidth;
        box.classList.add('animate-shake');
      }
    },
    onComplete: () => {
      if (box) {
        box.classList.remove('ring-2', 'ring-indigo-500');
        box.classList.add('ring-2', 'ring-emerald-500');
      }
      runHwQuizCharAt(charIdx + 1, quizWriters, chars, item);
    }
  });
}

function renderHwCard() {
  if (hwIndex >= hwQueue.length) {
    renderHwSummary();
    return;
  }

  hwRevealed = false;
  hwActiveQuizWriters = [];
  hwActiveQuizCharIdx = 0;
  const item = hwQueue[hwIndex];
  const total = hwQueue.length;

  document.getElementById('hw-progress').textContent = `Từ ${hwIndex + 1} / ${total}`;
  document.getElementById('hw-progress-bar').style.width = `${((hwIndex + 1) / total) * 100}%`;
  document.getElementById('hw-meaning').textContent = item.meaning || '';
  document.getElementById('hw-answer-box').innerHTML = '<span class="text-4xl font-bold text-slate-400 dark:text-slate-500">?</span>';

  document.getElementById('btn-hw-speak')?.classList.add('hidden');
  setHwGradeButtonsVisible(false, false);

  const freeCont = document.getElementById('hw-free-container');
  const quizCont = document.getElementById('hw-quiz-container');
  const chars = Array.from(String(item.hanzi || '').trim()).filter(ch => /[\u4e00-\u9fff]/.test(ch));

  if (state.hwSubMode === 'quiz' && typeof HanziWriter !== 'undefined' && chars.length >= 1 && chars.length <= 4) {
    freeCont?.classList.add('hidden');
    quizCont?.classList.remove('hidden');
    document.getElementById('btn-hw-reveal').classList.add('hidden');
    setHwGradeButtonsVisible(false, true);
    document.getElementById('btn-hw-quiz-hint')?.classList.remove('hidden');

    const writersEl = document.getElementById('hw-quiz-writers');
    const size = chars.length === 1 ? 200 : chars.length === 2 ? 150 : chars.length === 3 ? 116 : 96;
    const isDark = document.documentElement.classList.contains('dark');
    const strokeColor = isDark ? '#f8fafc' : '#0f172a';
    const outlineColor = isDark ? '#475569' : '#cbd5e1';

    writersEl.innerHTML = chars.map((_, i) => `<div id="hw-quiz-char-${i}" class="rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 transition flex items-center justify-center"></div>`).join('');
    const quizWriters = chars.map((ch, i) => {
      const boxEl = document.getElementById(`hw-quiz-char-${i}`);
      return HanziWriter.create(boxEl, ch, {
        width: size,
        height: size,
        padding: 6,
        showOutline: !hwBlindMode,
        showCharacter: false,
        showHintAfterMisses: 2,
        strokeColor,
        outlineColor,
        drawingColor: '#4f46e5',
        highlightColor: '#6366f1',
        onLoadCharDataError: () => {
          if (boxEl) {
            boxEl.innerHTML = `<span class="font-hanzi font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.62)}px">${escapeHtml(ch)}</span>`;
          }
          hwRevealed = true;
          updateHwPinyinDisplay();
          document.getElementById('btn-hw-speak')?.classList.remove('hidden');
          document.getElementById('btn-hw-quiz-hint')?.classList.add('hidden');
          setHwGradeButtonsVisible(true);
          const statusEl = document.getElementById('hw-quiz-status');
          if (statusEl) {
            statusEl.textContent = 'Chưa có dữ liệu nét viết cho chữ này — bạn có thể tự chấm điểm bên dưới.';
          }
        }
      });
    });

    hwActiveQuizWriters = quizWriters;
    runHwQuizCharAt(0, quizWriters, chars, item);
  } else {
    freeCont?.classList.remove('hidden');
    quizCont?.classList.add('hidden');
    document.getElementById('btn-hw-reveal').classList.remove('hidden');
    setupHwFreeCanvases(chars.length);
  }

  updateHwPinyinDisplay();
  updateHwLearnedBtn();
  window.lucide?.createIcons({ root: document.getElementById('hw-mode-area') });
}

let hwWriters = [];

async function replayHwStrokeOrder() {
  for (const writer of hwWriters) {
    if (!writer || writer.__loadFailed || typeof writer.animateCharacter !== 'function') continue;
    await new Promise(resolve => {
      try {
        const p = writer.animateCharacter({ onComplete: resolve });
        if (p && typeof p.catch === 'function') p.catch(() => resolve());
      } catch (_) {
        resolve();
      }
    });
  }
}

function revealHwAnswer() {
  const item = hwQueue[hwIndex];
  if (!item) return;
  hwRevealed = true;
  hwWriters = [];

  const answerBox = document.getElementById('hw-answer-box');
  const chars = Array.from(String(item.hanzi || '').trim()).filter(ch => /[\u4e00-\u9fff]/.test(ch));

  if (typeof HanziWriter !== 'undefined' && chars.length >= 1 && chars.length <= 4) {
    const size = chars.length === 1 ? 148 : chars.length === 2 ? 96 : chars.length === 3 ? 56 : 42;
    const isDark = document.documentElement.classList.contains('dark');
    const strokeColor = isDark ? '#f8fafc' : '#0f172a';
    const outlineColor = isDark ? '#334155' : '#cbd5e1';

    answerBox.innerHTML = `
      <div id="hw-writer-row" class="flex flex-nowrap items-center justify-center gap-1.5">
        ${chars.map((_, i) => `<div id="hw-writer-char-${i}" class="rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 flex items-center justify-center"></div>`).join('')}
      </div>
      <div id="hw-writer-error" class="hidden text-[11px] text-amber-600 dark:text-amber-400 mt-1"></div>
      <div class="text-sm font-semibold mt-1.5">${item.pinyin ? renderColoredPinyin(item.pinyin) : ''}</div>
      <button type="button" id="btn-hw-replay-strokes" onclick="replayHwStrokeOrder()" class="mt-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-[11px] font-medium transition inline-flex items-center gap-1">
        <i data-lucide="rotate-ccw" class="w-3 h-3"></i>
        <span>Xem lại nét viết</span>
      </button>
    `;

    let failedChars = 0;
    chars.forEach((ch, i) => {
      const targetEl = document.getElementById(`hw-writer-char-${i}`);
      if (!targetEl) return;
      const writer = HanziWriter.create(targetEl, ch, {
        width: size,
        height: size,
        padding: 4,
        showOutline: true,
        strokeAnimationSpeed: 1.2,
        delayBetweenStrokes: 160,
        strokeColor,
        outlineColor,
        radicalColor: '#4f46e5',
        onLoadCharDataError: () => {
          failedChars++;
          if (hwWriters[i]) hwWriters[i].__loadFailed = true;
          targetEl.innerHTML = `<span class="font-hanzi font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.65)}px">${escapeHtml(ch)}</span>`;
          const errEl = document.getElementById('hw-writer-error');
          if (errEl) {
            errEl.textContent = 'Chưa có dữ liệu nét viết cho chữ này';
            errEl.classList.remove('hidden');
          }
          if (failedChars >= chars.length) {
            document.getElementById('btn-hw-replay-strokes')?.classList.add('hidden');
          }
        }
      });
      hwWriters.push(writer);
    });
    replayHwStrokeOrder();
  } else {
    answerBox.innerHTML = `
      <div class="font-hanzi text-6xl font-bold text-slate-900 dark:text-white leading-tight">${escapeHtml(item.hanzi || '')}</div>
      <div class="text-sm font-semibold mt-2">${item.pinyin ? renderColoredPinyin(item.pinyin) : ''}</div>
    `;
  }

  document.getElementById('btn-hw-speak')?.classList.remove('hidden');
  document.getElementById('btn-hw-reveal').classList.add('hidden');
  setHwGradeButtonsVisible(true);
  updateHwPinyinDisplay();
  window.lucide?.createIcons({ root: document.getElementById('hw-mode-area') });
  if (state.autoSpeak && item?.hanzi) {
    speakChinese(item.hanzi);
  }
}

function gradeHwWord(rating) {
  const item = hwQueue[hwIndex];
  if (!item) return;
  const normRating = typeof rating === 'boolean' ? (rating ? 'good' : 'again') : rating;
  recordVocabAnswerResult(item, normRating);
  if (normRating === 'again') {
    const exists = hwMissed.some(m => m.id === item.id || m.hanzi === item.hanzi);
    if (!exists) hwMissed.push(item);
    hwQueue.push(item);
  }
  hwIndex++;
  renderHwCard();
}
