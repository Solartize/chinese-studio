// ==================== MODULE: QUIZ, SRS & FLASHCARD ====================
    function updatePinyinModeUI() {
      document.querySelectorAll('.pinyin-mode-btn').forEach(btn => {
        const active = btn.dataset.pinyinMode === state.pinyinQuizMode;
        btn.className = active
          ? 'pinyin-mode-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
          : 'pinyin-mode-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
      if (state.quiz.active) {
        renderCurrentQuizPinyin();
      }
      const hwArea = document.getElementById('hw-mode-area');
      if (hwArea && !hwArea.classList.contains('hidden')) {
        updateHwPinyinDisplay();
      }
      const fcArea = document.getElementById('flashcard-area');
      if (fcArea && !fcArea.classList.contains('hidden')) {
        updateFlashcardFrontPinyin();
      }
    }

    function updateVocabFilterUI() {
      document.querySelectorAll('.vocab-filter-btn').forEach(btn => {
        const active = btn.dataset.vocabFilter === state.vocabFilter;
        btn.className = active
          ? 'vocab-filter-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
          : 'vocab-filter-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
    }

    function getFilteredVocab() {
      return state.vocab.filter(v => {
        if (state.vocabFilter === 'unlearned' && v.learned) return false;
        if (state.vocabFilter === 'learned' && !v.learned) return false;
        if (state.vocabFilter === 'leech' && (Number(v.wrongCount) || 0) < 3) return false;
        const vPos = normalizePosLabel(v.pos || v.slot || '');
        if (state.quizPosFilter && state.quizPosFilter !== 'all' && vPos !== state.quizPosFilter) return false;
        if (state.quizTopicFilter === '__none__' && v.topic) return false;
        if (state.quizTopicFilter && state.quizTopicFilter !== 'all' && state.quizTopicFilter !== '__none__' && v.topic !== state.quizTopicFilter) return false;
        if (state.quizHskFilter && state.quizHskFilter !== 'all' && (v.hsk || '') !== state.quizHskFilter) return false;
        if (state.quizLessonFilter && state.quizLessonFilter !== 'all' && (v.lesson || '') !== state.quizLessonFilter) return false;
        return true;
      });
    }

    function updateQuizDeckInfoUI() {
      const el = document.getElementById('quiz-deck-info');
      if (!el) return;
      const count = getFilteredVocab().length;
      const parts = [`Đang ôn: ${count} thẻ`];
      if (state.quizPosFilter && state.quizPosFilter !== 'all') {
        parts.push(`Loại: ${state.quizPosFilter}`);
      }
      if (state.quizTopicFilter === '__none__') {
        parts.push('Chủ đề: Chưa phân loại');
      } else if (state.quizTopicFilter && state.quizTopicFilter !== 'all') {
        parts.push(`Chủ đề: ${state.quizTopicFilter}`);
      }
      if (state.quizHskFilter && state.quizHskFilter !== 'all') {
        parts.push(state.quizHskFilter);
      }
      if (state.quizLessonFilter && state.quizLessonFilter !== 'all') {
        parts.push(`Bài ${state.quizLessonFilter}`);
      }
      el.textContent = parts.join(' - ');

      const activeFilterCount = [
        state.quizPosFilter,
        state.quizTopicFilter,
        state.quizHskFilter,
        state.quizLessonFilter,
        state.vocabFilter
      ].filter(val => val && val !== 'all').length;
      const filterBadgeEl = document.getElementById('quiz-filters-badge');
      if (filterBadgeEl) {
        filterBadgeEl.textContent = String(activeFilterCount);
        filterBadgeEl.classList.toggle('hidden', activeFilterCount === 0);
      }

      updateWrongQuizButtonUI();
      updateSrsDueButtonUI();
    }

    function updateWrongQuizButtonUI() {
      const countEl = document.getElementById('quiz-wrong-count');
      if (!countEl) return;
      const wrongTotal = state.vocab.filter(v => (Number(v.wrongCount) || 0) > 0).length;
      countEl.textContent = String(wrongTotal);
    }

    function updateSrsDueButtonUI() {
      const countEl = document.getElementById('quiz-srs-due-count');
      const tomorrowEl = document.getElementById('quiz-srs-tomorrow-count');
      const navBadgeEl = document.getElementById('nav-srs-due-badge');
      const now = Date.now();
      const filtered = getFilteredVocab();
      const dueTotal = filtered.filter(v => (v.learned || (Number(v.srsLevel) || 0) > 0) && (Number(v.nextReview) || 0) <= now).length;
      if (countEl) countEl.textContent = String(dueTotal);

      const allDueTotal = state.vocab.filter(v => (v.learned || (Number(v.srsLevel) || 0) > 0) && (Number(v.nextReview) || 0) <= now).length;
      if (navBadgeEl) {
        navBadgeEl.textContent = String(allDueTotal);
        navBadgeEl.classList.toggle('hidden', allDueTotal === 0);
      }
      if (tomorrowEl) {
        const endOfTomorrow = new Date();
        endOfTomorrow.setHours(23, 59, 59, 999);
        endOfTomorrow.setDate(endOfTomorrow.getDate() + 1);
        const tomorrowEndTs = endOfTomorrow.getTime();
        const tomorrowTotal = filtered.filter(v => (v.learned || (Number(v.srsLevel) || 0) > 0) && (Number(v.nextReview) || 0) > now && (Number(v.nextReview) || 0) <= tomorrowEndTs).length;
        tomorrowEl.textContent = String(tomorrowTotal);
      }
    }

    window.toggleVocabLearnedById = function(id) {
      const target = state.vocab.find(v => v.id === id);
      if (!target) return;
      toggleVocabLearned(target);
      updateQuizDeckInfoUI();
    };

    function updateLearnedToggleButton(btn, isLearned) {
      if (!btn) return;
      if (isLearned) {
        btn.className = 'px-2.5 py-1 rounded-full text-xs font-semibold border transition flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50';
        btn.innerHTML = `<i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i><span>Đã học</span>`;
      } else {
        btn.className = 'px-2.5 py-1 rounded-full text-xs font-medium border transition flex items-center gap-1 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700';
        btn.innerHTML = `<i data-lucide="circle" class="w-3.5 h-3.5"></i><span>Chưa học</span>`;
      }
      window.lucide?.createIcons({ root: btn });
    }

    function toggleVocabLearned(vocabItem) {
      if (!vocabItem) return;
      const target = state.vocab.find(v => v.id === vocabItem.id) || state.vocab.find(v => v.hanzi === vocabItem.hanzi);
      if (!target) return;
      target.learned = !target.learned;
      vocabItem.learned = target.learned;
      if (target.learned) {
        target.wrongCount = 0;
        vocabItem.wrongCount = 0;
        target.srsLevel = Math.max(2, Number(target.srsLevel) || 0);
        vocabItem.srsLevel = target.srsLevel;
        target.nextReview = Date.now() + 3 * 24 * 60 * 60 * 1000;
        vocabItem.nextReview = target.nextReview;
      } else {
        target.srsLevel = 0;
        vocabItem.srsLevel = 0;
        target.nextReview = Date.now();
        vocabItem.nextReview = target.nextReview;
      }
      saveVocab();
      if (state.activeTab === 'vocab') {
        renderVocabList();
      }
      updateVocabProgressStats();
      updateWrongQuizButtonUI();
      updateSrsDueButtonUI();
      return target.learned;
    }

    function updateQuizLearnedBtn() {
      const q = state.quiz.questions[state.quiz.currentIndex];
      const btn = document.getElementById('btn-quiz-toggle-learned');
      if (!q || !btn) return;
      const actual = state.vocab.find(v => v.id === q.id) || q;
      updateLearnedToggleButton(btn, Boolean(actual.learned));
    }

    function updateQuizFormatUI() {
      document.querySelectorAll('.quiz-format-btn').forEach(btn => {
        const active = btn.dataset.quizFormat === state.quizFormat;
        btn.className = active
          ? 'quiz-format-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
          : 'quiz-format-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
    }

    function updateQuizDirectionUI() {
      document.querySelectorAll('.quiz-dir-btn').forEach(btn => {
        const active = btn.dataset.quizDir === state.quizDirection;
        btn.className = active
          ? 'quiz-dir-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
          : 'quiz-dir-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
    }

    function getLocalDateStr(offsetDays = 0) {
      const d = new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }

    function getDailyStats() {
      const today = getLocalDateStr(0);
      const yesterday = getLocalDateStr(-1);
      let stats = { date: today, count: 0, goal: 20, streak: 0, lastActiveDate: '', history: {} };
      try {
        const raw = localStorage.getItem(STORAGE_KEY_DAILY_STATS);
        if (raw) {
          const parsed = JSON.parse(raw);
          const rawHistory = (parsed.history && typeof parsed.history === 'object') ? parsed.history : {};
          const cutoffTs = Date.now() - 35 * 24 * 60 * 60 * 1000;
          const cleanHistory = {};
          Object.entries(rawHistory).forEach(([k, v]) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
            const ts = new Date(k + 'T00:00:00').getTime();
            if (!Number.isNaN(ts) && ts >= cutoffTs) {
              cleanHistory[k] = Math.max(0, Number(v) || 0);
            }
          });
          stats = {
            date: parsed.date || today,
            count: Math.max(0, Number(parsed.count) || 0),
            goal: Math.max(1, Number(parsed.goal) || 20),
            streak: Math.max(0, Number(parsed.streak) || 0),
            lastActiveDate: parsed.lastActiveDate || '',
            history: cleanHistory
          };
          if (stats.date && /^\d{4}-\d{2}-\d{2}$/.test(stats.date)) {
            stats.history[stats.date] = Math.max(stats.history[stats.date] || 0, stats.count);
          }
        }
      } catch (e) {}

      if (stats.date !== today) {
        stats.date = today;
        stats.count = stats.history[today] || 0;
        if (stats.lastActiveDate !== yesterday && stats.lastActiveDate !== today) {
          stats.streak = 0;
        }
        safeSetStorage(STORAGE_KEY_DAILY_STATS, JSON.stringify(stats));
      }
      return stats;
    }

    function saveDailyStats(stats) {
      safeSetStorage(STORAGE_KEY_DAILY_STATS, JSON.stringify(stats));
      updateDailyStatsUI();
    }

    function incrementDailyReviewCount() {
      const today = getLocalDateStr(0);
      const yesterday = getLocalDateStr(-1);
      const stats = getDailyStats();
      stats.count += 1;
      if (!stats.history || typeof stats.history !== 'object') stats.history = {};
      stats.history[today] = stats.count;
      // Keep only last 35 days in history
      const cutoffTs = Date.now() - 35 * 24 * 60 * 60 * 1000;
      Object.keys(stats.history).forEach(k => {
        const ts = new Date(k + 'T00:00:00').getTime();
        if (Number.isNaN(ts) || ts < cutoffTs) delete stats.history[k];
      });
      if (stats.lastActiveDate !== today) {
        stats.streak = stats.lastActiveDate === yesterday ? stats.streak + 1 : 1;
        stats.lastActiveDate = today;
      }
      saveDailyStats(stats);
    }

    function renderDailyHeatmap(stats) {
      const container = document.getElementById('quiz-daily-heatmap');
      if (!container) return;
      const history = (stats && stats.history) || {};
      const goal = Math.max(1, Number(stats?.goal) || 20);
      const cells = [];
      for (let offset = -27; offset <= 0; offset++) {
        const dateKey = getLocalDateStr(offset);
        const count = Number(history[dateKey]) || 0;
        let colorCls = 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700/80';
        if (count > 0) {
          const ratio = count / goal;
          if (ratio >= 1) {
            colorCls = 'bg-emerald-600 dark:bg-emerald-500 border-emerald-700 dark:border-emerald-400';
          } else if (ratio >= 0.6) {
            colorCls = 'bg-emerald-400 dark:bg-emerald-600 border-emerald-500 dark:border-emerald-500';
          } else if (ratio >= 0.25) {
            colorCls = 'bg-emerald-300 dark:bg-emerald-700 border-emerald-400 dark:border-emerald-600';
          } else {
            colorCls = 'bg-amber-200 dark:bg-amber-800/70 border-amber-300 dark:border-amber-700';
          }
        }
        const isToday = offset === 0;
        cells.push(`<span title="${dateKey}: ${count} từ đã ôn" class="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[3px] border ${colorCls} ${isToday ? 'ring-1 ring-blue-500 ring-offset-1 dark:ring-offset-slate-900' : ''} inline-block transition"></span>`);
      }
      container.innerHTML = cells.join('');
    }

    function updateDailyStatsUI() {
      const stats = getDailyStats();
      const textEl = document.getElementById('quiz-daily-text');
      const fillEl = document.getElementById('quiz-daily-fill');
      if (textEl) {
        textEl.textContent = `Hôm nay: ${stats.count}/${stats.goal} từ • Chuỗi: ${stats.streak} ngày`;
      }
      if (fillEl) {
        const pct = Math.min(100, Math.round((stats.count / Math.max(1, stats.goal)) * 100));
        fillEl.style.width = `${pct}%`;
      }
      renderDailyHeatmap(stats);
    }

    const SRS_INTERVAL_DAYS = [1, 3, 7, 15, 30];
    const SRS_GOOD_INTERVAL_DAYS = [3, 7, 15, 30];

    function recordVocabAnswerResult(vocabItem, ratingOrBool, options = {}) {
      if (!vocabItem) return;
      const target = state.vocab.find(v => v.id === vocabItem.id) || state.vocab.find(v => v.hanzi === vocabItem.hanzi);
      if (!target) return;

      const rating = typeof ratingOrBool === 'string'
        ? ratingOrBool
        : (ratingOrBool ? 'quiz_pass' : 'again');

      if (rating === 'again') {
        target.correctStreak = 0;
        target.srsLevel = 0;
        target.nextReview = Date.now();
        target.wrongCount = (Number(target.wrongCount) || 0) + 1;
      } else {
        let days = 1;
        if (rating === 'hard') {
          target.correctStreak = (Number(target.correctStreak) || 0) + 1;
          target.srsLevel = Math.max(1, Number(target.srsLevel) || 0);
          days = 1;
        } else if (rating === 'good') {
          target.correctStreak = (Number(target.correctStreak) || 0) + 1;
          target.srsLevel = Math.min(SRS_INTERVAL_DAYS.length, (Number(target.srsLevel) || 0) + 1);
          const goodIdx = Math.min(Math.max(0, target.srsLevel - 1), SRS_GOOD_INTERVAL_DAYS.length - 1);
          days = SRS_GOOD_INTERVAL_DAYS[goodIdx];
        } else if (rating === 'easy') {
          target.correctStreak = (Number(target.correctStreak) || 0) + 2;
          target.srsLevel = Math.min(SRS_INTERVAL_DAYS.length, (Number(target.srsLevel) || 0) + 2);
          days = Math.max(7, SRS_INTERVAL_DAYS[Math.min(target.srsLevel - 1, SRS_INTERVAL_DAYS.length - 1)]);
        } else {
          // Standard Quiz pass
          target.correctStreak = (Number(target.correctStreak) || 0) + 1;
          target.srsLevel = (Number(target.srsLevel) || 0) + 1;
          days = SRS_INTERVAL_DAYS[Math.min(target.srsLevel - 1, SRS_INTERVAL_DAYS.length - 1)];
        }
        target.nextReview = Date.now() + days * 24 * 60 * 60 * 1000;

        if ((Number(target.wrongCount) || 0) > 0) {
          target.wrongCount = Math.max(0, (Number(target.wrongCount) || 0) - 1);
        }
        if (state.autoMarkLearned && (target.correctStreak >= 2 || target.srsLevel >= 2) && !target.learned) {
          target.learned = true;
          target.wrongCount = 0;
          showToast(`Đã tự động đánh dấu "${target.hanzi}" là Đã học!`, 'success');
        }
      }

      vocabItem.correctStreak = target.correctStreak;
      vocabItem.srsLevel = target.srsLevel;
      vocabItem.nextReview = target.nextReview;
      vocabItem.wrongCount = target.wrongCount;
      vocabItem.learned = target.learned;

      saveVocab();
      if (state.activeTab === 'vocab') {
        renderVocabList();
      }
      updateVocabProgressStats();
      updateWrongQuizButtonUI();
      updateSrsDueButtonUI();
      if (!options.skipDailyCount) {
        incrementDailyReviewCount();
      }
    }

    function splitNormalizedMeanings(raw) {
      return String(raw || '')
        .normalize('NFC')
        .replace(/\([^)]*\)/g, '')
        .replace(/（[^）]*）/g, '')
        .split(/[,;/]/)
        .map(s => s.trim().toLowerCase().replace(/\s+/g, ' '))
        .filter(Boolean);
    }

    function pickUniqueMeaningDistractors(targetItem, count = 3) {
      const targetMeaning = String(targetItem.meaning || '').trim().toLowerCase();
      const targetPos = normalizePosLabel(targetItem.pos || targetItem.slot || '');
      const usedMeanings = new Set([targetMeaning]);
      const usedMeaningParts = new Set(splitNormalizedMeanings(targetItem.meaning));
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
          const parts = splitNormalizedMeanings(cand.meaning);
          const hasOverlap = state.quizDirection === 'vi-zh' && parts.some(p => usedMeaningParts.has(p));
          if (!usedMeanings.has(m) && !usedHanzi.has(h) && !hasOverlap) {
            usedMeanings.add(m);
            parts.forEach(p => usedMeaningParts.add(p));
            usedHanzi.add(h);
            picked.push(cand);
            pickedIds.add(cand.id);
          }
        }
      };

      // Ưu tiên đáp án nhiễu cùng loại từ trước, sau đó mới lấy khác loại từ
      tryPickUnique(samePosCandidates);
      if (picked.length < count) tryPickUnique(otherPosCandidates);

      // Fallback chỉ khi kho từ có ít hơn 4 nghĩa khác nhau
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

    function formatElapsedDuration(ms) {
      const totalSec = Math.max(1, Math.round(Math.max(0, Number(ms) || 0) / 1000));
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      return mins > 0 ? `${mins} phút ${secs} giây` : `${secs} giây`;
    }

    function startQuiz(mode, customList = null) {
      clearAutoNextTimer();
      if (state.vocab.length === 0) {
        document.getElementById('quiz-empty').classList.remove('hidden');
        showToast('Kho từ vựng đang trống!', 'error');
        return;
      }

      const sourceList = customList || getFilteredVocab();
      if (sourceList.length === 0) {
        showToast('Không có từ nào phù hợp với bộ lọc hiện tại!', 'info');
        return;
      }

      if (mode === 'custom' && Array.isArray(customList) && customList.length > 0) {
        state.quiz.customSourceList = [...customList];
      } else if (mode !== 'missed') {
        state.quiz.customSourceList = null;
      }

      let usableList = sourceList;
      if (state.quizDirection === 'zh-pinyin' && state.quizFormat !== 'handwriting') {
        usableList = sourceList.filter(v => String(v.pinyin || '').trim().length > 0);
        if (usableList.length === 0) {
          showToast('Không có từ nào có dữ liệu Pinyin để ôn chiều Hán → Pinyin!', 'info');
          return;
        }
      }

      const preserveOrder = mode === 'wrong' || mode === 'srs';
      let pool = preserveOrder ? [...usableList] : shuffleArray(usableList);
      if (mode === 'quick10' && !customList) {
        pool = pool.slice(0, Math.min(10, pool.length));
      }

      if (state.quizFormat === 'handwriting') {
        startHandwritingMode(pool, preserveOrder, mode);
        return;
      }
      if (state.quizFormat === 'flashcard') {
        startFlashcardMode(pool, mode);
        return;
      }

      state.quiz = {
        ...state.quiz,
        active: true,
        mode: mode,
        questions: pool,
        currentIndex: 0,
        score: 0,
        missed: [],
        answered: false,
        options: [],
        startedAt: Date.now()
      };

      document.getElementById('hw-mode-area').classList.add('hidden');
      document.getElementById('flashcard-area')?.classList.add('hidden');
      document.getElementById('quiz-empty').classList.add('hidden');
      document.getElementById('quiz-summary').classList.add('hidden');
      document.getElementById('quiz-stage').classList.remove('hidden');

      renderQuizQuestion();
    }

    function startWrongVocabQuiz() {
      const wrongList = state.vocab
        .filter(v => (Number(v.wrongCount) || 0) > 0)
        .sort((a, b) => (Number(b.wrongCount) || 0) - (Number(a.wrongCount) || 0));
      if (wrongList.length === 0) {
        showToast('Chưa có từ nào từng trả lời sai!', 'info');
        return;
      }
      startQuiz('wrong', wrongList);
    }

    function startSrsDueQuiz() {
      const now = Date.now();
      const dueList = getFilteredVocab()
        .filter(v => (v.learned || (Number(v.srsLevel) || 0) > 0) && (Number(v.nextReview) || 0) <= now)
        .sort((a, b) => (Number(a.nextReview) || 0) - (Number(b.nextReview) || 0));
      if (dueList.length === 0) {
        showToast('Tuyệt vời! Hôm nay không còn từ nào đến hạn ôn tập.', 'success');
        return;
      }
      startQuiz('srs', dueList);
    }

    function generatePinyinDistractors(targetItem, count = 3) {
      const toneGroups = [
        ['a', 'ā', 'á', 'ǎ', 'à'],
        ['e', 'ē', 'é', 'ě', 'è'],
        ['i', 'ī', 'í', 'ǐ', 'ì'],
        ['o', 'ō', 'ó', 'ǒ', 'ò'],
        ['u', 'ū', 'ú', 'ǔ', 'ù'],
        ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ']
      ];
      const charToGroup = new Map();
      toneGroups.forEach(group => {
        group.forEach(ch => {
          charToGroup.set(ch, group);
          charToGroup.set(ch.toUpperCase(), group.map(g => g.toUpperCase()));
        });
      });

      const targetPinyin = String(targetItem?.pinyin || '').trim();
      const usedPinyins = new Set([targetPinyin.toLowerCase()]);
      const distractors = [];

      const chars = Array.from(targetPinyin);
      const tonedPositions = [];
      const anyVowelPositions = [];
      chars.forEach((ch, idx) => {
        if (charToGroup.has(ch)) {
          anyVowelPositions.push(idx);
          const group = charToGroup.get(ch);
          if (group.indexOf(ch) > 0) tonedPositions.push(idx);
        }
      });

      const mutablePositions = tonedPositions.length > 0 ? tonedPositions : anyVowelPositions;
      const variants = [];
      if (mutablePositions.length > 0) {
        for (const pos of mutablePositions) {
          const orig = chars[pos];
          const group = charToGroup.get(orig);
          for (const alt of group) {
            if (alt === orig) continue;
            const copy = [...chars];
            copy[pos] = alt;
            variants.push(copy.join(''));
          }
        }
        if (mutablePositions.length >= 2) {
          for (let i = 0; i < 12; i++) {
            const copy = [...chars];
            mutablePositions.forEach(pos => {
              const group = charToGroup.get(copy[pos]);
              copy[pos] = group[Math.floor(Math.random() * group.length)];
            });
            variants.push(copy.join(''));
          }
        }
      }

      for (const variant of shuffleArray(variants)) {
        if (distractors.length >= count) break;
        const key = variant.trim().toLowerCase();
        if (key && !usedPinyins.has(key)) {
          usedPinyins.add(key);
          distractors.push({ id: `__py_dist_${distractors.length}`, pinyin: variant });
        }
      }

      if (distractors.length < count) {
        const otherPinyins = shuffleArray(state.vocab.filter(v => v.id !== targetItem.id && v.pinyin));
        for (const other of otherPinyins) {
          if (distractors.length >= count) break;
          const py = String(other.pinyin || '').trim();
          const key = py.toLowerCase();
          if (key && !usedPinyins.has(key)) {
            usedPinyins.add(key);
            distractors.push({ id: `__py_dist_${distractors.length}`, pinyin: py });
          }
        }
      }

      return distractors;
    }

    function renderCurrentQuizPinyin() {
      const q = state.quiz.questions[state.quiz.currentIndex];
      const pinyinEl = document.getElementById('quiz-pinyin');
      const noteEl = document.getElementById('quiz-note');
      if (!q) return;

      const showPinyin = state.pinyinQuizMode === 'always' || (state.pinyinQuizMode === 'after' && state.quiz.answered);
      if (state.quizFormat === 'cloze') {
        const cloze = state.quiz.currentCloze;
        pinyinEl.innerHTML = showPinyin && q.pinyin ? renderColoredPinyin(q.pinyin) : '';
        if (cloze && cloze.hasSentence) {
          noteEl.textContent = cloze.vi ? `Nghĩa câu: ${cloze.vi}` : '';
        } else {
          noteEl.textContent = state.quiz.answered && q.note ? `Ghi chú: ${q.note}` : '';
        }
        return;
      }

      // Chiều Việt -> Hán, Nghe -> Hán/Việt, hoặc Hán -> Pinyin: tuyệt đối không lộ Pinyin trước khi trả lời
      if ((state.quizDirection === 'vi-zh' || state.quizDirection === 'audio-zh' || state.quizDirection === 'zh-pinyin') && !state.quiz.answered) {
        pinyinEl.innerHTML = '';
        noteEl.textContent = '';
        return;
      }

      pinyinEl.innerHTML = showPinyin && q.pinyin ? renderColoredPinyin(q.pinyin) : '';
      noteEl.textContent = state.quiz.answered && q.note ? `Ghi chú: ${q.note}` : '';
    }

    function buildClozeContext(q) {
      const target = String(q?.hanzi || '').trim();
      if (!target) return { hasSentence: false };

      let matched = null;
      if (Array.isArray(q.examples) && q.examples.length > 0) {
        matched = q.examples.find(ex => ex && String(ex.zh || '').includes(target)) || q.examples[0];
      }
      if (!matched && Array.isArray(state.grammar)) {
        for (const g of state.grammar) {
          const found = (g.sentences || []).find(s => s && String(s.zh || '').includes(target));
          if (found) {
            matched = found;
            break;
          }
        }
      }

      if (matched && String(matched.zh || '').includes(target)) {
        const parts = String(matched.zh).split(target);
        const blankHtml = '<span class="inline-block min-w-[3rem] px-2 py-0.5 mx-1 rounded-lg border-b-2 border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 font-bold text-center">____</span>';
        const maskedHtml = parts.map(p => escapeHtml(p)).join(blankHtml);
        return {
          hasSentence: true,
          maskedHtml,
          fullZh: matched.zh,
          vi: matched.vi || '',
          pinyin: matched.pinyin || ''
        };
      }

      return { hasSentence: false, vi: q.meaning || '', note: q.note || '' };
    }

    function renderQuizQuestion() {
      const q = state.quiz.questions[state.quiz.currentIndex];
      const total = state.quiz.questions.length;
      state.quiz.answered = false;
      state.quiz.currentCloze = state.quizFormat === 'cloze' ? buildClozeContext(q) : null;

      const modeLabels = {
        quick10: 'Quiz nhanh (10 từ)',
        all: 'Ôn toàn bộ kho từ',
        missed: 'Ôn lại từ sai',
        wrong: 'Ôn từ hay sai',
        srs: 'Ôn từ đến hạn (SRS)',
        custom: 'Ôn theo từ đã chọn'
      };
      document.getElementById('quiz-mode-label').textContent = modeLabels[state.quiz.mode] || 'Ôn tập';
      document.getElementById('quiz-progress-text').textContent = `Câu ${state.quiz.currentIndex + 1} / ${total}`;
      document.getElementById('quiz-progress-bar').style.width = `${((state.quiz.currentIndex + 1) / total) * 100}%`;

      const promptEl = document.getElementById('quiz-hanzi');
      const audioPromptBtn = document.getElementById('btn-quiz-audio-prompt');
      const speakBtn = document.getElementById('btn-quiz-speak');
      const isCloze = state.quizFormat === 'cloze';
      const useTyping = !isCloze && (state.quizFormat === 'typing' || state.vocab.length < 4);

      if (isCloze) {
        if (audioPromptBtn) audioPromptBtn.classList.add('hidden');
        if (speakBtn) speakBtn.classList.add('hidden');
        const cloze = state.quiz.currentCloze;
        if (cloze && cloze.hasSentence) {
          promptEl.className = 'text-xl sm:text-2xl font-hanzi font-semibold leading-relaxed text-slate-900 dark:text-white';
          promptEl.innerHTML = cloze.maskedHtml;
        } else {
          promptEl.className = 'text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white';
          promptEl.textContent = q.meaning;
        }
      } else if (state.quizDirection === 'audio-zh') {
        promptEl.classList.add('hidden');
        promptEl.className = 'hidden font-hanzi text-6xl sm:text-7xl font-bold tracking-wide text-slate-900 dark:text-white select-all';
        promptEl.textContent = q.hanzi;
        if (audioPromptBtn) audioPromptBtn.classList.remove('hidden');
        if (speakBtn) speakBtn.classList.add('hidden');
        if (q?.hanzi) speakChinese(q.hanzi);
      } else if (state.quizDirection === 'vi-zh') {
        if (audioPromptBtn) audioPromptBtn.classList.add('hidden');
        promptEl.className = 'text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white';
        promptEl.textContent = q.meaning;
        if (speakBtn) speakBtn.classList.add('hidden');
      } else {
        if (audioPromptBtn) audioPromptBtn.classList.add('hidden');
        promptEl.className = 'font-hanzi text-6xl sm:text-7xl font-bold tracking-wide text-slate-900 dark:text-white select-all';
        promptEl.textContent = q.hanzi;
        if (state.quizDirection === 'zh-pinyin') {
          if (speakBtn) speakBtn.classList.add('hidden');
        } else {
          if (speakBtn) speakBtn.classList.toggle('hidden', useTyping);
          if (state.autoSpeak && !useTyping && q?.hanzi) {
            speakChinese(q.hanzi);
          }
        }
      }

      renderCurrentQuizPinyin();
      updateQuizLearnedBtn();

      const feedbackEl = document.getElementById('quiz-feedback');
      feedbackEl.classList.add('hidden');

      const optionsContainer = document.getElementById('quiz-options');
      const selfCheckContainer = document.getElementById('quiz-selfcheck');

      if (!useTyping) {
        selfCheckContainer.classList.add('hidden');
        optionsContainer.classList.remove('hidden');

        const distractors = (!isCloze && state.quizDirection === 'zh-pinyin')
          ? generatePinyinDistractors(q, 3)
          : pickUniqueMeaningDistractors(q, 3);
        const options = shuffleArray([q, ...distractors]);
        state.quiz.options = options;

        optionsContainer.innerHTML = options.map((opt, idx) => `
          <button type="button" data-opt-idx="${idx}" onclick="selectQuizOption(${idx})"
            class="quiz-opt-btn group text-left p-4 rounded-xl border-2 border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition flex items-center gap-3">
            <span class="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0 group-hover:border-blue-400 group-hover:text-blue-600">${idx + 1}</span>
            ${isCloze
              ? `<span class="font-hanzi text-2xl font-bold text-slate-800 dark:text-slate-100">${escapeHtml(opt.hanzi)}</span>`
              : state.quizDirection === 'audio-zh'
              ? `<div class="flex flex-wrap items-baseline gap-2"><span class="font-hanzi text-2xl font-bold text-slate-800 dark:text-slate-100">${escapeHtml(opt.hanzi)}</span><span class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">— ${escapeHtml(opt.meaning)}</span></div>`
              : state.quizDirection === 'zh-pinyin'
                ? `<span class="text-lg font-semibold text-blue-600 dark:text-blue-400">${escapeHtml(opt.pinyin || '')}</span>`
                : state.quizDirection === 'vi-zh'
                  ? `<span class="font-hanzi text-2xl font-bold text-slate-800 dark:text-slate-100">${escapeHtml(opt.hanzi)}</span>`
                  : `<span class="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100">${escapeHtml(opt.meaning)}</span>`}
          </button>
        `).join('');
      } else {
        optionsContainer.classList.add('hidden');
        selfCheckContainer.classList.remove('hidden');
        const input = document.getElementById('quiz-selfcheck-input');
        input.value = '';
        input.disabled = false;
        input.placeholder = state.quizDirection === 'vi-zh'
          ? 'Nhập Hán tự tương ứng...'
          : state.quizDirection === 'zh-pinyin'
            ? 'Nhập Pinyin của từ này...'
            : state.quizDirection === 'audio-zh'
              ? 'Nhập Hán tự hoặc nghĩa tiếng Việt...'
              : 'Nhập nghĩa tiếng Việt của từ này...';
        document.getElementById('quiz-pinyin-tip')?.classList.toggle('hidden', state.quizDirection !== 'zh-pinyin');
        input.focus();
      }
      window.lucide?.createIcons({ root: document.getElementById('quiz-stage') });
      startQuizCountdown(q);
    }

    let quizCountdownInterval = null;

    function updateQuizTimerUI() {
      document.querySelectorAll('.quiz-timer-btn').forEach(btn => {
        const val = Number(btn.dataset.quizTimer) || 0;
        const active = val === state.timeLimitSeconds;
        btn.className = active
          ? 'quiz-timer-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-300 shadow-sm transition'
          : 'quiz-timer-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
    }

    function stopQuizCountdown() {
      if (quizCountdownInterval) {
        clearInterval(quizCountdownInterval);
        quizCountdownInterval = null;
      }
      document.getElementById('quiz-timer-wrapper')?.classList.add('hidden');
    }

    function startQuizCountdown(q) {
      stopQuizCountdown();
      const limitSec = Number(state.timeLimitSeconds) || 0;
      const isTimedFormat = state.quizFormat === 'choice' || state.quizFormat === 'typing' || state.quizFormat === 'cloze';
      if (!state.quiz.active || state.quiz.answered || limitSec <= 0 || !isTimedFormat) return;

      const wrapper = document.getElementById('quiz-timer-wrapper');
      const textEl = document.getElementById('quiz-timer-text');
      const barEl = document.getElementById('quiz-timer-bar');
      if (!wrapper || !textEl || !barEl) return;

      wrapper.classList.remove('hidden');
      const totalMs = limitSec * 1000;
      const startedAt = Date.now();
      textEl.textContent = `${limitSec.toFixed(1)}s`;
      barEl.style.width = '100%';
      barEl.className = 'h-full bg-amber-500 rounded-full transition-all duration-75';

      quizCountdownInterval = setInterval(() => {
        if (!state.quiz.active || state.quiz.answered) {
          stopQuizCountdown();
          return;
        }
        const elapsed = Date.now() - startedAt;
        const remainingMs = Math.max(0, totalMs - elapsed);
        const pct = (remainingMs / totalMs) * 100;
        textEl.textContent = `${(remainingMs / 1000).toFixed(1)}s`;
        barEl.style.width = `${pct}%`;
        if (pct <= 35) {
          barEl.className = 'h-full bg-rose-500 rounded-full transition-all duration-75';
        }
        if (remainingMs <= 0) {
          stopQuizCountdown();
          state.quiz.answered = true;
          state.quiz.lastOverrideData = null;
          const inp = document.getElementById('quiz-selfcheck-input');
          if (inp) inp.disabled = true;
          document.querySelectorAll('.quiz-opt-btn').forEach((btn, i) => {
            btn.disabled = true;
            const opt = state.quiz.options[i];
            if (opt && opt.id === q.id) {
              btn.className = 'quiz-opt-btn text-left p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 flex items-center gap-3';
            } else {
              btn.className = 'quiz-opt-btn text-left p-4 rounded-xl border-2 border-slate-200 dark:border-slate-800 opacity-50 flex items-center gap-3';
            }
          });
          state.quiz.missed.push(q);
          recordVocabAnswerResult(q, false);
          updateQuizLearnedBtn();
          showQuizFeedback(false, q);
          showToast('Hết thời gian phản xạ!', 'info');
        }
      }, 50);
    }

    window.selectQuizOption = function(idx) {
      if (!state.quiz.active || state.quiz.answered) return;
      stopQuizCountdown();
      const q = state.quiz.questions[state.quiz.currentIndex];
      const chosen = state.quiz.options[idx];
      if (!chosen) return;

      state.quiz.answered = true;
      const isCorrect = chosen.id === q.id;
      if (isCorrect) {
        state.quiz.score++;
      } else {
        state.quiz.missed.push(q);
      }
      recordVocabAnswerResult(q, isCorrect);
      updateQuizLearnedBtn();

      // Highlight buttons
      document.querySelectorAll('.quiz-opt-btn').forEach((btn, i) => {
        btn.disabled = true;
        const opt = state.quiz.options[i];
        if (opt.id === q.id) {
          btn.className = 'quiz-opt-btn text-left p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 flex items-center gap-3';
        } else if (i === idx && !isCorrect) {
          btn.className = 'quiz-opt-btn text-left p-4 rounded-xl border-2 border-rose-500 bg-rose-50 dark:bg-rose-900/30 flex items-center gap-3';
        } else {
          btn.className = 'quiz-opt-btn text-left p-4 rounded-xl border-2 border-slate-200 dark:border-slate-800 opacity-50 flex items-center gap-3';
        }
      });

      showQuizFeedback(isCorrect, q);
    };

    function convertNumberedPinyinToToneMarks(str) {
      const toneMap = {
        a: ['a', 'ā', 'á', 'ǎ', 'à'],
        e: ['e', 'ē', 'é', 'ě', 'è'],
        i: ['i', 'ī', 'í', 'ǐ', 'ì'],
        o: ['o', 'ō', 'ó', 'ǒ', 'ò'],
        u: ['u', 'ū', 'ú', 'ǔ', 'ù'],
        'ü': ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ']
      };

      const normalizedUmlaut = String(str || '')
        .replace(/u:/gi, m => (m[0] === 'U' ? 'Ü' : 'ü'))
        .replace(/([ln])v/gi, (_, c) => c + (c === c.toUpperCase() ? 'Ü' : 'ü'));

      return normalizedUmlaut.replace(/([a-züA-ZÜ]+)([1-5])/g, (full, rawSyl, digit) => {
        const tone = parseInt(digit, 10);
        if (tone === 5) return rawSyl;

        const lower = rawSyl.toLowerCase();
        let targetIdx = -1;
        if (lower.includes('a')) {
          targetIdx = lower.indexOf('a');
        } else if (lower.includes('e')) {
          targetIdx = lower.indexOf('e');
        } else if (lower.includes('ou')) {
          targetIdx = lower.indexOf('o');
        } else {
          for (let k = lower.length - 1; k >= 0; k--) {
            if (Object.prototype.hasOwnProperty.call(toneMap, lower[k])) {
              targetIdx = k;
              break;
            }
          }
        }

        if (targetIdx === -1) return rawSyl;
        const ch = lower[targetIdx];
        const accented = toneMap[ch]?.[tone] || rawSyl[targetIdx];
        const finalChar = rawSyl[targetIdx] === rawSyl[targetIdx].toUpperCase() ? accented.toUpperCase() : accented;
        return rawSyl.slice(0, targetIdx) + finalChar + rawSyl.slice(targetIdx + 1);
      });
    }

    function handleSelfCheckSubmit() {
      if (!state.quiz.active || state.quiz.answered) return;
      const q = state.quiz.questions[state.quiz.currentIndex];
      const input = document.getElementById('quiz-selfcheck-input');
      const rawVal = input.value.trim();
      if (!rawVal) return;

      stopQuizCountdown();

      state.quiz.answered = true;
      input.disabled = true;

      let isCorrect = false;
      const normInputZh = normalizeChinese(rawVal);
      const normTargetZh = normalizeChinese(q.hanzi);
      const userNormVi = rawVal.normalize('NFC').toLowerCase().replace(/\s+/g, ' ');
      const meanings = splitNormalizedMeanings(q.meaning);

      if (state.quizDirection === 'vi-zh') {
        isCorrect = normInputZh.length > 0 && normInputZh === normTargetZh;
      } else if (state.quizDirection === 'zh-pinyin') {
        const userPy = convertNumberedPinyinToToneMarks(rawVal).toLowerCase().replace(/\s+/g, '');
        const targetPy = convertNumberedPinyinToToneMarks(String(q.pinyin || '')).toLowerCase().replace(/\s+/g, '');
        const isTonelessInput = stripPinyinTones(userPy) === userPy && !/[1-5]/.test(rawVal);
        isCorrect = targetPy.length > 0 && (
          userPy === targetPy ||
          (isTonelessInput && stripPinyinTones(userPy) === stripPinyinTones(targetPy))
        );
      } else if (state.quizDirection === 'audio-zh') {
        isCorrect = (normInputZh.length > 0 && normInputZh === normTargetZh) || meanings.some(m => m === userNormVi);
      } else {
        isCorrect = meanings.some(m => m === userNormVi);
      }

      if (isCorrect) {
        state.quiz.lastOverrideData = null;
        state.quiz.score++;
      } else {
        const targetVocab = state.vocab.find(v => v.id === q.id) || state.vocab.find(v => v.hanzi === q.hanzi);
        state.quiz.lastOverrideData = targetVocab ? {
          question: q,
          targetId: targetVocab.id,
          snapshot: {
            correctStreak: targetVocab.correctStreak,
            srsLevel: targetVocab.srsLevel,
            nextReview: targetVocab.nextReview,
            wrongCount: targetVocab.wrongCount,
            learned: targetVocab.learned
          }
        } : null;
        state.quiz.missed.push(q);
      }
      recordVocabAnswerResult(q, isCorrect);
      updateQuizLearnedBtn();

      showQuizFeedback(isCorrect, q, { allowOverride: !isCorrect });
    }

    function handleSelfCheckSkip() {
      if (!state.quiz.active || state.quiz.answered) return;
      stopQuizCountdown();
      const q = state.quiz.questions[state.quiz.currentIndex];
      const input = document.getElementById('quiz-selfcheck-input');
      state.quiz.answered = true;
      state.quiz.lastOverrideData = null;
      if (input) input.disabled = true;

      state.quiz.missed.push(q);
      recordVocabAnswerResult(q, false);
      updateQuizLearnedBtn();
      showQuizFeedback(false, q);
    }

    function handleQuizOverrideCorrect() {
      const ov = state.quiz.lastOverrideData;
      if (!state.quiz.active || !state.quiz.answered || !ov) return;
      const target = state.vocab.find(v => v.id === ov.targetId) || state.vocab.find(v => v.hanzi === ov.question.hanzi);
      if (target && ov.snapshot) {
        target.correctStreak = ov.snapshot.correctStreak;
        target.srsLevel = ov.snapshot.srsLevel;
        target.nextReview = ov.snapshot.nextReview;
        target.wrongCount = ov.snapshot.wrongCount;
        target.learned = ov.snapshot.learned;
      }
      const missIdx = state.quiz.missed.lastIndexOf(ov.question);
      if (missIdx !== -1) state.quiz.missed.splice(missIdx, 1);
      state.quiz.score++;
      state.quiz.lastOverrideData = null;

      recordVocabAnswerResult(ov.question, true, { skipDailyCount: true });
      updateQuizLearnedBtn();
      showQuizFeedback(true, ov.question);
      showToast('Đã ghi nhận câu trả lời của bạn là Đúng!', 'success');
    }

    let autoNextTimer = null;

    function clearAutoNextTimer() {
      if (autoNextTimer) {
        clearTimeout(autoNextTimer);
        autoNextTimer = null;
      }
    }

    function showQuizFeedback(isCorrect, q, options = {}) {
      clearAutoNextTimer();
      if (state.quizDirection === 'audio-zh') {
        const promptEl = document.getElementById('quiz-hanzi');
        const audioPromptBtn = document.getElementById('btn-quiz-audio-prompt');
        if (promptEl) promptEl.classList.remove('hidden');
        if (audioPromptBtn) audioPromptBtn.classList.add('hidden');
      }
      renderCurrentQuizPinyin();
      const speakBtn = document.getElementById('btn-quiz-speak');
      if (speakBtn) speakBtn.classList.remove('hidden');

      const useTyping = state.quizFormat !== 'cloze' && (state.quizFormat === 'typing' || state.vocab.length < 4);
      const cloze = state.quizFormat === 'cloze' ? state.quiz.currentCloze : null;
      if (cloze && cloze.hasSentence) {
        const promptEl = document.getElementById('quiz-hanzi');
        if (promptEl) {
          promptEl.innerHTML = escapeHtml(cloze.fullZh).split(escapeHtml(q.hanzi)).join(`<span class="text-blue-600 dark:text-blue-400 underline decoration-2 underline-offset-4">${escapeHtml(q.hanzi)}</span>`);
        }
        if (state.autoSpeak) speakChinese(cloze.fullZh);
      } else if (state.autoSpeak && q?.hanzi && (state.quizDirection === 'vi-zh' || state.quizDirection === 'zh-pinyin' || useTyping || state.quizFormat === 'cloze')) {
        speakChinese(q.hanzi);
      }

      const feedbackEl = document.getElementById('quiz-feedback');
      const textEl = document.getElementById('quiz-feedback-text');
      const nextBtn = document.getElementById('btn-quiz-next');
      const overrideBtn = document.getElementById('btn-quiz-override');

      feedbackEl.classList.remove('hidden');
      const coloredPyHtml = q.pinyin ? renderColoredPinyin(q.pinyin) : '—';
      if (isCorrect) {
        feedbackEl.className = 'rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200';
        textEl.innerHTML = `<strong>Chính xác!</strong> <span class="font-hanzi font-bold">${escapeHtml(q.hanzi)}</span> (${coloredPyHtml}) = ${escapeHtml(q.meaning)}`;
        if (overrideBtn) overrideBtn.classList.add('hidden');
      } else {
        feedbackEl.className = 'rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200';
        textEl.innerHTML = `<strong>Chưa đúng!</strong> Đáp án chuẩn: <strong class="font-hanzi">${escapeHtml(q.hanzi)}</strong> (${coloredPyHtml}) = <strong>${escapeHtml(q.meaning)}</strong>`;
        if (overrideBtn) overrideBtn.classList.toggle('hidden', !(options.allowOverride && state.quiz.lastOverrideData));
      }

      const isLast = state.quiz.currentIndex >= state.quiz.questions.length - 1;
      nextBtn.innerHTML = isLast
        ? `<span>Xem kết quả</span><i data-lucide="flag" class="w-4 h-4"></i>`
        : `<span>Câu tiếp theo</span><i data-lucide="arrow-right" class="w-4 h-4"></i>`;
      window.lucide?.createIcons({ root: document.getElementById('quiz-feedback') });

      if (isCorrect && state.autoNext) {
        const delayMs = state.autoSpeak ? (state.speechRate === 0.75 ? 1800 : 1500) : 900;
        autoNextTimer = setTimeout(() => {
          autoNextTimer = null;
          nextQuizQuestion();
        }, delayMs);
      }
    }

    function nextQuizQuestion() {
      clearAutoNextTimer();
      if (!state.quiz.active || !state.quiz.answered) return;
      if (state.quiz.currentIndex < state.quiz.questions.length - 1) {
        state.quiz.currentIndex++;
        renderQuizQuestion();
      } else {
        finishQuiz();
      }
    }

    function finishQuiz() {
      clearAutoNextTimer();
      stopQuizCountdown();
      state.quiz.active = false;
      document.getElementById('quiz-stage').classList.add('hidden');
      document.getElementById('flashcard-area')?.classList.add('hidden');
      document.getElementById('quiz-summary').classList.remove('hidden');

      const total = state.quiz.questions.length;
      const score = state.quiz.score;
      const pct = Math.round((score / total) * 100);

      document.getElementById('quiz-summary-score').textContent = `${score} / ${total} (${pct}%)`;
      const elapsedEl = document.getElementById('quiz-summary-time');
      if (elapsedEl) {
        elapsedEl.textContent = state.quiz.startedAt > 0
          ? `Thời gian hoàn thành: ${formatElapsedDuration(Date.now() - state.quiz.startedAt)}`
          : '';
      }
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
      window.lucide?.createIcons({ root: document.getElementById('quiz-summary') });
    }

    // =========================================================================
    // 7. TAB 3: KHO NGỮ PHÁP (GRAMMAR BANK)
    // =========================================================================
function exitStudySession() {
  clearAutoNextTimer();
  stopQuizCountdown();
  state.quiz.active = false;
  document.getElementById('quiz-stage')?.classList.add('hidden');
  document.getElementById('quiz-summary')?.classList.add('hidden');
  document.getElementById('flashcard-area')?.classList.add('hidden');
  document.getElementById('hw-mode-area')?.classList.add('hidden');
  if (state.vocab.length === 0) {
    document.getElementById('quiz-empty')?.classList.remove('hidden');
  }
}

let fcFlipped = false;

function startFlashcardMode(pool, mode) {
  clearAutoNextTimer();
  state.quiz = {
    ...state.quiz,
    active: false,
    mode: mode,
    questions: pool,
    currentIndex: 0,
    score: 0,
    missed: [],
    answered: false,
    options: [],
    startedAt: Date.now()
  };
  fcFlipped = false;

  document.getElementById('hw-mode-area')?.classList.add('hidden');
  document.getElementById('quiz-empty')?.classList.add('hidden');
  document.getElementById('quiz-summary')?.classList.add('hidden');
  document.getElementById('quiz-stage')?.classList.add('hidden');
  document.getElementById('flashcard-area')?.classList.remove('hidden');

  renderFlashcard();
}

function renderFlashcard() {
  const idx = state.quiz.currentIndex;
  const total = state.quiz.questions.length;
  if (idx >= total) {
    finishQuiz();
    return;
  }

  fcFlipped = false;
  const item = state.quiz.questions[idx];
  const modeLabels = {
    quick10: 'Flashcard • Quiz nhanh (10 từ)',
    all: 'Flashcard • Ôn toàn bộ',
    missed: 'Flashcard • Ôn lại từ sai',
    wrong: 'Flashcard • Ôn từ hay sai',
    srs: 'Flashcard • Ôn từ đến hạn (SRS)',
    custom: 'Flashcard • Ôn theo từ đã chọn'
  };
  document.getElementById('fc-mode-label').textContent = modeLabels[state.quiz.mode] || 'Flashcard';
  document.getElementById('fc-progress-text').textContent = `Thẻ ${idx + 1} / ${total}`;
  document.getElementById('fc-progress-bar').style.width = `${((idx + 1) / total) * 100}%`;

  const fcFrontPrompt = document.getElementById('fc-hanzi');
  const fcSpeakBtn = document.getElementById('btn-fc-speak');
  const fcAudioPromptBtn = document.getElementById('btn-fc-audio-prompt');

  if (state.quizDirection === 'vi-zh') {
    fcFrontPrompt.className = 'text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white';
    fcFrontPrompt.textContent = item.meaning || '';
    fcSpeakBtn?.classList.add('hidden');
    fcAudioPromptBtn?.classList.add('hidden');
  } else if (state.quizDirection === 'audio-zh') {
    fcFrontPrompt.className = 'hidden font-hanzi text-6xl sm:text-7xl font-bold text-slate-900 dark:text-white leading-tight';
    fcFrontPrompt.textContent = item.hanzi || '';
    fcSpeakBtn?.classList.add('hidden');
    fcAudioPromptBtn?.classList.remove('hidden');
  } else if (state.quizDirection === 'zh-pinyin') {
    fcFrontPrompt.className = 'font-hanzi text-6xl sm:text-7xl font-bold text-slate-900 dark:text-white leading-tight';
    fcFrontPrompt.textContent = item.hanzi || '';
    fcSpeakBtn?.classList.add('hidden');
    fcAudioPromptBtn?.classList.add('hidden');
  } else {
    fcFrontPrompt.className = 'font-hanzi text-6xl sm:text-7xl font-bold text-slate-900 dark:text-white leading-tight';
    fcFrontPrompt.textContent = item.hanzi || '';
    fcSpeakBtn?.classList.remove('hidden');
    fcAudioPromptBtn?.classList.add('hidden');
  }

  document.getElementById('fc-back-hanzi').textContent = item.hanzi || '';
  document.getElementById('fc-pinyin').innerHTML = item.pinyin ? renderColoredPinyin(item.pinyin) : '';
  document.getElementById('fc-meaning').textContent = item.meaning || '';
  document.getElementById('fc-note').textContent = item.note ? `Ghi chú: ${item.note}` : '';
  updateFlashcardFrontPinyin();

  document.getElementById('fc-card')?.classList.remove('is-flipped');
  document.getElementById('fc-actions')?.classList.add('hidden');

  const actual = state.vocab.find(v => v.id === item.id) || item;
  updateLearnedToggleButton(document.getElementById('btn-fc-toggle-learned'), Boolean(actual.learned));
  window.lucide?.createIcons({ root: document.getElementById('flashcard-area') });

  if (state.quizDirection === 'audio-zh' && item?.hanzi) {
    speakChinese(item.hanzi);
  } else if (state.autoSpeak && state.quizDirection === 'zh-vi' && item?.hanzi) {
    speakChinese(item.hanzi);
  }
}

function updateFlashcardFrontPinyin() {
  const el = document.getElementById('fc-front-pinyin');
  if (!el) return;
  const item = state.quiz.questions[state.quiz.currentIndex];
  const shouldShow = Boolean(item?.pinyin && state.quizDirection === 'zh-vi' && state.pinyinQuizMode === 'always');
  el.innerHTML = shouldShow ? renderColoredPinyin(item.pinyin) : '';
  el.classList.toggle('hidden', !shouldShow);
}

function flipFlashcard() {
  fcFlipped = !fcFlipped;
  document.getElementById('fc-card')?.classList.toggle('is-flipped', fcFlipped);
  document.getElementById('fc-actions')?.classList.toggle('hidden', !fcFlipped);
  if (fcFlipped && state.autoSpeak && (state.quizDirection === 'vi-zh' || state.quizDirection === 'zh-pinyin')) {
    const item = state.quiz.questions[state.quiz.currentIndex];
    if (item?.hanzi) speakChinese(item.hanzi);
  }
}

function gradeFlashcard(rating) {
  const item = state.quiz.questions[state.quiz.currentIndex];
  if (!item) return;
  const normRating = typeof rating === 'boolean' ? (rating ? 'good' : 'again') : rating;
  if (normRating === 'again') {
    const alreadyMissed = state.quiz.missed.some(m => m.id === item.id || m.hanzi === item.hanzi);
    if (!alreadyMissed) state.quiz.missed.push(item);
    state.quiz.questions.push(item);
  } else {
    state.quiz.score++;
  }
  recordVocabAnswerResult(item, normRating);
  state.quiz.currentIndex++;
  renderFlashcard();
}
let hwQueue = [], hwIndex = 0, hwMissed = [], hwRevealed = false, hwDrawing = false, hwCtx = null, hwMode = 'all', hwStrokes = [], hwCurrentStroke = [], hwCustomSourceList = [], hwStartedAt = 0;

