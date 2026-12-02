import {
  state,
  shuffleArray,
  escapeHtml,
  showToast,
  speakChinese
} from './storage.js';
import {
  getFilteredVocab,
  updateLearnedToggleButton,
  toggleVocabLearned,
  recordVocabAnswerResult,
  updateQuizFormatUI,
  startQuiz
} from './quiz.js';

let hwQueue = [];
let hwIndex = 0;
let hwMissed = [];
let hwRevealed = false;
let hwDrawing = false;
let hwCtx = null;

let hwActiveQuizWriters = [];
let hwActiveQuizCharIdx = 0;
let hwActiveQuizChars = [];
let hwActiveQuizItem = null;

export function isHwRevealed() {
  return hwRevealed;
}

export function getHwQuizWritersCount() {
  return hwActiveQuizWriters.length;
}

export function showHwQuizHint() {
  const writer = hwActiveQuizWriters[hwActiveQuizCharIdx];
  if (writer && typeof writer.showHint === 'function') writer.showHint();
}

export function updateHwSubModeUI() {
  document.querySelectorAll('.hw-submode-btn').forEach(btn => {
    const active = btn.dataset.hwSubmode === state.hwSubMode;
    btn.className = active
      ? 'hw-submode-btn px-2.5 py-1 rounded-lg font-semibold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm transition'
      : 'hw-submode-btn px-2.5 py-1 rounded-lg font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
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

export function toggleCurrentHwLearned() {
  const item = hwQueue[hwIndex];
  if (!item) return;
  toggleVocabLearned(item);
  updateHwLearnedBtn();
}

export function clearHwCanvas() {
  const canvas = document.getElementById('hw-canvas');
  if (!canvas) return;
  hwCtx = canvas.getContext('2d');
  hwCtx.fillStyle = '#ffffff';
  hwCtx.fillRect(0, 0, canvas.width, canvas.height);

  hwCtx.save();
  hwCtx.strokeStyle = '#fca5a5';
  hwCtx.lineWidth = 1;
  hwCtx.setLineDash([5, 5]);
  hwCtx.beginPath();
  hwCtx.moveTo(canvas.width / 2, 0); hwCtx.lineTo(canvas.width / 2, canvas.height);
  hwCtx.moveTo(0, canvas.height / 2); hwCtx.lineTo(canvas.width, canvas.height / 2);
  hwCtx.moveTo(0, 0); hwCtx.lineTo(canvas.width, canvas.height);
  hwCtx.moveTo(canvas.width, 0); hwCtx.lineTo(0, canvas.height);
  hwCtx.stroke();
  hwCtx.restore();

  hwCtx.strokeStyle = '#111827';
  hwCtx.lineWidth = 6;
  hwCtx.lineCap = 'round';
  hwCtx.lineJoin = 'round';
}

export function initHwCanvasEvents() {
  const canvas = document.getElementById('hw-canvas');
  if (!canvas || canvas.dataset.hwBound) return;
  canvas.dataset.hwBound = '1';
  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };
  const start = (e) => {
    e.preventDefault();
    hwDrawing = true;
    const p = getPos(e);
    hwCtx.beginPath();
    hwCtx.moveTo(p.x, p.y);
  };
  const move = (e) => {
    if (!hwDrawing) return;
    e.preventDefault();
    const p = getPos(e);
    hwCtx.lineTo(p.x, p.y);
    hwCtx.stroke();
  };
  const end = () => { hwDrawing = false; };
  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  canvas.addEventListener('touchend', end);
}

export function updateHwPinyinDisplay() {
  const item = hwQueue[hwIndex];
  const pinyinEl = document.getElementById('hw-pinyin');
  if (!item || !pinyinEl) return;
  const show = state.pinyinQuizMode === 'always' || (state.pinyinQuizMode === 'after' && hwRevealed);
  pinyinEl.textContent = show ? (item.pinyin || '') : '';
}

export function retryHwMissedAsQuiz() {
  if (!Array.isArray(hwMissed) || hwMissed.length === 0) return;
  if (state.quizFormat === 'handwriting') {
    state.quizFormat = 'choice';
    updateQuizFormatUI();
  }
  startQuiz('missed', hwMissed);
}

export function retryHwMissedWrite() {
  if (hwMissed.length > 0) startHandwritingMode(hwMissed);
}

export function startHandwritingMode(customList = null, preserveOrder = false) {
  initHwCanvasEvents();
  if (state.vocab.length === 0) {
    document.getElementById('quiz-empty')?.classList.remove('hidden');
    return showToast('Kho từ vựng đang trống, hãy thêm từ trước nhé!', 'error');
  }
  const list = Array.isArray(customList) && customList.length > 0 ? customList : getFilteredVocab();
  if (!list.length) {
    return showToast('Không có từ nào phù hợp với bộ lọc hiện tại!', 'info');
  }

  hwQueue = preserveOrder ? [...list] : shuffleArray(list);
  hwIndex = 0;
  hwMissed = [];
  hwRevealed = false;
  state.quiz.active = false;

  document.getElementById('quiz-empty')?.classList.add('hidden');
  document.getElementById('quiz-stage')?.classList.add('hidden');
  document.getElementById('quiz-summary')?.classList.add('hidden');
  document.getElementById('flashcard-area')?.classList.add('hidden');
  document.getElementById('hw-mode-area')?.classList.remove('hidden');
  document.getElementById('hw-active-view')?.classList.remove('hidden');
  document.getElementById('hw-summary-view')?.classList.add('hidden');

  updateHwSubModeUI();
  renderHwCard();
}

export function speakCurrentHw() {
  const item = hwQueue[hwIndex];
  if (item?.hanzi && hwRevealed) speakChinese(item.hanzi);
}

export async function animateHwQuizCharacters() {
  for (const writer of hwActiveQuizWriters) {
    if (!writer || typeof writer.animateCharacter !== 'function') continue;
    await new Promise(resolve => {
      writer.animateCharacter({ onComplete: resolve });
    });
  }
  if (!hwRevealed && hwActiveQuizWriters.length > 0 && hwActiveQuizCharIdx < hwActiveQuizWriters.length) {
    runHwQuizCharAt(hwActiveQuizCharIdx, hwActiveQuizWriters, hwActiveQuizChars, hwActiveQuizItem);
  }
}

function fallbackHwToFreeCanvas() {
  hwActiveQuizWriters = [];
  document.getElementById('hw-quiz-container')?.classList.add('hidden');
  document.getElementById('hw-free-container')?.classList.remove('hidden');
  document.getElementById('btn-hw-reveal')?.classList.remove('hidden');
  if (!hwRevealed) {
    document.getElementById('btn-hw-pass')?.classList.add('hidden');
    document.getElementById('btn-hw-fail')?.classList.add('hidden');
  }
  clearHwCanvas();
}

function runHwQuizCharAt(charIdx, quizWriters, chars, item) {
  hwActiveQuizCharIdx = charIdx;
  if (charIdx >= quizWriters.length) {
    hwRevealed = true;
    updateHwPinyinDisplay();
    document.getElementById('btn-hw-speak')?.classList.remove('hidden');
    document.getElementById('btn-hw-quiz-hint')?.classList.add('hidden');
    document.getElementById('btn-hw-pass')?.classList.remove('hidden');
    document.getElementById('btn-hw-fail')?.classList.remove('hidden');
    const statusEl = document.getElementById('hw-quiz-status');
    if (statusEl) statusEl.textContent = `Hoàn thành "${item.hanzi}"! Bấm Đã nhớ hoặc Chưa nhớ để tiếp tục.`;
    if (state.autoSpeak && item?.hanzi) speakChinese(item.hanzi);
    return;
  }

  const writer = quizWriters[charIdx];
  const box = document.getElementById(`hw-quiz-char-${charIdx}`);
  if (box) box.classList.add('ring-2', 'ring-indigo-500');
  const statusEl = document.getElementById('hw-quiz-status');
  if (statusEl) statusEl.textContent = `Đang viết chữ thứ ${charIdx + 1}/${chars.length}`;

  writer.quiz({
    onMistake: () => {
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

export function renderHwCard() {
  if (hwIndex >= hwQueue.length) {
    renderHwSummary();
    return;
  }

  hwRevealed = false;
  hwActiveQuizWriters = [];
  hwActiveQuizCharIdx = 0;
  const item = hwQueue[hwIndex];
  hwActiveQuizItem = item;
  const total = hwQueue.length;

  document.getElementById('hw-progress').textContent = `Từ ${hwIndex + 1} / ${total}`;
  document.getElementById('hw-progress-bar').style.width = `${((hwIndex + 1) / total) * 100}%`;
  document.getElementById('hw-meaning').textContent = item.meaning || '';
  document.getElementById('hw-answer-box').innerHTML = '<span class="text-4xl font-bold text-slate-400 dark:text-slate-500">?</span>';

  document.getElementById('btn-hw-speak')?.classList.add('hidden');
  document.getElementById('btn-hw-pass')?.classList.add('hidden');
  document.getElementById('btn-hw-fail')?.classList.add('hidden');

  const freeCont = document.getElementById('hw-free-container');
  const quizCont = document.getElementById('hw-quiz-container');
  const chars = Array.from(String(item.hanzi || '').trim()).filter(ch => /[\u4e00-\u9fff]/.test(ch));
  hwActiveQuizChars = chars;

  if (state.hwSubMode === 'quiz' && typeof window.HanziWriter !== 'undefined' && chars.length >= 1 && chars.length <= 4) {
    freeCont?.classList.add('hidden');
    quizCont?.classList.remove('hidden');
    document.getElementById('btn-hw-reveal')?.classList.add('hidden');
    document.getElementById('btn-hw-fail')?.classList.remove('hidden');
    document.getElementById('btn-hw-quiz-hint')?.classList.remove('hidden');

    const writersEl = document.getElementById('hw-quiz-writers');
    const size = chars.length === 1 ? 200 : chars.length === 2 ? 150 : chars.length === 3 ? 116 : 96;
    const isDark = document.documentElement.classList.contains('dark');
    const strokeColor = isDark ? '#f8fafc' : '#0f172a';
    const outlineColor = isDark ? '#475569' : '#cbd5e1';

    writersEl.innerHTML = chars.map((_, i) => `<div id="hw-quiz-char-${i}" class="rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 transition"></div>`).join('');
    let fellBack = false;
    const quizWriters = chars.map((ch, i) => window.HanziWriter.create(document.getElementById(`hw-quiz-char-${i}`), ch, {
      width: size,
      height: size,
      padding: 6,
      showOutline: true,
      showCharacter: false,
      showHintAfterMisses: 3,
      strokeColor,
      outlineColor,
      drawingColor: '#4f46e5',
      highlightColor: '#6366f1',
      onLoadCharDataError: () => {
        if (!fellBack) {
          fellBack = true;
          fallbackHwToFreeCanvas();
        }
      }
    }));

    hwActiveQuizWriters = quizWriters;
    runHwQuizCharAt(0, quizWriters, chars, item);
  } else {
    fallbackHwToFreeCanvas();
  }

  updateHwPinyinDisplay();
  updateHwLearnedBtn();
  const hwArea = document.getElementById('hw-mode-area');
  if (window.lucide && hwArea) window.lucide.createIcons({ root: hwArea });
}

export function revealHwAnswer() {
  const item = hwQueue[hwIndex];
  if (!item) return;
  hwRevealed = true;
  document.getElementById('hw-answer-box').innerHTML = `
    <div class="font-hanzi text-6xl font-bold text-slate-900 dark:text-white leading-tight">${escapeHtml(item.hanzi || '')}</div>
    <div class="text-sm text-indigo-600 dark:text-indigo-400 font-semibold mt-2">${escapeHtml(item.pinyin || '')}</div>
  `;
  document.getElementById('btn-hw-speak')?.classList.remove('hidden');
  document.getElementById('btn-hw-reveal')?.classList.add('hidden');
  document.getElementById('btn-hw-pass')?.classList.remove('hidden');
  document.getElementById('btn-hw-fail')?.classList.remove('hidden');
  updateHwPinyinDisplay();
  if (state.autoSpeak && item?.hanzi) speakChinese(item.hanzi);
}

export function gradeHwWord(isRemembered) {
  const item = hwQueue[hwIndex];
  if (!item) return;
  recordVocabAnswerResult(item, isRemembered);
  if (!isRemembered) {
    const exists = hwMissed.some(m => m.id === item.id || m.hanzi === item.hanzi);
    if (!exists) hwMissed.push(item);
  }
  hwIndex++;
  renderHwCard();
}

function renderHwSummary() {
  document.getElementById('hw-active-view')?.classList.add('hidden');
  const summaryView = document.getElementById('hw-summary-view');
  summaryView?.classList.remove('hidden');

  const total = hwQueue.length;
  const missedCount = hwMissed.length;
  const rememberedCount = total - missedCount;

  document.getElementById('hw-summary-score').textContent = `Đã nhớ ${rememberedCount} / ${total} từ`;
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
  if (window.lucide && summaryView) window.lucide.createIcons({ root: summaryView });
}
