import {
  STORAGE_KEY_API_KEY,
  STORAGE_KEY_AUTO_LEARNED,
  STORAGE_KEY_AUTO_SPEAK,
  state,
  normalizeHskValue,
  normalizeLessonValue,
  convertNumberedPinyinToToneMarks,
  loadData,
  saveVocab,
  saveGrammar,
  incrementUnbackedChanges,
  initTheme,
  toggleTheme,
  showToast,
  openConfirm,
  speakChinese
} from './storage.js';
import {
  updateApiKeyStatusUI,
  openApiKeyModal,
  closeApiKeyModal
} from './ai.js';
import {
  registerGrammarRenderers,
  renderTopicSelects,
  renderLessonSelects,
  ensureTopicExists,
  addTopic,
  deleteTopic,
  openTopicModal,
  closeTopicModal,
  updateVocabListFilterUI,
  getFilteredVocabList,
  renderVocabList,
  handleVocabListClick,
  handleVocabListChange,
  handleVocabSubmit,
  resetVocabForm,
  handleVocabAIFill,
  openVocabDetailModal,
  closeVocabDetailModal,
  replayDetailStrokeOrder,
  speakDetailVocab,
  toggleDetailHanViet,
  analyzeDetailRadicalsAI,
  openAIReadingModal,
  closeAIReadingModal,
  generateAIReadingPassage,
  speakAIReadingPassage,
  handleExportJSON,
  handleExportTXT,
  handleImportJSON,
  openBulkImportModal,
  closeBulkImportModal,
  previewBulkImport,
  saveBulkImport
} from './vocab.js';
import {
  registerHandwritingStarter,
  updateQuizDeckInfoUI,
  updateSrsDueButtonUI,
  updatePinyinModeUI,
  updateVocabFilterUI,
  updateQuizFormatUI,
  updateQuizDirectionUI,
  updateLearnedToggleButton,
  toggleVocabLearned,
  updateQuizLearnedBtn,
  startQuiz,
  startSrsDueQuiz,
  startWrongVocabQuiz,
  selectQuizOption,
  handleSelfCheckSubmit,
  handleSelfCheckSkip,
  nextQuizQuestion,
  isFlashcardFlipped,
  flipFlashcard,
  gradeFlashcard
} from './quiz.js';
import {
  isHwRevealed,
  getHwQuizWritersCount,
  showHwQuizHint,
  updateHwSubModeUI,
  startHandwritingMode,
  animateHwQuizCharacters,
  revealHwAnswer,
  gradeHwWord,
  speakCurrentHw,
  toggleCurrentHwLearned,
  clearHwCanvas,
  retryHwMissedAsQuiz,
  retryHwMissedWrite
} from './handwriting.js';
import {
  registerTabSwitcher,
  updateGrammarFilterUI,
  renderGrammarList,
  handleGrammarListClick,
  handleGrammarAIFill,
  handleGrammarSubmit,
  resetGrammarForm,
  renderPracticeSelector,
  updatePracticeLearnedBtn,
  loadPracticeSession,
  handlePracticeAIRefresh,
  handleSavePracticeAISentences,
  handlePracticeCheck
} from './grammar.js';

export function switchTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.tab-panel').forEach(el => el.classList.add('hidden'));
  document.getElementById(`tab-${tabName}`)?.classList.remove('hidden');

  document.querySelectorAll('.nav-tab').forEach(btn => {
    const isActive = btn.dataset.tab === tabName;
    btn.className = isActive
      ? 'nav-tab flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition bg-blue-600 text-white shadow-sm'
      : 'nav-tab flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800';
  });

  if (tabName === 'vocab') {
    renderVocabList();
  } else if (tabName === 'quiz') {
    updateQuizDeckInfoUI();
    updateSrsDueButtonUI();
    if (state.vocab.length === 0) {
      document.getElementById('quiz-empty')?.classList.remove('hidden');
      document.getElementById('quiz-stage')?.classList.add('hidden');
      document.getElementById('quiz-summary')?.classList.add('hidden');
      document.getElementById('flashcard-area')?.classList.add('hidden');
      document.getElementById('hw-mode-area')?.classList.add('hidden');
    } else {
      document.getElementById('quiz-empty')?.classList.add('hidden');
    }
  } else if (tabName === 'practice') {
    renderPracticeSelector();
  }
}

registerHandwritingStarter(startHandwritingMode);
registerGrammarRenderers(renderGrammarList, renderPracticeSelector);
registerTabSwitcher(switchTab);

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  loadData();
  state.autoMarkLearned = localStorage.getItem(STORAGE_KEY_AUTO_LEARNED) === 'true';
  const chkAutoLearned = document.getElementById('chk-auto-learned');
  if (chkAutoLearned) chkAutoLearned.checked = state.autoMarkLearned;

  state.autoSpeak = localStorage.getItem(STORAGE_KEY_AUTO_SPEAK) === 'true';
  const chkAutoSpeak = document.getElementById('chk-auto-speak');
  if (chkAutoSpeak) chkAutoSpeak.checked = state.autoSpeak;

  updateApiKeyStatusUI();
  renderTopicSelects();
  renderLessonSelects();
  updateVocabListFilterUI();
  renderVocabList();
  renderGrammarList();
  resetGrammarForm();
  updatePinyinModeUI();
  updateVocabFilterUI();
  updateQuizFormatUI();
  updateQuizDirectionUI();
  updateGrammarFilterUI();
  updateQuizDeckInfoUI();
  updateHwSubModeUI();
  switchTab('vocab');
  if (window.lucide) window.lucide.createIcons();

  if ('serviceWorker' in navigator && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Header & API Key Modal
  document.getElementById('btn-theme')?.addEventListener('click', toggleTheme);
  document.getElementById('btn-api-key')?.addEventListener('click', openApiKeyModal);
  document.getElementById('btn-api-key-close')?.addEventListener('click', closeApiKeyModal);
  document.getElementById('btn-api-key-cancel')?.addEventListener('click', closeApiKeyModal);
  document.getElementById('api-key-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'api-key-modal') closeApiKeyModal();
  });
  document.getElementById('btn-api-key-toggle-vis')?.addEventListener('click', () => {
    const input = document.getElementById('api-key-input');
    if (input) input.type = input.type === 'password' ? 'text' : 'password';
  });
  document.getElementById('btn-api-key-save')?.addEventListener('click', () => {
    const val = document.getElementById('api-key-input').value.trim();
    if (!val) {
      showToast('Vui lòng dán OpenRouter API Key trước khi lưu.', 'error');
      return;
    }
    localStorage.setItem(STORAGE_KEY_API_KEY, val);
    updateApiKeyStatusUI();
    closeApiKeyModal();
    showToast('Đã lưu OpenRouter API Key!', 'success');
  });
  document.getElementById('btn-api-key-delete')?.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY_API_KEY);
    updateApiKeyStatusUI();
    closeApiKeyModal();
    showToast('Đã xóa API Key.', 'info');
  });

  document.getElementById('btn-export')?.addEventListener('click', handleExportJSON);
  document.getElementById('btn-export-txt')?.addEventListener('click', handleExportTXT);
  document.getElementById('input-import')?.addEventListener('change', handleImportJSON);
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Tab 1: Vocab & Modals
  document.getElementById('form-vocab')?.addEventListener('submit', handleVocabSubmit);
  document.getElementById('btn-vocab-ai-fill')?.addEventListener('click', handleVocabAIFill);
  document.getElementById('btn-vocab-cancel-edit')?.addEventListener('click', resetVocabForm);
  document.getElementById('vocab-pinyin')?.addEventListener('input', (e) => {
    const inp = e.target;
    const converted = convertNumberedPinyinToToneMarks(inp.value);
    if (converted !== inp.value) {
      const pos = inp.selectionStart;
      const diff = inp.value.length - converted.length;
      inp.value = converted;
      if (typeof pos === 'number') {
        const nextPos = Math.max(0, pos - diff);
        inp.setSelectionRange(nextPos, nextPos);
      }
    }
  });

  const vocabListEl = document.getElementById('vocab-list');
  vocabListEl?.addEventListener('click', handleVocabListClick);
  vocabListEl?.addEventListener('change', handleVocabListChange);

  document.getElementById('vocab-search')?.addEventListener('input', renderVocabList);
  document.getElementById('vocab-filter-pos')?.addEventListener('change', renderVocabList);
  document.getElementById('vocab-filter-topic')?.addEventListener('input', renderVocabList);
  document.getElementById('vocab-filter-topic')?.addEventListener('change', renderVocabList);
  document.getElementById('vocab-filter-hsk')?.addEventListener('change', () => {
    renderLessonSelects();
    renderVocabList();
  });
  document.getElementById('vocab-filter-lesson')?.addEventListener('change', renderVocabList);
  document.querySelectorAll('.vocab-list-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.vocabListFilter = btn.dataset.vocabListFilter;
      updateVocabListFilterUI();
      renderVocabList();
    });
  });
  document.getElementById('btn-toggle-pinyin-list')?.addEventListener('click', () => {
    state.showPinyinInList = !state.showPinyinInList;
    document.getElementById('label-toggle-pinyin-list').textContent = state.showPinyinInList ? 'Đang hiện Pinyin' : 'Đang ẩn Pinyin';
    renderVocabList();
  });
  document.getElementById('btn-vocab-select-all')?.addEventListener('click', () => {
    const filtered = getFilteredVocabList();
    if (filtered.length === 0) {
      showToast('Không có từ nào đang hiển thị để chọn.', 'info');
      return;
    }
    const allSelected = filtered.every(item => state.selectedVocabIds.has(item.id));
    if (allSelected) {
      filtered.forEach(item => state.selectedVocabIds.delete(item.id));
    } else {
      filtered.forEach(item => state.selectedVocabIds.add(item.id));
    }
    renderVocabList();
  });

  // AI Reading Modal
  document.getElementById('btn-ai-reading')?.addEventListener('click', openAIReadingModal);
  document.getElementById('btn-ai-reading-close')?.addEventListener('click', closeAIReadingModal);
  document.getElementById('ai-reading-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'ai-reading-modal') closeAIReadingModal();
  });
  document.getElementById('btn-ai-reading-regen')?.addEventListener('click', generateAIReadingPassage);
  document.getElementById('btn-ai-reading-speak')?.addEventListener('click', speakAIReadingPassage);
  document.getElementById('btn-ai-reading-toggle-pinyin')?.addEventListener('click', () => {
    document.getElementById('ai-reading-pinyin')?.classList.toggle('hidden');
  });
  document.getElementById('btn-ai-reading-toggle-vi')?.addEventListener('click', () => {
    document.getElementById('ai-reading-vi')?.classList.toggle('hidden');
  });

  // Vocab Detail Modal
  document.getElementById('btn-detail-close')?.addEventListener('click', closeVocabDetailModal);
  document.getElementById('vocab-detail-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'vocab-detail-modal') closeVocabDetailModal();
  });
  document.getElementById('btn-detail-replay')?.addEventListener('click', replayDetailStrokeOrder);
  document.getElementById('btn-detail-speak')?.addEventListener('click', speakDetailVocab);
  document.getElementById('btn-detail-hanviet')?.addEventListener('click', toggleDetailHanViet);
  document.getElementById('btn-detail-radical-ai')?.addEventListener('click', analyzeDetailRadicalsAI);

  // Topics & Bulk Import Modals
  document.getElementById('btn-manage-topics')?.addEventListener('click', openTopicModal);
  document.getElementById('btn-bulk-import')?.addEventListener('click', openBulkImportModal);
  document.getElementById('btn-bulk-modal-close')?.addEventListener('click', closeBulkImportModal);
  document.getElementById('btn-bulk-modal-cancel')?.addEventListener('click', closeBulkImportModal);
  document.getElementById('bulk-import-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'bulk-import-modal') closeBulkImportModal();
  });
  document.getElementById('btn-bulk-preview')?.addEventListener('click', previewBulkImport);
  document.getElementById('btn-bulk-save')?.addEventListener('click', saveBulkImport);
  document.getElementById('btn-topic-modal-close')?.addEventListener('click', closeTopicModal);
  document.getElementById('btn-topic-modal-done')?.addEventListener('click', closeTopicModal);
  document.getElementById('topic-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'topic-modal') closeTopicModal();
  });
  document.getElementById('btn-add-topic')?.addEventListener('click', addTopic);
  document.getElementById('topic-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-delete-topic]');
    if (!btn) return;
    deleteTopic(btn.dataset.deleteTopic);
  });
  document.getElementById('new-topic-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTopic();
    }
  });

  // Bulk Selection Actions
  document.getElementById('btn-bulk-assign-topic')?.addEventListener('click', () => {
    const topic = document.getElementById('bulk-assign-topic-select').value.trim();
    if (state.selectedVocabIds.size === 0) return;
    ensureTopicExists(topic);
    let updated = 0;
    state.vocab.forEach(v => {
      if (state.selectedVocabIds.has(v.id)) {
        v.topic = topic;
        updated++;
      }
    });
    state.selectedVocabIds.clear();
    document.getElementById('bulk-assign-topic-select').value = '';
    saveVocab();
    incrementUnbackedChanges(1);
    renderVocabList();
    updateQuizDeckInfoUI();
    showToast(topic ? `Đã gán ${updated} từ vào chủ đề "${topic}"!` : `Đã bỏ chủ đề cho ${updated} từ.`, 'success');
  });
  document.getElementById('btn-bulk-assign-hsk')?.addEventListener('click', () => {
    const hsk = normalizeHskValue(document.getElementById('bulk-assign-hsk-select')?.value || '');
    if (state.selectedVocabIds.size === 0) return;
    let updated = 0;
    state.vocab.forEach(v => {
      if (state.selectedVocabIds.has(v.id)) {
        v.hsk = hsk;
        updated++;
      }
    });
    state.selectedVocabIds.clear();
    const sel = document.getElementById('bulk-assign-hsk-select');
    if (sel) sel.value = '';
    saveVocab();
    incrementUnbackedChanges(1);
    renderLessonSelects();
    renderVocabList();
    updateQuizDeckInfoUI();
    showToast(hsk ? `Đã gán ${updated} từ vào ${hsk}!` : `Đã bỏ cấp độ HSK cho ${updated} từ.`, 'success');
  });
  document.getElementById('btn-bulk-assign-lesson')?.addEventListener('click', () => {
    const lesson = normalizeLessonValue(document.getElementById('bulk-assign-lesson-input')?.value || '');
    if (state.selectedVocabIds.size === 0) return;
    let updated = 0;
    state.vocab.forEach(v => {
      if (state.selectedVocabIds.has(v.id)) {
        v.lesson = lesson;
        updated++;
      }
    });
    state.selectedVocabIds.clear();
    const inp = document.getElementById('bulk-assign-lesson-input');
    if (inp) inp.value = '';
    saveVocab();
    incrementUnbackedChanges(1);
    renderLessonSelects();
    renderVocabList();
    updateQuizDeckInfoUI();
    showToast(lesson ? `Đã gán ${updated} từ vào Bài ${lesson}!` : `Đã bỏ số bài cho ${updated} từ.`, 'success');
  });
  document.getElementById('btn-bulk-delete')?.addEventListener('click', () => {
    const count = state.selectedVocabIds.size;
    if (count === 0) return;
    openConfirm('Xóa hàng loạt', `Bạn có chắc muốn xóa ${count} từ đã chọn khỏi kho từ vựng?`, () => {
      state.vocab = state.vocab.filter(v => !state.selectedVocabIds.has(v.id));
      state.selectedVocabIds.clear();
      saveVocab();
      incrementUnbackedChanges(count);
      renderLessonSelects();
      renderVocabList();
      updateQuizDeckInfoUI();
      showToast(`Đã xóa ${count} từ vựng.`, 'info');
    });
  });
  document.getElementById('btn-bulk-clear-select')?.addEventListener('click', () => {
    state.selectedVocabIds.clear();
    renderVocabList();
  });

  // Tab 2: Quiz, Flashcard & Handwriting
  document.getElementById('quiz-filter-pos')?.addEventListener('change', (e) => {
    state.quizPosFilter = e.target.value;
    updateQuizDeckInfoUI();
  });
  document.getElementById('quiz-filter-topic')?.addEventListener('change', (e) => {
    state.quizTopicFilter = e.target.value;
    updateQuizDeckInfoUI();
  });
  document.getElementById('quiz-filter-hsk')?.addEventListener('change', (e) => {
    state.quizHskFilter = e.target.value;
    renderLessonSelects();
    updateQuizDeckInfoUI();
  });
  document.getElementById('quiz-filter-lesson')?.addEventListener('change', (e) => {
    state.quizLessonFilter = e.target.value;
    updateQuizDeckInfoUI();
  });
  document.getElementById('btn-start-quiz-10')?.addEventListener('click', () => startQuiz('quick10'));
  document.getElementById('btn-start-quiz-all')?.addEventListener('click', () => startQuiz('all'));
  document.getElementById('btn-start-quiz-wrong')?.addEventListener('click', startWrongVocabQuiz);
  document.getElementById('btn-start-quiz-srs')?.addEventListener('click', startSrsDueQuiz);

  document.getElementById('quiz-options')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-opt-idx]');
    if (!btn) return;
    const idx = parseInt(btn.getAttribute('data-opt-idx'), 10);
    if (!Number.isNaN(idx)) selectQuizOption(idx);
  });

  document.getElementById('btn-quiz-next')?.addEventListener('click', nextQuizQuestion);
  document.getElementById('btn-selfcheck-submit')?.addEventListener('click', handleSelfCheckSubmit);
  document.getElementById('btn-selfcheck-skip')?.addEventListener('click', handleSelfCheckSkip);
  document.getElementById('btn-quiz-retry-missed')?.addEventListener('click', () => startQuiz('missed', state.quiz.missed));
  document.getElementById('btn-quiz-retry-same')?.addEventListener('click', () => {
    if (state.quiz.mode === 'wrong') startWrongVocabQuiz();
    else if (state.quiz.mode === 'srs') startSrsDueQuiz();
    else startQuiz(state.quiz.mode === 'missed' ? 'quick10' : state.quiz.mode);
  });
  document.querySelectorAll('.pinyin-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.pinyinQuizMode = btn.dataset.pinyinMode;
      updatePinyinModeUI();
    });
  });
  document.querySelectorAll('.vocab-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.vocabFilter = btn.dataset.vocabFilter;
      updateVocabFilterUI();
      updateQuizDeckInfoUI();
    });
  });
  document.getElementById('btn-quiz-toggle-learned')?.addEventListener('click', () => {
    if (!state.quiz.active) return;
    const q = state.quiz.questions[state.quiz.currentIndex];
    if (!q) return;
    toggleVocabLearned(q);
    updateQuizLearnedBtn();
  });
  document.getElementById('btn-quiz-speak')?.addEventListener('click', () => {
    if (!state.quiz.active) return;
    const q = state.quiz.questions[state.quiz.currentIndex];
    if (q?.hanzi) speakChinese(q.hanzi);
  });
  document.getElementById('btn-quiz-audio-prompt')?.addEventListener('click', () => {
    if (!state.quiz.active) return;
    const q = state.quiz.questions[state.quiz.currentIndex];
    if (q?.hanzi) speakChinese(q.hanzi);
  });
  document.querySelectorAll('.quiz-format-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.quizFormat = btn.dataset.quizFormat;
      updateQuizFormatUI();
    });
  });
  document.querySelectorAll('.quiz-dir-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.quizDirection = btn.dataset.quizDir;
      updateQuizDirectionUI();
    });
  });
  document.getElementById('chk-auto-learned')?.addEventListener('change', (e) => {
    state.autoMarkLearned = Boolean(e.target.checked);
    localStorage.setItem(STORAGE_KEY_AUTO_LEARNED, state.autoMarkLearned ? 'true' : 'false');
  });
  document.getElementById('chk-auto-speak')?.addEventListener('change', (e) => {
    state.autoSpeak = Boolean(e.target.checked);
    localStorage.setItem(STORAGE_KEY_AUTO_SPEAK, state.autoSpeak ? 'true' : 'false');
  });

  // Flashcard 3D Listeners
  document.getElementById('fc-card')?.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    flipFlashcard();
  });
  document.getElementById('btn-fc-speak')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const item = state.quiz.questions[state.quiz.currentIndex];
    if (item?.hanzi) speakChinese(item.hanzi);
  });
  document.getElementById('btn-fc-audio-prompt')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const item = state.quiz.questions[state.quiz.currentIndex];
    if (item?.hanzi) speakChinese(item.hanzi);
  });
  document.getElementById('btn-fc-back-speak')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const item = state.quiz.questions[state.quiz.currentIndex];
    if (item?.hanzi) speakChinese(item.hanzi);
  });
  document.getElementById('btn-fc-fail')?.addEventListener('click', () => gradeFlashcard(false));
  document.getElementById('btn-fc-pass')?.addEventListener('click', () => gradeFlashcard(true));
  document.getElementById('btn-fc-toggle-learned')?.addEventListener('click', () => {
    const item = state.quiz.questions[state.quiz.currentIndex];
    if (!item) return;
    toggleVocabLearned(item);
    const actual = state.vocab.find(v => v.id === item.id) || item;
    updateLearnedToggleButton(document.getElementById('btn-fc-toggle-learned'), Boolean(actual.learned));
  });

  // Handwriting Listeners
  document.getElementById('btn-hw-toggle-learned')?.addEventListener('click', toggleCurrentHwLearned);
  document.getElementById('btn-hw-speak')?.addEventListener('click', speakCurrentHw);
  document.getElementById('btn-hw-clear')?.addEventListener('click', clearHwCanvas);
  document.getElementById('btn-hw-reveal')?.addEventListener('click', revealHwAnswer);
  document.getElementById('btn-hw-pass')?.addEventListener('click', () => gradeHwWord(true));
  document.getElementById('btn-hw-fail')?.addEventListener('click', () => gradeHwWord(false));
  document.getElementById('btn-hw-retry-missed-write')?.addEventListener('click', retryHwMissedWrite);
  document.getElementById('btn-hw-retry-missed-quiz')?.addEventListener('click', retryHwMissedAsQuiz);
  document.getElementById('btn-hw-restart')?.addEventListener('click', () => startHandwritingMode());
  document.querySelectorAll('.hw-submode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.hwSubMode = btn.dataset.hwSubmode === 'free' ? 'free' : 'quiz';
      updateHwSubModeUI();
      const hwArea = document.getElementById('hw-mode-area');
      if (hwArea && !hwArea.classList.contains('hidden')) {
        startHandwritingMode();
      }
    });
  });
  document.getElementById('btn-hw-animate')?.addEventListener('click', animateHwQuizCharacters);
  document.getElementById('btn-hw-quiz-hint')?.addEventListener('click', showHwQuizHint);

  // Global Keyboard Shortcuts (Escape for Modals + Quiz/Flashcard/Handwriting)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modals = [
        { id: 'confirm-modal', close: () => document.getElementById('confirm-cancel')?.click() },
        { id: 'vocab-detail-modal', close: closeVocabDetailModal },
        { id: 'ai-reading-modal', close: closeAIReadingModal },
        { id: 'bulk-import-modal', close: closeBulkImportModal },
        { id: 'topic-modal', close: closeTopicModal },
        { id: 'api-key-modal', close: closeApiKeyModal }
      ];
      for (const m of modals) {
        const el = document.getElementById(m.id);
        if (el && !el.classList.contains('hidden')) {
          e.preventDefault();
          m.close();
          return;
        }
      }
    }

    if (state.activeTab !== 'quiz') return;
    const isInputFocused = ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName);

    const hwArea = document.getElementById('hw-mode-area');
    const hwActiveView = document.getElementById('hw-active-view');
    const isHwActive = hwArea && !hwArea.classList.contains('hidden') && hwActiveView && !hwActiveView.classList.contains('hidden');

    if (isHwActive && !isInputFocused) {
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        if (state.hwSubMode === 'quiz' && getHwQuizWritersCount() > 0) {
          if (!isHwRevealed()) showHwQuizHint();
        } else if (!isHwRevealed()) {
          revealHwAnswer();
        }
        return;
      }
      if ((isHwRevealed() || (state.hwSubMode === 'quiz' && getHwQuizWritersCount() > 0)) && e.key === '1') {
        e.preventDefault();
        gradeHwWord(false);
        return;
      }
      if (isHwRevealed() && e.key === '2') {
        e.preventDefault();
        gradeHwWord(true);
        return;
      }
      return;
    }

    const fcArea = document.getElementById('flashcard-area');
    const isFcActive = fcArea && !fcArea.classList.contains('hidden');
    if (isFcActive && !isInputFocused) {
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        flipFlashcard();
        return;
      }
      if (isFlashcardFlipped() && (e.key === 'ArrowLeft' || e.key === '1')) {
        e.preventDefault();
        gradeFlashcard(false);
        return;
      }
      if (isFlashcardFlipped() && (e.key === 'ArrowRight' || e.key === '2')) {
        e.preventDefault();
        gradeFlashcard(true);
        return;
      }
      return;
    }

    if (!state.quiz.active) return;
    if (isInputFocused) {
      if (e.key === 'Enter' && document.activeElement.id === 'quiz-selfcheck-input') {
        e.preventDefault();
        if (!state.quiz.answered) handleSelfCheckSubmit();
        else nextQuizQuestion();
      }
      return;
    }
    if (!state.quiz.answered && state.quizFormat === 'choice' && state.vocab.length >= 4 && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = parseInt(e.key, 10) - 1;
      if (idx < state.quiz.options.length) selectQuizOption(idx);
    } else if (state.quiz.answered && e.key === 'Enter') {
      e.preventDefault();
      nextQuizQuestion();
    }
  });

  // Tab 3: Grammar
  document.getElementById('form-grammar')?.addEventListener('submit', handleGrammarSubmit);
  document.getElementById('btn-grammar-ai-fill')?.addEventListener('click', handleGrammarAIFill);
  document.getElementById('btn-grammar-cancel-edit')?.addEventListener('click', resetGrammarForm);
  document.getElementById('grammar-search')?.addEventListener('input', renderGrammarList);
  document.getElementById('grammar-list')?.addEventListener('click', handleGrammarListClick);
  document.querySelectorAll('.grammar-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.grammarFilter = btn.dataset.grammarFilter;
      updateGrammarFilterUI();
      renderGrammarList();
    });
  });
  document.getElementById('btn-grammar-toggle-all-formulas')?.addEventListener('click', () => {
    const filtered = state.grammar;
    if (filtered.length === 0) return;
    const allRevealed = filtered.every(g => state.revealedGrammarIds.has(g.id));
    if (allRevealed) filtered.forEach(g => state.revealedGrammarIds.delete(g.id));
    else filtered.forEach(g => state.revealedGrammarIds.add(g.id));
    renderGrammarList();
  });

  // Tab 4: Practice
  document.getElementById('practice-select')?.addEventListener('change', (e) => {
    loadPracticeSession(e.target.value);
  });
  document.getElementById('btn-practice-toggle-learned')?.addEventListener('click', () => {
    const g = state.grammar.find(item => item.id === state.practice.currentGrammarId);
    if (!g) return;
    g.learned = !g.learned;
    saveGrammar();
    updatePracticeLearnedBtn(g);
    renderGrammarList();
    const select = document.getElementById('practice-select');
    const opt = Array.from(select.options).find(o => o.value === g.id);
    if (opt) opt.textContent = `${g.learned ? '[Đã học] ' : '[Chưa học] '}${g.name}`;
    showToast(g.learned ? `Đã đánh dấu "${g.name}" là Đã học!` : `Đã chuyển "${g.name}" về Chưa học.`, 'success');
  });
  document.getElementById('btn-practice-random')?.addEventListener('click', () => {
    if (state.grammar.length === 0) return;
    const unlearned = state.grammar.filter(g => !g.learned);
    const basePool = unlearned.length > 0 ? unlearned : state.grammar;
    const pool = basePool.length > 1 ? basePool.filter(g => g.id !== state.practice.currentGrammarId) : basePool;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    document.getElementById('practice-select').value = pick.id;
    loadPracticeSession(pick.id);
    showToast(`Đã chọn ngẫu nhiên: ${pick.name}`, 'info');
  });
  document.getElementById('btn-practice-ai-refresh')?.addEventListener('click', handlePracticeAIRefresh);
  document.getElementById('btn-practice-save-ai')?.addEventListener('click', handleSavePracticeAISentences);
  document.getElementById('btn-practice-check')?.addEventListener('click', handlePracticeCheck);
  document.getElementById('btn-practice-reset')?.addEventListener('click', () => {
    loadPracticeSession(state.practice.currentGrammarId, state.practice.activeSentences);
  });
  document.getElementById('practice-sentences-list')?.addEventListener('click', (e) => {
    const hintBtn = e.target.closest('[data-practice-hint]');
    if (hintBtn) {
      const idx = hintBtn.getAttribute('data-practice-hint');
      document.getElementById(`practice-hint-box-${idx}`)?.classList.toggle('hidden');
      return;
    }
    const speakBtn = e.target.closest('[data-speak-text]');
    if (speakBtn) {
      const text = speakBtn.getAttribute('data-speak-text');
      if (text) speakChinese(text);
    }
  });
});
