import {
  state,
  shuffleArray,
  normalizeChinese,
  normalizePosLabel,
  normalizeHskValue,
  normalizeLessonValue,
  escapeHtml,
  saveVocab,
  showToast,
  speakChinese
} from './storage.js';
import { renderVocabList, updateVocabProgressStats } from './vocab.js';

let startHandwritingHandler = null;
export function registerHandwritingStarter(fn) {
  startHandwritingHandler = fn;
}

export function getFilteredVocab() {
  const posFilter = state.quizPosFilter || 'all';
  const topicFilter = state.quizTopicFilter || 'all';
  const hskFilter = state.quizHskFilter || 'all';
  const lessonFilter = state.quizLessonFilter || 'all';
  return state.vocab.filter(v => {
    if (state.vocabFilter === 'unlearned' && v.learned) return false;
    if (state.vocabFilter === 'learned' && !v.learned) return false;
    if (posFilter !== 'all' && normalizePosLabel(v.pos || v.slot || '') !== posFilter) return false;
    if (topicFilter !== 'all' && (v.topic || '') !== topicFilter) return false;
    if (hskFilter !== 'all' && normalizeHskValue(v.hsk || '') !== hskFilter) return false;
    if (lessonFilter !== 'all' && normalizeLessonValue(v.lesson || '') !== lessonFilter) return false;
    return true;
  });
}

export function getSrsDueVocabList() {
  const now = Date.now();
  return getFilteredVocab().filter(v => {
    const hasHistory = Boolean(v.learned) || (Number(v.repetition) || 0) > 0 || (Number(v.nextReview) || 0) > 0;
    return hasHistory && (Number(v.nextReview) || 0) <= now;
  });
}

export function updateWrongQuizButtonUI() {
  const countEl = document.getElementById('quiz-wrong-count');
  if (!countEl) return;
  const wrongTotal = state.vocab.filter(v => (Number(v.wrongCount) || 0) > 0).length;
  countEl.textContent = String(wrongTotal);
}

export function updateSrsDueButtonUI() {
  const countEl = document.getElementById('quiz-srs-due-count');
  if (!countEl) return;
  countEl.textContent = String(getSrsDueVocabList().length);
}

export function updateQuizDeckInfoUI() {
  const el = document.getElementById('quiz-deck-info');
  if (!el) return;
  const count = getFilteredVocab().length;
  const parts = [`Đang ôn: ${count} thẻ`];
  if (state.quizPosFilter !== 'all') parts.push(state.quizPosFilter);
  if (state.quizTopicFilter !== 'all') parts.push(state.quizTopicFilter);
  if (state.quizHskFilter !== 'all') parts.push(state.quizHskFilter);
  if (state.quizLessonFilter !== 'all') parts.push(`Bài ${state.quizLessonFilter}`);
  el.textContent = parts.join(' - ');
  updateWrongQuizButtonUI();
  updateSrsDueButtonUI();
}

export function updatePinyinModeUI() {
  document.querySelectorAll('.pinyin-mode-btn').forEach(btn => {
    const active = btn.dataset.pinyinMode === state.pinyinQuizMode;
    btn.className = active
      ? 'pinyin-mode-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
      : 'pinyin-mode-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
  if (state.quiz.active) renderCurrentQuizPinyin();
  const fcArea = document.getElementById('flashcard-area');
  if (fcArea && !fcArea.classList.contains('hidden')) updateFlashcardFrontPinyin();
}

export function updateVocabFilterUI() {
  document.querySelectorAll('.vocab-filter-btn').forEach(btn => {
    const active = btn.dataset.vocabFilter === state.vocabFilter;
    btn.className = active
      ? 'vocab-filter-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
      : 'vocab-filter-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
}

export function updateQuizFormatUI() {
  document.querySelectorAll('.quiz-format-btn').forEach(btn => {
    const active = btn.dataset.quizFormat === state.quizFormat;
    btn.className = active
      ? 'quiz-format-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
      : 'quiz-format-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
}

export function updateQuizDirectionUI() {
  document.querySelectorAll('.quiz-dir-btn').forEach(btn => {
    const active = btn.dataset.quizDir === state.quizDirection;
    btn.className = active
      ? 'quiz-dir-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
      : 'quiz-dir-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
}

export function updateLearnedToggleButton(btn, isLearned) {
  if (!btn) return;
  if (isLearned) {
    btn.className = 'px-2.5 py-1 rounded-full text-xs font-semibold border transition flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50';
    btn.innerHTML = `<i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i><span>Đã học</span>`;
  } else {
    btn.className = 'px-2.5 py-1 rounded-full text-xs font-medium border transition flex items-center gap-1 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700';
    btn.innerHTML = `<i data-lucide="circle" class="w-3.5 h-3.5"></i><span>Chưa học</span>`;
  }
  if (window.lucide) window.lucide.createIcons({ root: btn });
}

export function toggleVocabLearned(vocabItem) {
  if (!vocabItem) return;
  const target = state.vocab.find(v => v.id === vocabItem.id) || state.vocab.find(v => v.hanzi === vocabItem.hanzi);
  if (!target) return;
  target.learned = !target.learned;
  vocabItem.learned = target.learned;
  if (target.learned) {
    target.wrongCount = 0;
    vocabItem.wrongCount = 0;
  }
  saveVocab();
  if (state.activeTab === 'vocab') renderVocabList();
  updateVocabProgressStats();
  updateWrongQuizButtonUI();
  updateSrsDueButtonUI();
  return target.learned;
}

export function updateQuizLearnedBtn() {
  const q = state.quiz.questions[state.quiz.currentIndex];
  const btn = document.getElementById('btn-quiz-toggle-learned');
  if (!q || !btn) return;
  const actual = state.vocab.find(v => v.id === q.id) || q;
  updateLearnedToggleButton(btn, Boolean(actual.learned));
}

const SRS_STEPS_DAYS = [1, 3, 7, 15];

export function recordVocabAnswerResult(vocabItem, isCorrect) {
  if (!vocabItem) return;
  const target = state.vocab.find(v => v.id === vocabItem.id) || state.vocab.find(v => v.hanzi === vocabItem.hanzi);
  if (!target) return;

  let ease = Number(target.easeFactor) > 0 ? Number(target.easeFactor) : 2.5;
  let rep = Math.max(0, Number(target.repetition) || 0);
  let interval = Math.max(0, Number(target.interval) || 0);

  if (isCorrect) {
    target.correctStreak = (Number(target.correctStreak) || 0) + 1;
    rep += 1;
    if (rep <= SRS_STEPS_DAYS.length) {
      interval = SRS_STEPS_DAYS[rep - 1];
    } else {
      interval = Math.max(15, Math.round(interval * ease));
    }
    ease = Math.min(3.0, +(ease + 0.05).toFixed(2));
    target.nextReview = Date.now() + interval * 24 * 60 * 60 * 1000;

    if ((Number(target.wrongCount) || 0) > 0) {
      target.wrongCount = Math.max(0, (Number(target.wrongCount) || 0) - 1);
    }
    if (state.autoMarkLearned && target.correctStreak >= 2 && !target.learned) {
      target.learned = true;
      target.wrongCount = 0;
      showToast(`Đã tự động đánh dấu "${target.hanzi}" là Đã học!`, 'success');
    }
  } else {
    target.correctStreak = 0;
    rep = 0;
    interval = 0;
    ease = Math.max(1.3, +(ease - 0.2).toFixed(2));
    target.nextReview = Date.now();
    target.wrongCount = (Number(target.wrongCount) || 0) + 1;
  }

  target.repetition = rep;
  target.interval = interval;
  target.easeFactor = ease;

  vocabItem.correctStreak = target.correctStreak;
  vocabItem.wrongCount = target.wrongCount;
  vocabItem.learned = target.learned;
  vocabItem.repetition = rep;
  vocabItem.interval = interval;
  vocabItem.easeFactor = ease;
  vocabItem.nextReview = target.nextReview;

  saveVocab();
  if (state.activeTab === 'vocab') renderVocabList();
  updateVocabProgressStats();
  updateWrongQuizButtonUI();
  updateSrsDueButtonUI();
}

function pickUniqueMeaningDistractors(targetItem, count = 3) {
  const targetMeaning = String(targetItem.meaning || '').trim().toLowerCase();
  const targetPos = normalizePosLabel(targetItem.pos || targetItem.slot || '');
  const usedMeanings = new Set([targetMeaning]);
  const usedHanzi = new Set([String(targetItem.hanzi || '').trim()]);
  const picked = [];
  const pickedIds = new Set([targetItem.id]);

  const allCandidates = shuffleArray(state.vocab.filter(v => v.id !== targetItem.id));
  const samePosCandidates = targetPos
    ? allCandidates.filter(v => normalizePosLabel(v.pos || v.slot || '') === targetPos)
    : [];
  const otherPosCandidates = targetPos
    ? allCandidates.filter(v => normalizePosLabel(v.pos || v.slot || '') !== targetPos)
    : allCandidates;

  const tryPickUnique = (list) => {
    for (const cand of list) {
      if (picked.length >= count) break;
      if (pickedIds.has(cand.id)) continue;
      const m = String(cand.meaning || '').trim().toLowerCase();
      const h = String(cand.hanzi || '').trim();
      if (!usedMeanings.has(m) && !usedHanzi.has(h)) {
        usedMeanings.add(m);
        usedHanzi.add(h);
        picked.push(cand);
        pickedIds.add(cand.id);
      }
    }
  };

  tryPickUnique(samePosCandidates);
  if (picked.length < count) tryPickUnique(otherPosCandidates);

  if (picked.length < count) {
    for (const cand of allCandidates) {
      if (picked.length >= count) break;
      if (!pickedIds.has(cand.id)) {
        picked.push(cand);
        pickedIds.add(cand.id);
      }
    }
  }
  return picked;
}

export function startQuiz(mode, customList = null) {
  if (state.vocab.length === 0) {
    document.getElementById('quiz-empty')?.classList.remove('hidden');
    showToast('Kho từ vựng đang trống!', 'error');
    return;
  }

  const sourceList = customList || getFilteredVocab();
  if (sourceList.length === 0) {
    showToast('Không có từ nào phù hợp với bộ lọc hiện tại!', 'info');
    return;
  }

  const preserveOrder = mode === 'wrong';
  let pool = preserveOrder ? [...sourceList] : shuffleArray(sourceList);
  if (mode === 'quick10' && !customList) {
    pool = pool.slice(0, Math.min(10, pool.length));
  }

  if (state.quizFormat === 'handwriting') {
    if (typeof startHandwritingHandler === 'function') {
      startHandwritingHandler(pool, preserveOrder);
    }
    return;
  }
  if (state.quizFormat === 'flashcard') {
    startFlashcardMode(pool, mode);
    return;
  }

  state.quiz = {
    active: true,
    mode,
    questions: pool,
    currentIndex: 0,
    score: 0,
    missed: [],
    answered: false,
    options: []
  };

  document.getElementById('hw-mode-area')?.classList.add('hidden');
  document.getElementById('flashcard-area')?.classList.add('hidden');
  document.getElementById('quiz-empty')?.classList.add('hidden');
  document.getElementById('quiz-summary')?.classList.add('hidden');
  document.getElementById('quiz-stage')?.classList.remove('hidden');

  renderQuizQuestion();
}

export function startSrsDueQuiz() {
  const dueList = getSrsDueVocabList().sort((a, b) => (Number(a.nextReview) || 0) - (Number(b.nextReview) || 0));
  if (dueList.length === 0) {
    showToast('Tuyệt vời! Hôm nay không có từ nào đến hạn ôn tập.', 'info');
    return;
  }
  startQuiz('srs', dueList);
}

export function startWrongVocabQuiz() {
  const wrongList = state.vocab
    .filter(v => (Number(v.wrongCount) || 0) > 0)
    .sort((a, b) => (Number(b.wrongCount) || 0) - (Number(a.wrongCount) || 0));
  if (wrongList.length === 0) {
    showToast('Chưa có từ nào từng trả lời sai!', 'info');
    return;
  }
  startQuiz('wrong', wrongList);
}

export function renderCurrentQuizPinyin() {
  const q = state.quiz.questions[state.quiz.currentIndex];
  const pinyinEl = document.getElementById('quiz-pinyin');
  const noteEl = document.getElementById('quiz-note');
  if (!q || !pinyinEl || !noteEl) return;

  if ((state.quizDirection === 'vi-zh' || state.quizDirection === 'audio-zh') && !state.quiz.answered) {
    pinyinEl.textContent = '';
    noteEl.textContent = '';
    return;
  }

  const showPinyin = state.pinyinQuizMode === 'always' || (state.pinyinQuizMode === 'after' && state.quiz.answered);
  pinyinEl.textContent = showPinyin ? (q.pinyin || '') : '';
  noteEl.textContent = state.quiz.answered && q.note ? `Ghi chú: ${q.note}` : '';
}

export function renderQuizQuestion() {
  const q = state.quiz.questions[state.quiz.currentIndex];
  const total = state.quiz.questions.length;
  state.quiz.answered = false;

  const modeLabels = {
    quick10: 'Quiz nhanh (10 từ)',
    all: 'Ôn toàn bộ kho từ',
    missed: 'Ôn lại từ sai',
    wrong: 'Ôn từ hay sai',
    srs: 'Ôn từ đến hạn (SRS)'
  };
  document.getElementById('quiz-mode-label').textContent = modeLabels[state.quiz.mode] || 'Ôn tập';
  document.getElementById('quiz-progress-text').textContent = `Câu ${state.quiz.currentIndex + 1} / ${total}`;
  document.getElementById('quiz-progress-bar').style.width = `${((state.quiz.currentIndex + 1) / total) * 100}%`;

  const promptEl = document.getElementById('quiz-hanzi');
  const audioPromptBtn = document.getElementById('btn-quiz-audio-prompt');
  const speakBtn = document.getElementById('btn-quiz-speak');
  const useTyping = state.quizFormat === 'typing' || state.vocab.length < 4;

  if (state.quizDirection === 'audio-zh') {
    promptEl.className = 'hidden font-hanzi text-6xl sm:text-7xl font-bold tracking-wide text-slate-900 dark:text-white select-all';
    promptEl.textContent = q.hanzi;
    audioPromptBtn?.classList.remove('hidden');
    if (speakBtn) speakBtn.classList.add('hidden');
    if (q?.hanzi) speakChinese(q.hanzi);
  } else if (state.quizDirection === 'vi-zh') {
    promptEl.className = 'text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white';
    promptEl.textContent = q.meaning;
    audioPromptBtn?.classList.add('hidden');
    if (speakBtn) speakBtn.classList.add('hidden');
  } else {
    promptEl.className = 'font-hanzi text-6xl sm:text-7xl font-bold tracking-wide text-slate-900 dark:text-white select-all';
    promptEl.textContent = q.hanzi;
    audioPromptBtn?.classList.add('hidden');
    if (speakBtn) speakBtn.classList.toggle('hidden', useTyping);
    if (state.autoSpeak && !useTyping && q?.hanzi) {
      speakChinese(q.hanzi);
    }
  }

  renderCurrentQuizPinyin();
  updateQuizLearnedBtn();

  document.getElementById('quiz-feedback')?.classList.add('hidden');

  const optionsContainer = document.getElementById('quiz-options');
  const selfCheckContainer = document.getElementById('quiz-selfcheck');

  if (!useTyping) {
    selfCheckContainer.classList.add('hidden');
    optionsContainer.classList.remove('hidden');

    const distractors = pickUniqueMeaningDistractors(q, 3);
    const options = shuffleArray([q, ...distractors]);
    state.quiz.options = options;

    optionsContainer.innerHTML = options.map((opt, idx) => `
      <button type="button" data-opt-idx="${idx}"
        class="quiz-opt-btn group text-left p-4 rounded-xl border-2 border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition flex items-center gap-3">
        <span class="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0 group-hover:border-blue-400 group-hover:text-blue-600">${idx + 1}</span>
        ${state.quizDirection === 'vi-zh'
          ? `<span class="font-hanzi text-2xl font-bold text-slate-800 dark:text-slate-100">${escapeHtml(opt.hanzi)}</span>`
          : `<span class="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100">${escapeHtml(opt.meaning)}</span>`}
      </button>
    `).join('');
  } else {
    optionsContainer.classList.add('hidden');
    selfCheckContainer.classList.remove('hidden');
    const inp = document.getElementById('quiz-selfcheck-input');
    inp.value = '';
    inp.disabled = false;
    inp.placeholder = state.quizDirection === 'vi-zh'
      ? 'Gõ Hán tự (chữ Trung) tương ứng...'
      : state.quizDirection === 'audio-zh'
        ? 'Gõ Hán tự hoặc nghĩa tiếng Việt vừa nghe...'
        : 'Nhập nghĩa tiếng Việt của từ này...';
    setTimeout(() => inp.focus(), 50);
  }
}

export function selectQuizOption(idx) {
  if (!state.quiz.active || state.quiz.answered) return;
  const q = state.quiz.questions[state.quiz.currentIndex];
  const chosen = state.quiz.options[idx];
  if (!chosen) return;

  state.quiz.answered = true;
  const isCorrect = chosen.id === q.id;

  if (isCorrect) state.quiz.score++;
  else state.quiz.missed.push(q);
  recordVocabAnswerResult(q, isCorrect);
  updateQuizLearnedBtn();

  document.querySelectorAll('.quiz-opt-btn').forEach((btn, i) => {
    btn.disabled = true;
    const opt = state.quiz.options[i];
    if (opt.id === q.id) {
      btn.className = 'quiz-opt-btn text-left p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200 transition flex items-center gap-3';
    } else if (i === idx && !isCorrect) {
      btn.className = 'quiz-opt-btn text-left p-4 rounded-xl border-2 border-rose-500 bg-rose-50 dark:bg-rose-900/30 text-rose-800 dark:text-rose-200 transition flex items-center gap-3';
    } else {
      btn.className = 'quiz-opt-btn text-left p-4 rounded-xl border-2 border-slate-200 dark:border-slate-800 opacity-50 transition flex items-center gap-3';
    }
  });

  showQuizFeedback(isCorrect, q);
}

export function handleSelfCheckSubmit() {
  if (!state.quiz.active || state.quiz.answered) return;
  const q = state.quiz.questions[state.quiz.currentIndex];
  const input = document.getElementById('quiz-selfcheck-input');
  const rawVal = input.value.trim();
  if (!rawVal) return;

  state.quiz.answered = true;
  input.disabled = true;

  let isCorrect = false;
  const normInputZh = normalizeChinese(rawVal);
  const normTargetZh = normalizeChinese(q.hanzi);
  const userNormVi = rawVal.toLowerCase().replace(/\s+/g, ' ');
  const meanings = String(q.meaning || '')
    .split(/[,;]/)
    .map(s => s
      .replace(/\([^)]*\)/g, '')
      .replace(/（[^）]*）/g, '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' '))
    .filter(Boolean);

  if (state.quizDirection === 'vi-zh') {
    isCorrect = normInputZh.length > 0 && normInputZh === normTargetZh;
  } else if (state.quizDirection === 'audio-zh') {
    isCorrect = (normInputZh.length > 0 && normInputZh === normTargetZh) || meanings.some(m => m === userNormVi);
  } else {
    isCorrect = meanings.some(m => m === userNormVi);
  }

  if (isCorrect) state.quiz.score++;
  else state.quiz.missed.push(q);
  recordVocabAnswerResult(q, isCorrect);
  updateQuizLearnedBtn();

  showQuizFeedback(isCorrect, q);
}

export function handleSelfCheckSkip() {
  if (!state.quiz.active || state.quiz.answered) return;
  const q = state.quiz.questions[state.quiz.currentIndex];
  const input = document.getElementById('quiz-selfcheck-input');
  state.quiz.answered = true;
  if (input) input.disabled = true;

  state.quiz.missed.push(q);
  recordVocabAnswerResult(q, false);
  updateQuizLearnedBtn();
  showQuizFeedback(false, q);
}

function showQuizFeedback(isCorrect, q) {
  if (state.quizDirection === 'audio-zh') {
    document.getElementById('quiz-hanzi')?.classList.remove('hidden');
    document.getElementById('btn-quiz-audio-prompt')?.classList.add('hidden');
  }
  renderCurrentQuizPinyin();
  document.getElementById('btn-quiz-speak')?.classList.remove('hidden');

  const useTyping = state.quizFormat === 'typing' || state.vocab.length < 4;
  if (state.autoSpeak && q?.hanzi && (state.quizDirection === 'vi-zh' || useTyping)) {
    speakChinese(q.hanzi);
  }

  const feedbackEl = document.getElementById('quiz-feedback');
  const textEl = document.getElementById('quiz-feedback-text');
  const nextBtn = document.getElementById('btn-quiz-next');

  feedbackEl.classList.remove('hidden');
  if (isCorrect) {
    feedbackEl.className = 'rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200';
    textEl.innerHTML = `<strong>Chính xác!</strong> <span class="font-hanzi font-bold">${escapeHtml(q.hanzi)}</span> (${escapeHtml(q.pinyin || '—')}) = ${escapeHtml(q.meaning)}`;
  } else {
    feedbackEl.className = 'rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200';
    textEl.innerHTML = `<strong>Chưa đúng!</strong> Đáp án chuẩn: <strong class="font-hanzi">${escapeHtml(q.hanzi)}</strong> (${escapeHtml(q.pinyin || '—')}) = <strong>${escapeHtml(q.meaning)}</strong>`;
  }

  const isLast = state.quiz.currentIndex >= state.quiz.questions.length - 1;
  nextBtn.innerHTML = isLast
    ? `<span>Xem kết quả</span><i data-lucide="flag" class="w-4 h-4"></i>`
    : `<span>Câu tiếp theo</span><i data-lucide="arrow-right" class="w-4 h-4"></i>`;
  if (window.lucide) window.lucide.createIcons({ root: feedbackEl });
}

export function nextQuizQuestion() {
  if (!state.quiz.active || !state.quiz.answered) return;
  if (state.quiz.currentIndex < state.quiz.questions.length - 1) {
    state.quiz.currentIndex++;
    renderQuizQuestion();
  } else {
    finishQuiz();
  }
}

export function finishQuiz() {
  state.quiz.active = false;
  document.getElementById('quiz-stage')?.classList.add('hidden');
  document.getElementById('flashcard-area')?.classList.add('hidden');
  const summaryEl = document.getElementById('quiz-summary');
  summaryEl?.classList.remove('hidden');

  const total = state.quiz.questions.length;
  const score = state.quiz.score;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;

  document.getElementById('quiz-summary-score').textContent = `${score} / ${total} (${pct}%)`;
  document.getElementById('quiz-summary-msg').textContent =
    pct === 100 ? 'Xuất sắc! Bạn đã thuộc toàn bộ các Hán tự trong phiên này.'
    : pct >= 70 ? 'Rất tốt! Hãy ôn lại một vài từ chưa nhớ kỹ nhé.'
    : 'Cố lên! Lặp lại thêm 1–2 lần nữa bạn sẽ nhớ chắc chắn.';

  const missedWrapper = document.getElementById('quiz-missed-wrapper');
  const missedList = document.getElementById('quiz-missed-list');
  const retryMissedBtn = document.getElementById('btn-quiz-retry-missed');

  if (state.quiz.missed.length > 0) {
    missedWrapper.classList.remove('hidden');
    retryMissedBtn.classList.remove('hidden');
    missedList.innerHTML = state.quiz.missed.map(m => `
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
    retryMissedBtn.classList.add('hidden');
  }
  if (window.lucide && summaryEl) window.lucide.createIcons({ root: summaryEl });
}

// =========================================================================
// FLASHCARD 3D MODE
// =========================================================================
let fcFlipped = false;

export function isFlashcardFlipped() {
  return fcFlipped;
}

export function startFlashcardMode(pool, mode = 'quick10') {
  state.quiz = {
    active: false,
    mode,
    questions: pool,
    currentIndex: 0,
    score: 0,
    missed: [],
    answered: false,
    options: []
  };

  document.getElementById('hw-mode-area')?.classList.add('hidden');
  document.getElementById('quiz-empty')?.classList.add('hidden');
  document.getElementById('quiz-summary')?.classList.add('hidden');
  document.getElementById('quiz-stage')?.classList.add('hidden');
  document.getElementById('flashcard-area')?.classList.remove('hidden');

  renderFlashcard();
}

export function renderFlashcard() {
  const idx = state.quiz.currentIndex;
  const total = state.quiz.questions.length;
  if (idx >= total) {
    finishQuiz();
    return;
  }

  fcFlipped = false;
  document.getElementById('fc-card')?.classList.remove('is-flipped');

  const item = state.quiz.questions[idx];
  const modeLabels = {
    quick10: 'Flashcard • Quiz nhanh (10 từ)',
    all: 'Flashcard • Ôn toàn bộ',
    missed: 'Flashcard • Ôn lại từ sai',
    wrong: 'Flashcard • Ôn từ hay sai',
    srs: 'Flashcard • Ôn từ đến hạn (SRS)'
  };
  document.getElementById('fc-mode-label').textContent = modeLabels[state.quiz.mode] || 'Flashcard';
  document.getElementById('fc-progress-text').textContent = `Thẻ ${idx + 1} / ${total}`;
  document.getElementById('fc-progress-bar').style.width = `${((idx + 1) / total) * 100}%`;

  const fcFrontPrompt = document.getElementById('fc-hanzi');
  const fcSpeakBtn = document.getElementById('btn-fc-speak');
  const fcAudioPromptBtn = document.getElementById('btn-fc-audio-prompt');

  if (state.quizDirection === 'audio-zh') {
    fcFrontPrompt.className = 'hidden font-hanzi text-6xl sm:text-7xl font-bold text-slate-900 dark:text-white leading-tight';
    fcFrontPrompt.textContent = item.hanzi || '';
    fcSpeakBtn?.classList.add('hidden');
    fcAudioPromptBtn?.classList.remove('hidden');
    if (item?.hanzi) speakChinese(item.hanzi);
  } else if (state.quizDirection === 'vi-zh') {
    fcFrontPrompt.className = 'text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white';
    fcFrontPrompt.textContent = item.meaning || '';
    fcSpeakBtn?.classList.add('hidden');
    fcAudioPromptBtn?.classList.add('hidden');
  } else {
    fcFrontPrompt.className = 'font-hanzi text-6xl sm:text-7xl font-bold text-slate-900 dark:text-white leading-tight';
    fcFrontPrompt.textContent = item.hanzi || '';
    fcSpeakBtn?.classList.remove('hidden');
    fcAudioPromptBtn?.classList.add('hidden');
    if (state.autoSpeak && item?.hanzi) speakChinese(item.hanzi);
  }

  document.getElementById('fc-back-hanzi').textContent = item.hanzi || '';
  document.getElementById('fc-pinyin').textContent = item.pinyin || '';
  document.getElementById('fc-meaning').textContent = item.meaning || '';
  document.getElementById('fc-note').textContent = item.note ? `Ghi chú: ${item.note}` : '';
  updateFlashcardFrontPinyin();

  document.getElementById('fc-actions')?.classList.add('hidden');

  const actual = state.vocab.find(v => v.id === item.id) || item;
  updateLearnedToggleButton(document.getElementById('btn-fc-toggle-learned'), Boolean(actual.learned));
  const fcArea = document.getElementById('flashcard-area');
  if (window.lucide && fcArea) window.lucide.createIcons({ root: fcArea });
}

export function updateFlashcardFrontPinyin() {
  const el = document.getElementById('fc-front-pinyin');
  if (!el) return;
  const item = state.quiz.questions[state.quiz.currentIndex];
  const shouldShow = Boolean(item?.pinyin && state.quizDirection === 'zh-vi' && state.pinyinQuizMode === 'always');
  el.textContent = shouldShow ? item.pinyin : '';
  el.classList.toggle('hidden', !shouldShow);
}

export function flipFlashcard() {
  fcFlipped = !fcFlipped;
  document.getElementById('fc-card')?.classList.toggle('is-flipped', fcFlipped);
  document.getElementById('fc-actions')?.classList.toggle('hidden', !fcFlipped);
  if (fcFlipped && state.autoSpeak && state.quizDirection === 'vi-zh') {
    const item = state.quiz.questions[state.quiz.currentIndex];
    if (item?.hanzi) speakChinese(item.hanzi);
  }
}

export function gradeFlashcard(isRemembered) {
  const item = state.quiz.questions[state.quiz.currentIndex];
  if (!item) return;
  if (isRemembered) {
    state.quiz.score++;
  } else {
    state.quiz.missed.push(item);
  }
  recordVocabAnswerResult(item, isRemembered);
  state.quiz.currentIndex++;
  renderFlashcard();
}
