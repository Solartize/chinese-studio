// ==================== MODULE: DEEP MASTERY 3-STAGE + AI ROLEPLAY ====================
const DEEP_STUDY_DEFAULT_BATCH = 5;

const deepState = {
  active: false,
  stage: 1, // 1 | 2 | 3 | 4 (summary)
  sourceMode: 'quick10',
  batch: [],
  grammarId: '',
  statsById: {},
  stage1Queue: [],
  stage1RequeuedIds: new Set(),
  stage1Index: 0,
  stage1Answered: false,
  stage1Current: null,
  stage2Queue: [],
  stage2Index: 0,
  stage2SubMode: 'typing', // 'typing' | 'hanzi'
  stage2Blind: false,
  stage2Answered: false,
  stage2Writers: [],
  stage2ActiveCharIdx: 0,
  showPinyin: true,
  showVi: true,
  roleplay: {
    initialized: false,
    scenarioTitle: '',
    aiRole: '',
    userRole: '',
    messages: [],
    usedWords: new Set(),
    usedGrammar: false,
    turnCount: 0,
    loading: false,
    finished: false,
    summary: null,
    configMissing: false
  },
  srsApplied: false,
  appliedRatings: {},
  startedAt: 0
};

function pickDeepStudyBatch(sourceList, maxCount = DEEP_STUDY_DEFAULT_BATCH) {
  const pool = Array.isArray(sourceList) ? sourceList.filter(v => v && v.hanzi) : [];
  if (pool.length === 0) return [];
  const now = Date.now();
  const limit = Math.max(2, Math.min(6, Number(maxCount) || DEEP_STUDY_DEFAULT_BATCH));

  const sorted = [...pool].sort((a, b) => {
    const aWrong = Number(a.wrongCount) || 0;
    const bWrong = Number(b.wrongCount) || 0;
    if ((aWrong > 0) !== (bWrong > 0)) return bWrong - aWrong;
    if (aWrong !== bWrong) return bWrong - aWrong;

    const aDue = typeof isVocabDueForSrs === 'function' ? (isVocabDueForSrs(a, now) ? 1 : 0) : 0;
    const bDue = typeof isVocabDueForSrs === 'function' ? (isVocabDueForSrs(b, now) ? 1 : 0) : 0;
    if (aDue !== bDue) return bDue - aDue;

    const aNext = Number(a.nextReview) || 0;
    const bNext = Number(b.nextReview) || 0;
    if (aNext !== bNext) return aNext - bNext;
    return 0;
  });

  return sorted.slice(0, Math.min(limit, sorted.length));
}

function pickSuggestedDeepGrammar() {
  if (!Array.isArray(state.grammar) || state.grammar.length === 0) return null;
  if (typeof getDueGrammarList === 'function') {
    const due = getDueGrammarList();
    if (due.length > 0) return due[0];
  }
  const unlearned = state.grammar.find(g => !g.learned);
  return unlearned || state.grammar[0] || null;
}

function getSelectedDeepGrammar() {
  if (!deepState.grammarId) return null;
  return state.grammar.find(g => g.id === deepState.grammarId) || null;
}

function setDeepStudyFocusMode(active) {
  const isOn = Boolean(active);
  document.getElementById('quiz-daily-stats-card')?.classList.toggle('hidden', isOn);
  document.getElementById('quiz-setup-card')?.classList.toggle('hidden', isOn);
}

function buildDeepStage1Item(vocabItem, distractorPool = state.vocab) {
  const cloze = typeof buildClozeContext === 'function'
    ? buildClozeContext(vocabItem)
    : { hasSentence: false, maskedZh: '', fullZh: '', pinyin: '', vi: '' };
  const kind = cloze && cloze.hasSentence ? 'cloze' : 'audio';

  const others = (Array.isArray(distractorPool) ? distractorPool : [])
    .filter(v => v && v.id !== vocabItem.id && v.hanzi && v.hanzi !== vocabItem.hanzi);
  const pickedDistractors = (typeof shuffleArray === 'function' ? shuffleArray(others) : others).slice(0, 3);
  const options = typeof shuffleArray === 'function'
    ? shuffleArray([vocabItem, ...pickedDistractors])
    : [vocabItem, ...pickedDistractors];

  return { vocab: vocabItem, kind, cloze, options };
}

function computeDeepStudySrsRating(wordStat, usedInRoleplay) {
  const s1Wrong = Number(wordStat?.stage1Wrong) || 0;
  const s2Wrong = Number(wordStat?.stage2Wrong) || 0;
  const totalWrong = s1Wrong + s2Wrong;
  if (totalWrong >= 2 || (!usedInRoleplay && totalWrong >= 1)) {
    return 'again';
  }
  if (totalWrong === 0 && usedInRoleplay) {
    return 'good';
  }
  return 'hard';
}

function applyDeepStudySrsResults() {
  if (deepState.srsApplied) return;
  deepState.srsApplied = true;
  deepState.appliedRatings = {};

  deepState.batch.forEach(item => {
    const stat = deepState.statsById[item.id] || { stage1Wrong: 0, stage2Wrong: 0 };
    const used = deepState.roleplay.usedWords.has(item.hanzi);
    const rating = computeDeepStudySrsRating(stat, used);
    deepState.appliedRatings[item.id] = rating;
    if (typeof recordVocabAnswerResult === 'function') {
      recordVocabAnswerResult(item, rating);
    }
    if (typeof incrementDailyReviewCount === 'function') {
      incrementDailyReviewCount();
    }
  });

  if (deepState.grammarId && deepState.roleplay.usedGrammar && typeof updateGrammarSRS === 'function') {
    updateGrammarSRS(deepState.grammarId, 'good');
  }
}

function renderDeepGrammarSelector() {
  const sel = document.getElementById('deep-grammar-select');
  if (!sel) return;
  const opts = [`<option value="">— Không ghép ngữ pháp —</option>`];
  (state.grammar || []).forEach(g => {
    const selected = g.id === deepState.grammarId ? 'selected' : '';
    opts.push(`<option value="${escapeHtml(g.id)}" ${selected}>${escapeHtml(g.name)} (${escapeHtml(g.formula)})</option>`);
  });
  sel.innerHTML = opts.join('');
}

function renderDeepTargetChips() {
  const container = document.getElementById('deep-target-chips');
  if (!container) return;
  const chips = deepState.batch.map(w => {
    const used = deepState.roleplay.usedWords.has(w.hanzi);
    const cls = used
      ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700'
      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700';
    const tip = `${w.pinyin ? w.pinyin + ' — ' : ''}${w.meaning || ''}`;
    return `
      <span title="${escapeHtml(tip)}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold transition ${cls}">
        ${used ? '<i data-lucide="check" class="w-3 h-3 text-emerald-600 dark:text-emerald-300"></i>' : ''}
        <span class="font-hanzi text-sm">${escapeHtml(w.hanzi)}</span>
        <span class="text-[11px] font-normal opacity-75 hidden sm:inline">(${escapeHtml(w.meaning || '')})</span>
      </span>
    `;
  });

  const g = getSelectedDeepGrammar();
  if (g) {
    const usedG = deepState.roleplay.usedGrammar;
    const gCls = usedG
      ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700'
      : 'bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800';
    chips.push(`
      <span title="${escapeHtml(g.name || '')}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold transition ${gCls}">
        ${usedG ? '<i data-lucide="check" class="w-3 h-3"></i>' : '<i data-lucide="layers" class="w-3 h-3"></i>'}
        <span class="font-hanzi">${escapeHtml(g.formula || g.name)}</span>
      </span>
    `);
  }

  container.innerHTML = chips.join('');
  window.lucide?.createIcons({ root: container });
}

function renderDeepStepperUI() {
  document.querySelectorAll('[data-deep-step]').forEach(el => {
    const step = Number(el.dataset.deepStep);
    const isActive = step === deepState.stage;
    const isDone = step < deepState.stage;
    if (isActive) {
      el.className = 'px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-600 text-white shadow-sm transition';
    } else if (isDone) {
      el.className = 'px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 transition';
    } else {
      el.className = 'px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 transition';
    }
  });
  const jumpBtn = document.getElementById('btn-deep-jump-roleplay');
  if (jumpBtn) {
    jumpBtn.classList.toggle('hidden', deepState.stage >= 3);
  }
}

function showDeepStageView(stageNum) {
  document.getElementById('deep-stage1-view')?.classList.toggle('hidden', stageNum !== 1);
  document.getElementById('deep-stage2-view')?.classList.toggle('hidden', stageNum !== 2);
  document.getElementById('deep-stage3-view')?.classList.toggle('hidden', stageNum !== 3);
  document.getElementById('deep-summary-view')?.classList.toggle('hidden', stageNum !== 4);
  renderDeepStepperUI();
  renderDeepTargetChips();
}

function goToDeepStage(stageNum) {
  if (!deepState.active) return;
  deepState.stage2Writers = [];
  if (stageNum === 1) {
    deepState.stage = 1;
    showDeepStageView(1);
    renderDeepStage1Card();
  } else if (stageNum === 2) {
    deepState.stage = 2;
    deepState.stage2Index = 0;
    deepState.stage2Answered = false;
    showDeepStageView(2);
    renderDeepStage2Card();
  } else if (stageNum === 3) {
    deepState.stage = 3;
    showDeepStageView(3);
    if (!deepState.roleplay.initialized && typeof initDeepStage3Roleplay === 'function') {
      initDeepStage3Roleplay('');
    }
  }
}

// ==================== STAGE 1: CONTEXT / AUDIO RECOGNITION ====================
function renderDeepStage1Card() {
  if (deepState.stage1Index >= deepState.stage1Queue.length) {
    goToDeepStage(2);
    return;
  }
  const vocabItem = deepState.stage1Queue[deepState.stage1Index];
  const pool = state.vocab.length >= 4 ? state.vocab : deepState.batch;
  deepState.stage1Current = buildDeepStage1Item(vocabItem, pool);
  deepState.stage1Answered = false;

  const progressEl = document.getElementById('deep-s1-progress');
  const barEl = document.getElementById('deep-s1-progress-bar');
  const total = deepState.stage1Queue.length;
  if (progressEl) progressEl.textContent = `Câu ${deepState.stage1Index + 1} / ${total}`;
  if (barEl) barEl.style.width = `${Math.round(((deepState.stage1Index + 1) / Math.max(1, total)) * 100)}%`;

  const promptEl = document.getElementById('deep-s1-prompt');
  const subEl = document.getElementById('deep-s1-sub');
  const optionsEl = document.getElementById('deep-s1-options');
  const fbEl = document.getElementById('deep-s1-feedback');
  const nextBtn = document.getElementById('btn-deep-s1-next');

  if (fbEl) fbEl.classList.add('hidden');
  if (nextBtn) nextBtn.classList.add('hidden');

  const cur = deepState.stage1Current;
  if (cur.kind === 'cloze') {
    if (promptEl) {
      promptEl.innerHTML = `<div class="font-hanzi text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-relaxed">${escapeHtml(cur.cloze.maskedZh)}</div>`;
    }
    if (subEl) {
      subEl.textContent = cur.cloze.vi ? `Nghĩa câu: ${cur.cloze.vi}` : 'Chọn từ thích hợp điền vào chỗ trống';
    }
  } else {
    if (promptEl) {
      promptEl.innerHTML = `
        <button type="button" data-deep-s1-speak="1" class="px-6 py-4 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 border-2 border-blue-200 dark:border-blue-800 transition inline-flex items-center gap-2.5 shadow-sm">
          <i data-lucide="volume-2" class="w-7 h-7"></i>
          <span class="text-sm font-semibold">Nghe phát âm &amp; chọn từ đúng</span>
        </button>
      `;
    }
    if (subEl) {
      subEl.textContent = 'Bấm nút loa hoặc phím R để nghe lại';
    }
  }

  if (optionsEl) {
    optionsEl.innerHTML = cur.options.map((opt, idx) => `
      <button type="button" data-deep-s1-opt="${escapeHtml(opt.id)}" class="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 hover:border-blue-400 dark:hover:border-blue-500 text-left transition flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="font-hanzi text-xl font-bold text-slate-900 dark:text-white">${escapeHtml(opt.hanzi)}</div>
          <div class="text-xs text-slate-500 dark:text-slate-400 truncate">${escapeHtml(opt.meaning || '')}</div>
        </div>
        <kbd class="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-mono text-slate-400 shrink-0">${idx + 1}</kbd>
      </button>
    `).join('');
  }

  if (cur.kind === 'audio' || state.autoSpeak) {
    const speakText = cur.kind === 'cloze' ? cur.cloze.fullZh : vocabItem.hanzi;
    if (speakText && typeof speakChinese === 'function') speakChinese(speakText);
  }
  window.lucide?.createIcons({ root: document.getElementById('deep-stage1-view') });
}

function submitDeepStage1Answer(selectedId) {
  if (!deepState.active || deepState.stage !== 1 || deepState.stage1Answered) return;
  const cur = deepState.stage1Current;
  if (!cur) return;
  deepState.stage1Answered = true;

  const target = cur.vocab;
  const isCorrect = selectedId === target.id;
  if (!isCorrect) {
    if (!deepState.statsById[target.id]) deepState.statsById[target.id] = { stage1Wrong: 0, stage2Wrong: 0 };
    deepState.statsById[target.id].stage1Wrong += 1;
    if (!deepState.stage1RequeuedIds.has(target.id)) {
      deepState.stage1RequeuedIds.add(target.id);
      deepState.stage1Queue.push(target);
    }
  }

  const fbEl = document.getElementById('deep-s1-feedback');
  if (fbEl) {
    fbEl.classList.remove('hidden');
    fbEl.className = isCorrect
      ? 'rounded-xl p-3.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-sm flex flex-wrap items-center justify-between gap-2'
      : 'rounded-xl p-3.5 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm flex flex-wrap items-center justify-between gap-2';
    fbEl.innerHTML = `
      <div>
        <strong>${isCorrect ? 'Chính xác!' : 'Chưa đúng — sẽ lặp lại cuối Tầng 1.'}</strong>
        <span class="ml-1.5 font-hanzi font-bold">${escapeHtml(target.hanzi)}</span>
        ${target.pinyin ? `<span class="ml-1 font-medium">${renderColoredPinyin(target.pinyin)}</span>` : ''}
        <span class="ml-1">— ${escapeHtml(target.meaning)}</span>
      </div>
    `;
  }
  document.getElementById('btn-deep-s1-next')?.classList.remove('hidden');
  if (typeof speakChinese === 'function' && target.hanzi) {
    speakChinese(cur.kind === 'cloze' && cur.cloze.fullZh ? cur.cloze.fullZh : target.hanzi);
  }
}

function nextDeepStage1Item() {
  if (!deepState.active || deepState.stage !== 1) return;
  deepState.stage1Index += 1;
  renderDeepStage1Card();
}

// ==================== STAGE 2: ACTIVE HANZI PRODUCTION ====================
function updateDeepStage2SubModeUI() {
  document.querySelectorAll('[data-deep-s2-submode]').forEach(btn => {
    const active = btn.dataset.deepS2Submode === deepState.stage2SubMode;
    btn.className = active
      ? 'px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm transition'
      : 'px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
}

function setDeepStage2SubMode(subMode) {
  deepState.stage2SubMode = subMode === 'hanzi' ? 'hanzi' : 'typing';
  updateDeepStage2SubModeUI();
  if (deepState.active && deepState.stage === 2) {
    renderDeepStage2Card();
  }
}

function setDeepStage2Blind(enabled) {
  deepState.stage2Blind = Boolean(enabled);
  if (deepState.active && deepState.stage === 2 && deepState.stage2SubMode === 'hanzi') {
    renderDeepStage2Card();
  }
}

function runDeepStage2HanziAt(idx, writers, chars, item) {
  if (idx >= writers.length) {
    finishDeepStage2Item(true, item);
    return;
  }
  deepState.stage2ActiveCharIdx = idx;
  const statusEl = document.getElementById('deep-s2-hanzi-status');
  if (statusEl) {
    statusEl.textContent = `Viết chữ thứ ${idx + 1} / ${chars.length}`;
  }
  writers[idx].quiz({
    onMistake: () => {
      if (!deepState.statsById[item.id]) deepState.statsById[item.id] = { stage1Wrong: 0, stage2Wrong: 0 };
      deepState.statsById[item.id].stage2Wrong += 1;
    },
    onComplete: () => {
      runDeepStage2HanziAt(idx + 1, writers, chars, item);
    }
  });
}

function renderDeepStage2Card() {
  if (deepState.stage2Index >= deepState.stage2Queue.length) {
    goToDeepStage(3);
    return;
  }
  const item = deepState.stage2Queue[deepState.stage2Index];
  deepState.stage2Answered = false;
  deepState.stage2Writers = [];
  deepState.stage2ActiveCharIdx = 0;

  const total = deepState.stage2Queue.length;
  const progEl = document.getElementById('deep-s2-progress');
  const barEl = document.getElementById('deep-s2-progress-bar');
  if (progEl) progEl.textContent = `Từ ${deepState.stage2Index + 1} / ${total}`;
  if (barEl) barEl.style.width = `${Math.round(((deepState.stage2Index + 1) / Math.max(1, total)) * 100)}%`;

  const meaningEl = document.getElementById('deep-s2-meaning');
  const pinyinEl = document.getElementById('deep-s2-pinyin');
  if (meaningEl) meaningEl.textContent = item.meaning || '';
  if (pinyinEl) pinyinEl.innerHTML = item.pinyin ? renderColoredPinyin(item.pinyin) : '';

  const fbEl = document.getElementById('deep-s2-feedback');
  const nextBtn = document.getElementById('btn-deep-s2-next');
  if (fbEl) fbEl.classList.add('hidden');
  if (nextBtn) nextBtn.classList.add('hidden');

  const typingBox = document.getElementById('deep-s2-typing-box');
  const hanziBox = document.getElementById('deep-s2-hanzi-box');
  const fallbackNote = document.getElementById('deep-s2-fallback-note');
  const chars = Array.from(String(item.hanzi || '').trim()).filter(ch => /[\u4e00-\u9fff]/.test(ch));
  const canUseHanziWriter = deepState.stage2SubMode === 'hanzi'
    && typeof HanziWriter !== 'undefined'
    && chars.length >= 1
    && chars.length <= 4;

  if (canUseHanziWriter) {
    typingBox?.classList.add('hidden');
    hanziBox?.classList.remove('hidden');
    fallbackNote?.classList.add('hidden');
    const writersEl = document.getElementById('deep-s2-writers');
    const size = chars.length === 1 ? 180 : chars.length === 2 ? 140 : chars.length === 3 ? 110 : 92;
    const isDark = document.documentElement.classList.contains('dark');
    if (writersEl) {
      writersEl.innerHTML = chars.map((_, i) => `<div id="deep-s2-char-${i}" class="rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center"></div>`).join('');
      deepState.stage2Writers = chars.map((ch, i) => HanziWriter.create(document.getElementById(`deep-s2-char-${i}`), ch, {
        width: size,
        height: size,
        padding: 6,
        showOutline: !deepState.stage2Blind,
        showCharacter: false,
        showHintAfterMisses: 2,
        strokeColor: isDark ? '#f8fafc' : '#0f172a',
        outlineColor: isDark ? '#475569' : '#cbd5e1',
        drawingColor: '#4f46e5',
        highlightColor: '#6366f1'
      }));
      runDeepStage2HanziAt(0, deepState.stage2Writers, chars, item);
    }
  } else {
    typingBox?.classList.remove('hidden');
    hanziBox?.classList.add('hidden');
    if (fallbackNote) {
      const showFallback = deepState.stage2SubMode === 'hanzi';
      fallbackNote.classList.toggle('hidden', !showFallback);
      if (showFallback) {
        fallbackNote.textContent = typeof HanziWriter === 'undefined'
          ? 'Thư viện nét viết chưa tải — tự động chuyển sang Gõ Hán tự.'
          : 'Từ có hơn 4 chữ Hán — tự động chuyển sang Gõ Hán tự.';
      }
    }
    const inp = document.getElementById('deep-s2-input');
    if (inp) {
      inp.value = '';
      inp.disabled = false;
      inp.focus();
    }
  }

  updateDeepStage2SubModeUI();
  window.lucide?.createIcons({ root: document.getElementById('deep-stage2-view') });
}

function finishDeepStage2Item(isCorrect, item) {
  deepState.stage2Answered = true;
  if (!isCorrect) {
    if (!deepState.statsById[item.id]) deepState.statsById[item.id] = { stage1Wrong: 0, stage2Wrong: 0 };
    deepState.statsById[item.id].stage2Wrong += 1;
  }
  const inp = document.getElementById('deep-s2-input');
  if (inp) inp.disabled = true;

  const fbEl = document.getElementById('deep-s2-feedback');
  if (fbEl) {
    fbEl.classList.remove('hidden');
    fbEl.className = isCorrect
      ? 'rounded-xl p-3.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-sm'
      : 'rounded-xl p-3.5 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm';
    fbEl.innerHTML = `
      <strong>${isCorrect ? 'Chính xác!' : 'Đáp án đúng:'}</strong>
      <span class="ml-1.5 font-hanzi text-lg font-bold">${escapeHtml(item.hanzi)}</span>
      ${item.pinyin ? `<span class="ml-1.5 font-medium">${renderColoredPinyin(item.pinyin)}</span>` : ''}
    `;
  }
  document.getElementById('btn-deep-s2-next')?.classList.remove('hidden');
  if (typeof speakChinese === 'function' && item.hanzi) speakChinese(item.hanzi);
}

function submitDeepStage2Typing() {
  if (!deepState.active || deepState.stage !== 2 || deepState.stage2Answered) return;
  const item = deepState.stage2Queue[deepState.stage2Index];
  if (!item) return;
  const inp = document.getElementById('deep-s2-input');
  const raw = (inp?.value || '').trim();
  if (!raw) {
    showToast?.('Vui lòng gõ chữ Hán trước khi kiểm tra.', 'info');
    inp?.focus();
    return;
  }
  const norm = typeof normalizeChinese === 'function' ? normalizeChinese : (s => String(s || '').trim());
  const isCorrect = norm(raw) === norm(item.hanzi);
  finishDeepStage2Item(isCorrect, item);
}

function skipDeepStage2Item() {
  if (!deepState.active || deepState.stage !== 2 || deepState.stage2Answered) return;
  const item = deepState.stage2Queue[deepState.stage2Index];
  if (!item) return;
  finishDeepStage2Item(false, item);
}

function nextDeepStage2Item() {
  if (!deepState.active || deepState.stage !== 2) return;
  deepState.stage2Index += 1;
  renderDeepStage2Card();
}

// ==================== ENTRY & EXIT ====================
function startDeepStudyMode(sourceList = null, mode = 'quick10') {
  if (typeof clearAutoNextTimer === 'function') clearAutoNextTimer();
  if (typeof stopQuizCountdown === 'function') stopQuizCountdown();
  if (typeof stopActivePronunciationRecording === 'function') stopActivePronunciationRecording(true);
  if (typeof stopDeepRoleplayRecording === 'function') stopDeepRoleplayRecording(true);

  const rawPool = Array.isArray(sourceList) && sourceList.length > 0
    ? sourceList
    : (typeof getFilteredVocab === 'function' ? getFilteredVocab() : state.vocab);

  const batch = pickDeepStudyBatch(rawPool, DEEP_STUDY_DEFAULT_BATCH);
  if (batch.length < 2) {
    showToast?.('Cần ít nhất 2 từ vựng phù hợp bộ lọc để bắt đầu Luyện sâu (3 tầng).', 'info');
    return;
  }

  state.quiz.active = false;
  deepState.active = true;
  deepState.stage = 1;
  deepState.sourceMode = mode || 'quick10';
  deepState.batch = batch;
  const suggestedGrammar = pickSuggestedDeepGrammar();
  deepState.grammarId = suggestedGrammar ? suggestedGrammar.id : '';
  deepState.statsById = {};
  batch.forEach(w => {
    deepState.statsById[w.id] = { stage1Wrong: 0, stage2Wrong: 0 };
  });
  deepState.stage1Queue = [...batch];
  deepState.stage1RequeuedIds = new Set();
  deepState.stage1Index = 0;
  deepState.stage1Answered = false;
  deepState.stage1Current = null;
  deepState.stage2Queue = typeof shuffleArray === 'function' ? shuffleArray(batch) : [...batch];
  deepState.stage2Index = 0;
  deepState.stage2Answered = false;
  deepState.srsApplied = false;
  deepState.appliedRatings = {};
  deepState.startedAt = Date.now();
  deepState.roleplay = {
    initialized: false,
    scenarioTitle: '',
    aiRole: '',
    userRole: '',
    messages: [],
    usedWords: new Set(),
    usedGrammar: false,
    turnCount: 0,
    loading: false,
    finished: false,
    summary: null,
    configMissing: false
  };

  document.getElementById('quiz-empty')?.classList.add('hidden');
  document.getElementById('quiz-stage')?.classList.add('hidden');
  document.getElementById('quiz-summary')?.classList.add('hidden');
  document.getElementById('flashcard-area')?.classList.add('hidden');
  document.getElementById('hw-mode-area')?.classList.add('hidden');
  document.getElementById('dictation-area')?.classList.add('hidden');

  setDeepStudyFocusMode(true);
  document.getElementById('deep-study-area')?.classList.remove('hidden');
  renderDeepGrammarSelector();
  showDeepStageView(1);
  renderDeepStage1Card();
}

function exitDeepStudyMode() {
  if (typeof stopDeepRoleplayRecording === 'function') stopDeepRoleplayRecording(true);
  deepState.active = false;
  setDeepStudyFocusMode(false);
  document.getElementById('deep-study-area')?.classList.add('hidden');
}

// ==================== STAGE 3: AI ROLEPLAY (TEXT + DIRECT MIC) ====================
let deepRoleplayMicSession = null;

function detectUsedTargetWords(text, batch = deepState.batch, aiReportedWords = []) {
  const raw = String(text || '');
  const validHanzi = new Set((Array.isArray(batch) ? batch : []).map(w => String(w?.hanzi || '').trim()).filter(Boolean));
  const found = new Set();

  validHanzi.forEach(h => {
    if (h && raw.includes(h)) found.add(h);
  });
  (Array.isArray(aiReportedWords) ? aiReportedWords : []).forEach(w => {
    const clean = String(w || '').trim();
    if (validHanzi.has(clean)) found.add(clean);
  });
  return Array.from(found);
}

function setDeepRoleplayControlsDisabled(disabled) {
  const inp = document.getElementById('deep-chat-input');
  const sendBtn = document.getElementById('btn-deep-send');
  const micBtn = document.getElementById('btn-deep-mic');
  const regenBtn = document.getElementById('btn-deep-regen-scenario');
  if (inp) inp.disabled = disabled;
  if (sendBtn) sendBtn.disabled = disabled;
  if (micBtn && !deepRoleplayMicSession) micBtn.disabled = disabled;
  if (regenBtn) regenBtn.disabled = disabled;
}

function renderDeepChatMessages() {
  const logEl = document.getElementById('deep-chat-log');
  if (!logEl) return;

  const rp = deepState.roleplay;
  if (rp.configMissing) {
    const msg = 'Tầng 3 (Hội thoại nhập vai AI) cần cấu hình Backend Cloud Run (URL & Mã PIN). Kết quả Tầng 1–2 của bạn vẫn được giữ nguyên.';
    logEl.innerHTML = typeof renderPronunciationErrorHtml === 'function'
      ? renderPronunciationErrorHtml(msg, true)
      : `<div class="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">${escapeHtml(msg)} <button type="button" data-open-cloud-sync="1">Mở mục Đồng bộ</button></div>`;
    window.lucide?.createIcons({ root: logEl });
    return;
  }

  const parts = rp.messages.map(msg => {
    if (msg.role === 'user') {
      return `
        <div class="flex justify-end">
          <div class="deep-bubble-user rounded-2xl bg-blue-600 text-white px-4 py-2.5 shadow-sm space-y-1">
            <div class="flex items-center justify-end gap-1.5">
              ${msg.isAudio ? '<i data-lucide="mic" class="w-3.5 h-3.5 opacity-80 shrink-0"></i>' : ''}
              <span class="font-hanzi text-base font-medium leading-relaxed">${escapeHtml(msg.zh || '')}</span>
            </div>
            ${msg.pronunciationNote ? `
              <div class="deep-badge-pron text-[11px] rounded-lg px-2 py-1 text-blue-50">
                <strong>Phát âm:</strong> ${escapeHtml(msg.pronunciationNote)}
              </div>
            ` : ''}
            ${msg.inlineCorrection ? `
              <div class="deep-badge-corr text-[11px] rounded-lg px-2 py-1 text-amber-50">
                <strong>Gợi ý tự nhiên:</strong> ${escapeHtml(msg.inlineCorrection)}
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }

    return `
      <div class="flex justify-start">
        <div class="deep-bubble-ai rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3 shadow-sm space-y-1">
          <div class="flex items-start justify-between gap-2.5">
            <div class="font-hanzi text-base font-medium text-slate-900 dark:text-white leading-relaxed">${escapeHtml(msg.zh || '')}</div>
            <button type="button" data-speak-text="${escapeHtml(msg.zh || '')}" title="Nghe câu này" class="p-1.5 rounded-lg bg-white/80 dark:bg-slate-900/60 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/40 transition shrink-0">
              <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
          ${deepState.showPinyin && msg.pinyin ? `<div class="text-xs font-medium">${renderColoredPinyin(msg.pinyin)}</div>` : ''}
          ${deepState.showVi && msg.vi ? `<div class="text-xs text-slate-600 dark:text-slate-300">${escapeHtml(msg.vi)}</div>` : ''}
        </div>
      </div>
    `;
  });

  if (rp.loading) {
    parts.push(`
      <div class="flex justify-start">
        <div class="deep-bubble-ai deep-skeleton rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3 space-y-2">
          <div class="h-3.5 bg-slate-300 dark:bg-slate-600 rounded w-3/4"></div>
          <div class="h-2.5 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
        </div>
      </div>
    `);
  }

  logEl.innerHTML = parts.join('');
  logEl.scrollTop = logEl.scrollHeight;
  window.lucide?.createIcons({ root: logEl });

  const turnBadge = document.getElementById('deep-roleplay-turn');
  if (turnBadge) {
    turnBadge.textContent = `Lượt ${rp.turnCount}/6`;
  }
  const suggestBanner = document.getElementById('deep-roleplay-suggest-finish');
  if (suggestBanner) {
    const allUsed = deepState.batch.length > 0 && deepState.batch.every(w => rp.usedWords.has(w.hanzi));
    suggestBanner.classList.toggle('hidden', !(rp.turnCount >= 4 || allUsed));
  }
}

async function initDeepStage3Roleplay(customScenario = '') {
  if (!deepState.active) return;
  const rp = deepState.roleplay;
  rp.initialized = true;
  rp.messages = [];
  rp.turnCount = 0;
  rp.finished = false;
  rp.summary = null;
  rp.configMissing = false;

  if (typeof hasBackendConfig !== 'function' || !hasBackendConfig()) {
    rp.configMissing = true;
    rp.loading = false;
    setDeepRoleplayControlsDisabled(true);
    renderDeepChatMessages();
    return;
  }

  rp.loading = true;
  setDeepRoleplayControlsDisabled(true);
  renderDeepChatMessages();

  try {
    const res = await startDeepRoleplayWithAI(deepState.batch, getSelectedDeepGrammar(), customScenario);
    if (!deepState.active) return;
    rp.scenarioTitle = res.scenarioTitle;
    rp.aiRole = res.aiRole;
    rp.userRole = res.userRole;
    rp.messages.push({
      role: 'ai',
      zh: res.openingLine.zh,
      pinyin: res.openingLine.pinyin,
      vi: res.openingLine.vi
    });

    const titleEl = document.getElementById('deep-scenario-title');
    const rolesEl = document.getElementById('deep-scenario-roles');
    if (titleEl) titleEl.textContent = rp.scenarioTitle;
    if (rolesEl) rolesEl.textContent = `AI: ${rp.aiRole} • Bạn: ${rp.userRole}`;

    if (state.autoSpeak && res.openingLine.zh && typeof speakChinese === 'function') {
      speakChinese(res.openingLine.zh);
    }
  } catch (err) {
    rp.initialized = false;
    showToast?.(`Lỗi khởi tạo Hội thoại AI: ${err?.message || 'Không thể kết nối Backend'}`, 'error');
  } finally {
    rp.loading = false;
    setDeepRoleplayControlsDisabled(false);
    renderDeepChatMessages();
    document.getElementById('deep-chat-input')?.focus();
  }
}

async function handleDeepRoleplayTurnPayload({ userText = '', audioBlob = null, mimeType = 'audio/webm' }) {
  const rp = deepState.roleplay;
  if (!deepState.active || rp.loading || rp.configMissing) return;

  const isAudio = Boolean(audioBlob);
  if (!isAudio && !String(userText).trim()) return;

  rp.loading = true;
  setDeepRoleplayControlsDisabled(true);

  if (!isAudio) {
    const cleanText = String(userText).trim();
    detectUsedTargetWords(cleanText, deepState.batch, []).forEach(w => rp.usedWords.add(w));
    rp.messages.push({ role: 'user', zh: cleanText, isAudio: false });
    renderDeepTargetChips();
  }
  renderDeepChatMessages();

  try {
    const historyForPrompt = isAudio ? rp.messages : rp.messages.slice(0, -1);
    const res = await sendDeepRoleplayTurnWithAI({
      words: deepState.batch,
      grammar: getSelectedDeepGrammar(),
      scenario: rp.scenarioTitle,
      history: historyForPrompt,
      userText: isAudio ? '' : String(userText).trim(),
      audioBlob,
      mimeType
    });
    if (!deepState.active) return;

    if (isAudio) {
      const spokenZh = res.userTranscript || '(Đã gửi giọng nói)';
      rp.messages.push({
        role: 'user',
        zh: spokenZh,
        isAudio: true,
        pronunciationNote: res.pronunciationNote,
        inlineCorrection: res.inlineCorrection
      });
      detectUsedTargetWords(spokenZh, deepState.batch, res.usedTargetWords).forEach(w => rp.usedWords.add(w));
    } else {
      const lastUser = rp.messages[rp.messages.length - 1];
      if (lastUser && lastUser.role === 'user' && res.inlineCorrection) {
        lastUser.inlineCorrection = res.inlineCorrection;
      }
      detectUsedTargetWords(userText, deepState.batch, res.usedTargetWords).forEach(w => rp.usedWords.add(w));
    }

    if (res.usedGrammar) rp.usedGrammar = true;
    rp.turnCount += 1;
    rp.messages.push({
      role: 'ai',
      zh: res.aiReply.zh,
      pinyin: res.aiReply.pinyin,
      vi: res.aiReply.vi
    });

    renderDeepTargetChips();
    if (state.autoSpeak && res.aiReply.zh && typeof speakChinese === 'function') {
      speakChinese(res.aiReply.zh);
    }
  } catch (err) {
    showToast?.(`Lỗi gửi lượt hội thoại: ${err?.message || 'Không thể kết nối Backend'}`, 'error');
  } finally {
    rp.loading = false;
    setDeepRoleplayControlsDisabled(false);
    renderDeepChatMessages();
    document.getElementById('deep-chat-input')?.focus();
  }
}

async function sendDeepRoleplayTextTurn() {
  const inp = document.getElementById('deep-chat-input');
  const text = (inp?.value || '').trim();
  if (!text) return;
  if (inp) inp.value = '';
  await handleDeepRoleplayTurnPayload({ userText: text });
}

function restoreDeepMicButton(session) {
  const btn = session?.buttonEl || document.getElementById('btn-deep-mic');
  if (!btn) return;
  btn.classList.remove('pronounce-recording');
  btn.disabled = false;
  btn.innerHTML = `<i data-lucide="mic" class="w-4 h-4"></i><span class="hidden sm:inline">Nói</span>`;
  btn.title = 'Bấm để nói tiếng Trung trực tiếp (tối đa 20s)';
  window.lucide?.createIcons({ root: btn });
}

function stopDeepRoleplayRecording(cancel = false) {
  const session = deepRoleplayMicSession;
  if (!session) return;
  session.cancelled = Boolean(cancel);
  if (session.timerInterval) {
    clearInterval(session.timerInterval);
    session.timerInterval = null;
  }
  if (session.maxTimeout) {
    clearTimeout(session.maxTimeout);
    session.maxTimeout = null;
  }
  if (cancel) {
    deepRoleplayMicSession = null;
    restoreDeepMicButton(session);
  }
  try {
    if (session.recorder && session.recorder.state !== 'inactive') {
      session.recorder.stop();
    }
  } catch (_) {}
  if (cancel && session.stream) {
    session.stream.getTracks().forEach(t => {
      try { t.stop(); } catch (_) {}
    });
  }
}

async function toggleDeepRoleplayMic() {
  if (deepRoleplayMicSession) {
    stopDeepRoleplayRecording(false);
    return;
  }
  if (deepState.roleplay.loading) return;

  if (typeof hasBackendConfig !== 'function' || !hasBackendConfig()) {
    showToast?.('Cần cấu hình Backend Cloud Run (mục Đồng bộ) để dùng Mic nói trực tiếp.', 'error');
    return;
  }
  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
    showToast?.('Trình duyệt không hỗ trợ thu âm trực tiếp (MediaRecorder).', 'error');
    return;
  }

  const buttonEl = document.getElementById('btn-deep-mic');
  let stream = null;
  try {
    if (buttonEl) buttonEl.disabled = true;
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    if (buttonEl) buttonEl.disabled = false;
    showToast?.(`Không thể truy cập Micro: ${err?.message || err?.name || 'Lỗi quyền truy cập'}`, 'error');
    return;
  }

  const preferredMime = typeof pickSupportedAudioMimeType === 'function' ? pickSupportedAudioMimeType() : 'audio/webm';
  let recorder = null;
  try {
    recorder = preferredMime ? new MediaRecorder(stream, { mimeType: preferredMime }) : new MediaRecorder(stream);
  } catch (_) {
    recorder = new MediaRecorder(stream);
  }

  const chunks = [];
  const startedAt = Date.now();
  const session = {
    recorder,
    stream,
    buttonEl,
    cancelled: false,
    timerInterval: null,
    maxTimeout: null
  };
  deepRoleplayMicSession = session;

  const updateMicUI = () => {
    if (!buttonEl || deepRoleplayMicSession !== session) return;
    const secs = Math.floor((Date.now() - startedAt) / 1000);
    const ss = String(secs % 60).padStart(2, '0');
    buttonEl.innerHTML = `<span class="soundwave-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></span><span>0:${ss}</span>`;
  };

  if (buttonEl) {
    buttonEl.disabled = false;
    buttonEl.classList.add('pronounce-recording');
    buttonEl.title = 'Bấm lần nữa để dừng và gửi câu nói';
    updateMicUI();
  }

  session.timerInterval = setInterval(updateMicUI, 500);
  session.maxTimeout = setTimeout(() => {
    if (deepRoleplayMicSession === session) stopDeepRoleplayRecording(false);
  }, 20000);

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  recorder.onstop = async () => {
    if (session.timerInterval) clearInterval(session.timerInterval);
    if (session.maxTimeout) clearTimeout(session.maxTimeout);
    stream.getTracks().forEach(t => {
      try { t.stop(); } catch (_) {}
    });
    if (deepRoleplayMicSession === session) deepRoleplayMicSession = null;
    restoreDeepMicButton(session);

    if (session.cancelled) return;

    const durationMs = Date.now() - startedAt;
    const mimeType = recorder.mimeType || preferredMime || 'audio/webm';
    const audioBlob = new Blob(chunks, { type: mimeType });
    if (durationMs < 350 || audioBlob.size < 200) {
      showToast?.('Đoạn nói quá ngắn — hãy nói rõ ít nhất 1 giây rồi bấm dừng nhé!', 'info');
      return;
    }

    await handleDeepRoleplayTurnPayload({ audioBlob, mimeType });
  };

  recorder.start();
}

function toggleDeepRoleplayPinyin() {
  deepState.showPinyin = !deepState.showPinyin;
  const btn = document.getElementById('btn-deep-toggle-pinyin');
  if (btn) btn.textContent = deepState.showPinyin ? 'Ẩn Pinyin' : 'Hiện Pinyin';
  renderDeepChatMessages();
}

function toggleDeepRoleplayVi() {
  deepState.showVi = !deepState.showVi;
  const btn = document.getElementById('btn-deep-toggle-vi');
  if (btn) btn.textContent = deepState.showVi ? 'Ẩn dịch Việt' : 'Hiện dịch Việt';
  renderDeepChatMessages();
}

// ==================== SUMMARY & SRS OVERRIDE ====================
function renderDeepSummaryView() {
  deepState.stage = 4;
  showDeepStageView(4);

  const rp = deepState.roleplay;
  const summary = rp.summary;
  const scoreEl = document.getElementById('deep-summary-score');
  const msgEl = document.getElementById('deep-summary-msg');
  const notesWrap = document.getElementById('deep-summary-notes-wrap');
  const notesList = document.getElementById('deep-summary-notes');
  const suggWrap = document.getElementById('deep-summary-suggestions-wrap');
  const suggList = document.getElementById('deep-summary-suggestions');
  const wordsEl = document.getElementById('deep-summary-words');

  const usedCount = deepState.batch.filter(w => rp.usedWords.has(w.hanzi)).length;
  if (scoreEl) {
    scoreEl.textContent = summary ? `Điểm vận dụng: ${summary.score}/100` : `Đã ôn ${deepState.batch.length} từ • Vận dụng ${usedCount}/${deepState.batch.length}`;
  }
  if (msgEl) {
    msgEl.textContent = summary?.summary || 'Đã cập nhật tiến độ SRS và chuỗi học hằng ngày cho toàn bộ nhóm từ vừa luyện.';
  }

  if (notesWrap && notesList) {
    const notes = summary?.wordByWordNotes || [];
    notesWrap.classList.toggle('hidden', notes.length === 0);
    notesList.innerHTML = notes.map(n => `<li class="text-xs sm:text-sm text-amber-800 dark:text-amber-200">• ${escapeHtml(n)}</li>`).join('');
  }

  if (suggWrap && suggList) {
    const suggs = summary?.naturalSuggestions || [];
    suggWrap.classList.toggle('hidden', suggs.length === 0);
    suggList.innerHTML = suggs.map(s => `
      <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-2">
        <div class="space-y-0.5 min-w-0">
          <div class="font-hanzi text-base font-bold text-slate-900 dark:text-white">${escapeHtml(s.zh)}</div>
          ${s.pinyin ? `<div class="text-xs font-medium">${renderColoredPinyin(s.pinyin)}</div>` : ''}
          ${s.vi ? `<div class="text-xs text-slate-600 dark:text-slate-300">${escapeHtml(s.vi)}</div>` : ''}
        </div>
        <button type="button" data-speak-text="${escapeHtml(s.zh)}" title="Nghe câu mẫu" class="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 transition shrink-0">
          <i data-lucide="volume-2" class="w-4 h-4"></i>
        </button>
      </div>
    `).join('');
  }

  if (wordsEl) {
    wordsEl.innerHTML = deepState.batch.map(w => {
      const rating = deepState.appliedRatings[w.id] || 'hard';
      const used = rp.usedWords.has(w.hanzi);
      const ratingLabel = rating === 'good' ? 'Tốt' : rating === 'easy' ? 'Dễ' : rating === 'again' ? 'Quên' : 'Khó';
      return `
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
          <div class="min-w-0">
            <span class="font-hanzi text-lg font-bold text-slate-900 dark:text-white">${escapeHtml(w.hanzi)}</span>
            <span class="ml-1.5 text-xs text-slate-500 dark:text-slate-400">${escapeHtml(w.meaning || '')}</span>
            ${used ? '<span class="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-semibold">Đã dùng trong hội thoại</span>' : ''}
          </div>
          <div class="flex items-center gap-1 text-[11px]">
            <span class="text-slate-400 mr-1">SRS: <strong>${ratingLabel}</strong></span>
            <button type="button" data-deep-override-id="${escapeHtml(w.id)}" data-deep-override-rating="hard" class="px-2 py-0.5 rounded-lg border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/30 transition">Khó</button>
            <button type="button" data-deep-override-id="${escapeHtml(w.id)}" data-deep-override-rating="good" class="px-2 py-0.5 rounded-lg border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition">Tốt</button>
            <button type="button" data-deep-override-id="${escapeHtml(w.id)}" data-deep-override-rating="easy" class="px-2 py-0.5 rounded-lg border border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-900/30 transition">Dễ</button>
          </div>
        </div>
      `;
    }).join('');
  }

  window.lucide?.createIcons({ root: document.getElementById('deep-summary-view') });
}

function overrideDeepSummaryWordSrs(vocabId, rating) {
  const item = deepState.batch.find(w => w.id === vocabId);
  if (!item) return;
  deepState.appliedRatings[vocabId] = rating;
  if (typeof recordVocabAnswerResult === 'function') {
    recordVocabAnswerResult(item, rating);
  }
  renderDeepSummaryView();
  showToast?.(`Đã cập nhật mức nhớ cho "${item.hanzi}".`, 'success');
}

async function finishDeepStudySession() {
  if (!deepState.active) return;
  stopDeepRoleplayRecording(true);

  const rp = deepState.roleplay;
  const finishBtn = document.getElementById('btn-deep-finish');
  const origHtml = finishBtn ? finishBtn.innerHTML : '';
  if (finishBtn) {
    finishBtn.disabled = true;
    finishBtn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Đang tổng kết...</span>`;
    window.lucide?.createIcons({ root: finishBtn });
  }

  try {
    if (typeof hasBackendConfig === 'function' && hasBackendConfig() && rp.turnCount > 0) {
      rp.summary = await finishDeepRoleplayWithAI({
        words: deepState.batch,
        grammar: getSelectedDeepGrammar(),
        scenario: rp.scenarioTitle,
        history: rp.messages,
        usedWords: Array.from(rp.usedWords)
      });
    }
  } catch (err) {
    showToast?.(`Không thể lấy tổng kết AI (${err?.message || 'Lỗi kết nối'}), vẫn đã lưu SRS!`, 'info');
  } finally {
    if (finishBtn) {
      finishBtn.disabled = false;
      finishBtn.innerHTML = origHtml;
      window.lucide?.createIcons({ root: finishBtn });
    }
  }

  applyDeepStudySrsResults();
  rp.finished = true;
  renderDeepSummaryView();
}
