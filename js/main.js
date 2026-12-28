// ==================== MODULE: APP INITIALIZATION & EVENTS ====================
    function switchTab(tabName) {
      if (typeof stopActivePronunciationRecording === 'function') stopActivePronunciationRecording(true);
      if (typeof stopDeepRoleplayRecording === 'function') stopDeepRoleplayRecording(true);
      state.activeTab = tabName;
      document.querySelectorAll('.tab-panel').forEach(el => el.classList.add('hidden'));
      const target = document.getElementById(`tab-${tabName}`);
      if (target) target.classList.remove('hidden');

      document.querySelectorAll('.nav-tab').forEach(btn => {
        const isActive = btn.dataset.tab === tabName;
        if (isActive) {
          btn.className = 'nav-tab flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition bg-blue-600 text-white shadow-sm';
        } else {
          btn.className = 'nav-tab flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800';
        }
      });

      if (tabName !== 'quiz') {
        if (typeof stopQuizCountdown === 'function') stopQuizCountdown();
        if (typeof clearAutoNextTimer === 'function') clearAutoNextTimer();
      }
      if (tabName === 'vocab') {
        renderVocabList();
      } else if (tabName === 'quiz') {
        updateQuizDeckInfoUI();
        if (state.vocab.length === 0) {
          state.quiz.active = false;
          document.getElementById('quiz-empty').classList.remove('hidden');
          document.getElementById('quiz-stage').classList.add('hidden');
          document.getElementById('quiz-summary').classList.add('hidden');
          document.getElementById('flashcard-area')?.classList.add('hidden');
          document.getElementById('hw-mode-area')?.classList.add('hidden');
          document.getElementById('dictation-area')?.classList.add('hidden');
        } else {
          document.getElementById('quiz-empty').classList.add('hidden');
          if (state.quiz.active && !state.quiz.answered) {
            const curQ = state.quiz.questions[state.quiz.currentIndex];
            if (curQ && typeof startQuizCountdown === 'function') startQuizCountdown(curQ);
          }
        }
      } else if (tabName === 'practice') {
        renderPracticeSelector();
      }
    }

    function registerServiceWorkerWithPrompt() {
      if (!('serviceWorker' in navigator) || !(window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
        return;
      }
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    document.addEventListener('DOMContentLoaded', async () => {
      initTheme();
      await loadData();
      state.autoMarkLearned = localStorage.getItem(STORAGE_KEY_AUTO_LEARNED) === 'true';
      const chkAutoLearned = document.getElementById('chk-auto-learned');
      if (chkAutoLearned) chkAutoLearned.checked = state.autoMarkLearned;

      state.autoSpeak = localStorage.getItem(STORAGE_KEY_AUTO_SPEAK) === 'true';
      const chkAutoSpeak = document.getElementById('chk-auto-speak');
      if (chkAutoSpeak) chkAutoSpeak.checked = state.autoSpeak;

      state.autoNext = localStorage.getItem(STORAGE_KEY_AUTO_NEXT) === 'true';
      const chkAutoNext = document.getElementById('chk-auto-next');
      if (chkAutoNext) chkAutoNext.checked = state.autoNext;

      const savedRate = parseFloat(localStorage.getItem(STORAGE_KEY_SPEECH_RATE) || '1.0');
      state.speechRate = (savedRate === 0.7 || savedRate === 0.75) ? 0.7 : 1.0;
      pickBestChineseVoice();
      updateSpeechRateButtonsUI();
      updateBackupReminderUI();
      updateDailyStatsUI();
      updateHwSubModeUI();

      updateBadges();
      renderTopicSelects();
      updateVocabListFilterUI();
      renderVocabList();
      renderGrammarList();
      resetGrammarForm();
      updatePinyinModeUI();
      updateVocabFilterUI();
      updateQuizFormatUI();
      updateQuizDirectionUI();
      updateQuizTimerUI();
      updateGrammarFilterUI();
      updatePracticeModeUI();
      updateQuizDeckInfoUI();
      updateCloudSyncStatusUI();

      // Tự động kéo & gộp dữ liệu mới nhất từ Cloud Run ở chế độ nền (không chặn giao diện)
      if (typeof autoPullFromCloudOnStartup === 'function') {
        autoPullFromCloudOnStartup();
      }
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && typeof autoPullFromCloudOnVisible === 'function') {
          autoPullFromCloudOnVisible();
        }
      });

      registerServiceWorkerWithPrompt();

      // Header & Nav
      document.getElementById('btn-theme').addEventListener('click', toggleTheme);
      document.getElementById('btn-report-issue')?.addEventListener('click', openReportIssueModal);
      document.getElementById('btn-report-issue-close')?.addEventListener('click', closeReportIssueModal);
      document.getElementById('btn-report-issue-cancel')?.addEventListener('click', closeReportIssueModal);
      document.getElementById('report-issue-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'report-issue-modal') closeReportIssueModal();
      });
      document.getElementById('form-report-issue')?.addEventListener('submit', submitReportIssue);
      document.getElementById('report-issue-message')?.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          submitReportIssue();
        }
      });
      const dataMenuBtn = document.getElementById('btn-data-menu');
      const dataMenuDropdown = document.getElementById('data-menu-dropdown');
      const dataMenuWrapper = document.getElementById('data-menu-wrapper');
      dataMenuBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        dataMenuDropdown?.classList.toggle('hidden');
      });
      dataMenuDropdown?.addEventListener('click', () => {
        dataMenuDropdown.classList.add('hidden');
      });
      document.addEventListener('click', (e) => {
        if (dataMenuWrapper && dataMenuDropdown && !dataMenuWrapper.contains(e.target)) {
          dataMenuDropdown.classList.add('hidden');
        }
      });
      document.getElementById('btn-cloud-sync')?.addEventListener('click', openCloudSyncModal);
      document.getElementById('btn-cloud-close')?.addEventListener('click', closeCloudSyncModal);
      document.getElementById('btn-cloud-cancel')?.addEventListener('click', closeCloudSyncModal);
      document.getElementById('cloud-sync-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'cloud-sync-modal') closeCloudSyncModal();
      });
      document.getElementById('btn-cloud-pin-toggle-vis')?.addEventListener('click', () => {
        const input = document.getElementById('cloud-backend-pin-input');
        if (input) input.type = input.type === 'password' ? 'text' : 'password';
      });
      document.getElementById('chk-cloud-auto-sync')?.addEventListener('change', (e) => {
        setAutoCloudSyncEnabled(Boolean(e.target.checked));
      });
      document.getElementById('chk-cloud-auto-pull')?.addEventListener('change', (e) => {
        setAutoCloudPullEnabled(Boolean(e.target.checked));
      });
      document.getElementById('btn-cloud-save-config')?.addEventListener('click', () => {
        const saved = saveCloudConfigFromInputs(false);
        if (!saved?.invalidUrl && !saved?.incomplete) {
          closeCloudSyncModal();
        }
      });
      document.getElementById('btn-cloud-clear-config')?.addEventListener('click', () => {
        const urlInput = document.getElementById('cloud-backend-url-input');
        const pinInput = document.getElementById('cloud-backend-pin-input');
        if (urlInput) urlInput.value = '';
        if (pinInput) pinInput.value = '';
        cancelPendingAutoCloudSync();
        saveBackendConfig('', '');
        showToast('Đã xóa cấu hình Backend Cloud Run.', 'info');
      });
      document.getElementById('btn-cloud-push')?.addEventListener('click', () => pushDataToCloud(false));
      document.getElementById('btn-cloud-pull')?.addEventListener('click', pullDataFromCloud);
      document.getElementById('btn-export').addEventListener('click', handleExportJSON);
      document.getElementById('btn-export-txt')?.addEventListener('click', handleExportTXT);
      document.getElementById('btn-edit-daily-goal')?.addEventListener('click', () => {
        const stats = getDailyStats();
        const editor = document.getElementById('daily-goal-editor');
        const inp = document.getElementById('input-daily-goal');
        const btnEdit = document.getElementById('btn-edit-daily-goal');
        if (!editor || !inp) return;
        inp.value = String(stats.goal);
        editor.classList.remove('hidden');
        btnEdit?.classList.add('hidden');
        inp.focus();
        inp.select();
      });
      const closeDailyGoalEditor = () => {
        document.getElementById('daily-goal-editor')?.classList.add('hidden');
        document.getElementById('btn-edit-daily-goal')?.classList.remove('hidden');
      };
      const saveDailyGoalFromEditor = () => {
        const inp = document.getElementById('input-daily-goal');
        if (!inp) return;
        const val = parseInt(inp.value.trim(), 10);
        if (!Number.isFinite(val) || val < 1) {
          showToast('Vui lòng nhập số nguyên dương >= 1.', 'error');
          return;
        }
        const stats = getDailyStats();
        stats.goal = val;
        saveDailyStats(stats);
        closeDailyGoalEditor();
        showToast(`Đã cập nhật mục tiêu ngày: ${val} từ!`, 'success');
      };
      document.getElementById('btn-save-daily-goal')?.addEventListener('click', saveDailyGoalFromEditor);
      document.getElementById('btn-cancel-daily-goal')?.addEventListener('click', closeDailyGoalEditor);
      document.getElementById('input-daily-goal')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          saveDailyGoalFromEditor();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeDailyGoalEditor();
        }
      });
      document.getElementById('input-import').addEventListener('change', handleImportJSON);
      document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      });

      // Tab 1: Vocab & Topic Management
      document.getElementById('form-vocab').addEventListener('submit', handleVocabSubmit);
      document.getElementById('btn-vocab-ai-fill')?.addEventListener('click', handleVocabAIFill);
      document.getElementById('btn-vocab-cancel-edit').addEventListener('click', resetVocabForm);
      const debouncedRenderVocab = debounce(() => {
        vocabVisibleLimit = VOCAB_PAGE_SIZE;
        renderVocabList();
      }, 200);
      document.getElementById('vocab-search').addEventListener('input', debouncedRenderVocab);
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
      document.getElementById('btn-ai-extract-vocab')?.addEventListener('click', openAIExtractModal);
      document.getElementById('btn-ai-extract-close')?.addEventListener('click', closeAIExtractModal);
      document.getElementById('btn-ai-extract-cancel')?.addEventListener('click', closeAIExtractModal);
      document.getElementById('ai-extract-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'ai-extract-modal') closeAIExtractModal();
      });
      document.getElementById('btn-ai-extract-run')?.addEventListener('click', runAIExtractVocab);
      document.getElementById('btn-ai-extract-toggle-all')?.addEventListener('click', toggleAIExtractSelectAll);
      document.getElementById('btn-ai-extract-save')?.addEventListener('click', saveAIExtractVocab);

      document.getElementById('btn-detail-close')?.addEventListener('click', closeVocabDetailModal);
      document.getElementById('vocab-detail-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'vocab-detail-modal') closeVocabDetailModal();
      });
      document.getElementById('btn-detail-replay')?.addEventListener('click', replayDetailStrokeOrder);
      document.getElementById('btn-detail-ai-examples')?.addEventListener('click', generateDetailAIExamples);
      document.getElementById('btn-detail-ai-etymology')?.addEventListener('click', generateDetailAIEtymology);
      document.getElementById('btn-detail-mic')?.addEventListener('click', (e) => {
        const item = state.vocab.find(v => v.id === detailCurrentVocabId);
        if (!item) return;
        toggleAIPronunciationPractice({
          targetText: item.hanzi || '',
          pinyin: item.pinyin || '',
          meaning: item.meaning || '',
          resultEl: document.getElementById('detail-speech-result'),
          buttonEl: e.currentTarget,
          compact: true
        });
      });
      document.getElementById('vocab-filter-pos').addEventListener('change', () => {
        vocabVisibleLimit = VOCAB_PAGE_SIZE;
        renderVocabList();
      });
      document.getElementById('vocab-filter-topic').addEventListener('input', () => {
        vocabVisibleLimit = VOCAB_PAGE_SIZE;
        renderVocabList();
      });
      document.getElementById('vocab-filter-topic').addEventListener('change', () => {
        vocabVisibleLimit = VOCAB_PAGE_SIZE;
        renderVocabList();
      });
      document.getElementById('vocab-filter-hsk').addEventListener('change', () => {
        vocabVisibleLimit = VOCAB_PAGE_SIZE;
        renderLessonSelects();
        renderVocabList();
      });
      document.getElementById('vocab-filter-lesson').addEventListener('change', () => {
        vocabVisibleLimit = VOCAB_PAGE_SIZE;
        renderVocabList();
      });
      document.getElementById('btn-vocab-load-more')?.addEventListener('click', () => {
        vocabVisibleLimit += VOCAB_PAGE_SIZE;
        renderVocabList();
      });
      document.getElementById('btn-vocab-reset-filters')?.addEventListener('click', () => {
        vocabVisibleLimit = VOCAB_PAGE_SIZE;
        const searchEl = document.getElementById('vocab-search');
        const posEl = document.getElementById('vocab-filter-pos');
        const topicEl = document.getElementById('vocab-filter-topic');
        const hskEl = document.getElementById('vocab-filter-hsk');
        const lessonEl = document.getElementById('vocab-filter-lesson');
        if (searchEl) searchEl.value = '';
        if (posEl) posEl.value = 'all';
        if (topicEl) topicEl.value = '';
        if (hskEl) hskEl.value = 'all';
        renderLessonSelects();
        if (lessonEl) lessonEl.value = 'all';
        state.vocabListFilter = 'all';
        updateVocabListFilterUI();
        renderVocabList();
      });
      document.querySelectorAll('.vocab-list-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          vocabVisibleLimit = VOCAB_PAGE_SIZE;
          state.vocabListFilter = btn.dataset.vocabListFilter;
          updateVocabListFilterUI();
          renderVocabList();
        });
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
      document.getElementById('btn-toggle-pinyin-list').addEventListener('click', () => {
        state.showPinyinInList = !state.showPinyinInList;
        document.getElementById('label-toggle-pinyin-list').textContent = state.showPinyinInList ? 'Đang hiện Pinyin' : 'Đang ẩn Pinyin';
        renderVocabList();
      });

      document.getElementById('btn-manage-topics').addEventListener('click', openTopicModal);
      document.getElementById('btn-bulk-import')?.addEventListener('click', openBulkImportModal);
      document.getElementById('btn-bulk-modal-close')?.addEventListener('click', closeBulkImportModal);
      document.getElementById('btn-bulk-modal-cancel')?.addEventListener('click', closeBulkImportModal);
      document.getElementById('bulk-import-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'bulk-import-modal') closeBulkImportModal();
      });
      document.getElementById('btn-bulk-preview')?.addEventListener('click', previewBulkImport);
      document.getElementById('btn-bulk-save')?.addEventListener('click', saveBulkImport);
      document.getElementById('btn-topic-modal-close').addEventListener('click', closeTopicModal);
      document.getElementById('btn-topic-modal-done').addEventListener('click', closeTopicModal);
      document.getElementById('topic-modal').addEventListener('click', (e) => {
        if (e.target.id === 'topic-modal') closeTopicModal();
      });
      document.getElementById('topic-list')?.addEventListener('click', (e) => {
        const delBtn = e.target.closest('[data-delete-topic]');
        if (!delBtn) return;
        const topicName = delBtn.getAttribute('data-delete-topic');
        if (topicName) deleteTopic(topicName);
      });
      document.getElementById('btn-add-topic').addEventListener('click', addTopic);
      document.getElementById('new-topic-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addTopic();
        }
      });

      document.getElementById('btn-bulk-assign-topic').addEventListener('click', () => {
        const topic = document.getElementById('bulk-assign-topic-select').value.trim();
        if (state.selectedVocabIds.size === 0) return;
        ensureTopicExists(topic);
        let updated = 0;
        const nowTs = Date.now();
        state.vocab.forEach(v => {
          if (state.selectedVocabIds.has(v.id)) {
            v.topic = topic;
            v.updatedAt = nowTs;
            updated++;
          }
        });
        state.selectedVocabIds.clear();
        document.getElementById('bulk-assign-topic-select').value = '';
        saveVocab();
        renderVocabList();
        updateQuizDeckInfoUI();
        showToast(topic ? `Đã gán ${updated} từ vào chủ đề "${topic}"!` : `Đã bỏ chủ đề cho ${updated} từ.`, 'success');
      });
      document.getElementById('btn-bulk-assign-hsk')?.addEventListener('click', () => {
        const hsk = normalizeHskValue(document.getElementById('bulk-assign-hsk-select')?.value || '');
        if (state.selectedVocabIds.size === 0) return;
        let updated = 0;
        const nowTs = Date.now();
        state.vocab.forEach(v => {
          if (state.selectedVocabIds.has(v.id)) {
            v.hsk = hsk;
            v.updatedAt = nowTs;
            updated++;
          }
        });
        state.selectedVocabIds.clear();
        const sel = document.getElementById('bulk-assign-hsk-select');
        if (sel) sel.value = '';
        saveVocab();
        renderLessonSelects();
        renderVocabList();
        updateQuizDeckInfoUI();
        showToast(hsk ? `Đã gán ${updated} từ vào ${hsk}!` : `Đã bỏ cấp độ HSK cho ${updated} từ.`, 'success');
      });
      document.getElementById('btn-bulk-assign-lesson')?.addEventListener('click', () => {
        const lesson = normalizeLessonValue(document.getElementById('bulk-assign-lesson-input')?.value || '');
        if (state.selectedVocabIds.size === 0) return;
        let updated = 0;
        const nowTs = Date.now();
        state.vocab.forEach(v => {
          if (state.selectedVocabIds.has(v.id)) {
            v.lesson = lesson;
            v.updatedAt = nowTs;
            updated++;
          }
        });
        state.selectedVocabIds.clear();
        const inp = document.getElementById('bulk-assign-lesson-input');
        if (inp) inp.value = '';
        saveVocab();
        renderLessonSelects();
        renderVocabList();
        updateQuizDeckInfoUI();
        showToast(lesson ? `Đã gán ${updated} từ vào Bài ${lesson}!` : `Đã bỏ số bài cho ${updated} từ.`, 'success');
      });
      document.getElementById('btn-bulk-study-selected')?.addEventListener('click', () => {
        const selectedList = state.vocab.filter(v => state.selectedVocabIds.has(v.id));
        if (selectedList.length === 0) return;
        switchTab('quiz');
        startQuiz('custom', selectedList);
      });
      document.getElementById('btn-bulk-mark-learned')?.addEventListener('click', () => {
        if (state.selectedVocabIds.size === 0) return;
        let updated = 0;
        const nextReviewTs = Date.now() + 3 * 24 * 60 * 60 * 1000;
        state.vocab.forEach(v => {
          if (state.selectedVocabIds.has(v.id)) {
            v.learned = true;
            v.wrongCount = 0;
            v.repetitions = Math.max(2, Number(v.repetitions) || 0);
            v.nextReview = nextReviewTs;
            v.updatedAt = Date.now();
            updated++;
          }
        });
        state.selectedVocabIds.clear();
        saveVocab();
        renderVocabList();
        updateVocabProgressStats();
        updateWrongQuizButtonUI();
        updateSrsDueButtonUI();
        updateQuizDeckInfoUI();
        showToast(`Đã đánh dấu ${updated} từ là Đã học!`, 'success');
      });
      document.getElementById('btn-bulk-delete')?.addEventListener('click', () => {
        const count = state.selectedVocabIds.size;
        if (count === 0) return;
        openConfirm('Xóa từ vựng hàng loạt', `Bạn có chắc muốn xóa ${count} từ vựng đang chọn khỏi kho từ?`, () => {
          state.vocab = state.vocab.filter(v => !state.selectedVocabIds.has(v.id));
          if (typeof recordDeletedItem === 'function') {
            state.selectedVocabIds.forEach(id => recordDeletedItem('vocab', id));
          }
          state.selectedVocabIds.clear();
          saveVocab();
          updateBadges();
          renderLessonSelects();
          renderVocabList();
          updateQuizDeckInfoUI();
          showToast(`Đã xóa ${count} từ vựng.`, 'info');
        });
      });
      document.getElementById('btn-bulk-clear-select').addEventListener('click', () => {
        state.selectedVocabIds.clear();
        renderVocabList();
      });

      // Tab 2: Quiz
      const setupQuizCollapsible = (btnId, panelId, chevronId) => {
        const btn = document.getElementById(btnId);
        const panel = document.getElementById(panelId);
        const chevron = document.getElementById(chevronId);
        if (!btn || !panel) return;
        const activeClasses = ['border-blue-300', 'dark:border-blue-700', 'text-blue-700', 'dark:text-blue-300', 'bg-blue-50/60', 'dark:bg-blue-900/20'];
        btn.addEventListener('click', () => {
          const isHidden = panel.classList.toggle('hidden');
          const expanded = !isHidden;
          btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
          chevron?.classList.toggle('rotate-180', expanded);
          activeClasses.forEach(cls => btn.classList.toggle(cls, expanded));
        });
      };
      setupQuizCollapsible('btn-toggle-quiz-filters', 'quiz-filters-panel', 'icon-quiz-filters-chevron');
      setupQuizCollapsible('btn-toggle-quiz-settings', 'quiz-settings-panel', 'icon-quiz-settings-chevron');

      const shortcutsWrapper = document.getElementById('quiz-shortcuts-wrapper');
      const shortcutsBtn = document.getElementById('btn-quiz-shortcuts');
      const shortcutsPopover = document.getElementById('quiz-shortcuts-popover');
      const closeQuizShortcuts = () => {
        if (shortcutsPopover) shortcutsPopover.classList.remove('!block');
        if (shortcutsBtn) shortcutsBtn.setAttribute('aria-expanded', 'false');
      };
      shortcutsBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!shortcutsPopover) return;
        const isOpen = shortcutsPopover.classList.toggle('!block');
        shortcutsBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => {
        if (shortcutsWrapper && !shortcutsWrapper.contains(e.target)) {
          closeQuizShortcuts();
        }
      });

      document.getElementById('quiz-filter-pos').addEventListener('change', (e) => {
        state.quizPosFilter = e.target.value;
        updateQuizDeckInfoUI();
      });
      document.getElementById('quiz-filter-topic').addEventListener('change', (e) => {
        state.quizTopicFilter = e.target.value;
        updateQuizDeckInfoUI();
      });
      document.getElementById('quiz-filter-hsk').addEventListener('change', (e) => {
        state.quizHskFilter = e.target.value;
        renderLessonSelects();
        updateQuizDeckInfoUI();
      });
      document.getElementById('quiz-filter-lesson').addEventListener('change', (e) => {
        state.quizLessonFilter = e.target.value;
        updateQuizDeckInfoUI();
      });
      document.getElementById('btn-start-quiz-10').addEventListener('click', () => startQuiz('quick10'));
      document.getElementById('btn-start-quiz-all').addEventListener('click', () => startQuiz('all'));
      document.getElementById('btn-start-quiz-wrong')?.addEventListener('click', startWrongVocabQuiz);
      document.getElementById('btn-start-quiz-srs')?.addEventListener('click', startSrsDueQuiz);
      document.getElementById('btn-home-due-review')?.addEventListener('click', startHomeDueReview);
      document.getElementById('btn-dict-play')?.addEventListener('click', playDictationAudio);
      document.querySelectorAll('.dict-rate-btn').forEach(btn => {
        btn.addEventListener('click', () => setDictationRate(parseFloat(btn.dataset.dictRate || '1.0')));
      });
      document.querySelectorAll('.dict-input-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => setDictationInputMode(btn.dataset.dictInputMode));
      });
      document.querySelectorAll('.dict-source-btn').forEach(btn => {
        btn.addEventListener('click', () => setDictationSourceMode(btn.dataset.dictSource));
      });
      document.getElementById('btn-dict-check')?.addEventListener('click', submitDictationAnswer);
      document.getElementById('btn-dict-next')?.addEventListener('click', nextDictationQuestion);
      document.getElementById('btn-dict-clear-tiles')?.addEventListener('click', clearDictationTiles);
      document.getElementById('btn-dict-retry-missed')?.addEventListener('click', () => {
        if (dictState.missed.length > 0) startDictationMode(dictState.missed, 'missed');
      });
      document.getElementById('dict-input')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (dictState.answered) nextDictationQuestion();
          else submitDictationAnswer();
        }
      });
      document.getElementById('btn-quiz-next').addEventListener('click', nextQuizQuestion);
      document.getElementById('btn-selfcheck-submit').addEventListener('click', handleSelfCheckSubmit);
      document.getElementById('btn-selfcheck-skip')?.addEventListener('click', handleSelfCheckSkip);
      document.getElementById('btn-quiz-retry-missed').addEventListener('click', () => startQuiz('missed', state.quiz.missed));
      document.getElementById('btn-quiz-retry-same').addEventListener('click', () => {
        if (state.quiz.mode === 'wrong') {
          startWrongVocabQuiz();
        } else if (state.quiz.mode === 'srs') {
          startSrsDueQuiz();
        } else if (state.quiz.mode === 'custom' && Array.isArray(state.quiz.customSourceList) && state.quiz.customSourceList.length > 0) {
          startQuiz('custom', state.quiz.customSourceList);
        } else {
          startQuiz(state.quiz.mode === 'missed' ? 'quick10' : state.quiz.mode);
        }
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
      document.getElementById('btn-quiz-toggle-learned').addEventListener('click', () => {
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
      document.getElementById('btn-quiz-pronounce')?.addEventListener('click', (e) => {
        if (!state.quiz.active) return;
        const q = state.quiz.questions[state.quiz.currentIndex];
        if (!q) return;
        const cloze = state.quizFormat === 'cloze' ? state.quiz.currentCloze : null;
        const targetText = (cloze && cloze.hasSentence && cloze.fullZh) ? cloze.fullZh : (q.hanzi || '');
        const pinyin = (cloze && cloze.hasSentence) ? (cloze.pinyin || '') : (q.pinyin || '');
        const meaning = (cloze && cloze.hasSentence && cloze.vi) ? cloze.vi : (q.meaning || '');
        toggleAIPronunciationPractice({
          targetText,
          pinyin,
          meaning,
          resultEl: document.getElementById('quiz-pronounce-result'),
          buttonEl: e.currentTarget
        });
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
      document.querySelectorAll('.quiz-timer-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.timeLimitSeconds = Number(btn.dataset.quizTimer) || 0;
          updateQuizTimerUI();
        });
      });
      document.getElementById('btn-ai-weak-reading')?.addEventListener('click', generateAIWeakWordsReading);
      document.getElementById('btn-bulk-print-mizige')?.addEventListener('click', printSelectedVocabMiZiGe);
      document.getElementById('btn-toggle-vocab-stats-detail')?.addEventListener('click', () => {
        const panel = document.getElementById('vocab-stats-detail-panel');
        const chevron = document.getElementById('icon-vocab-stats-chevron');
        if (!panel) return;
        const hidden = panel.classList.toggle('hidden');
        chevron?.classList.toggle('rotate-180', !hidden);
      });
      document.getElementById('vocab-progress-card')?.addEventListener('click', (e) => {
        const hskBtn = e.target.closest('[data-stats-filter-hsk]');
        if (hskBtn) {
          const lvl = hskBtn.getAttribute('data-stats-filter-hsk');
          const sel = document.getElementById('vocab-filter-hsk');
          if (sel && lvl) {
            sel.value = lvl;
            vocabVisibleLimit = VOCAB_PAGE_SIZE;
            renderLessonSelects();
            renderVocabList();
            document.getElementById('vocab-list')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          return;
        }
        const topicBtn = e.target.closest('[data-stats-filter-topic]');
        if (topicBtn) {
          const topic = topicBtn.getAttribute('data-stats-filter-topic');
          const inp = document.getElementById('vocab-filter-topic');
          if (inp && topic) {
            inp.value = topic;
            vocabVisibleLimit = VOCAB_PAGE_SIZE;
            renderVocabList();
            document.getElementById('vocab-list')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      });
      document.getElementById('btn-vocab-add-example')?.addEventListener('click', addVocabExampleRow);
      document.getElementById('btn-vocab-ai-batch-examples')?.addEventListener('click', () => generateBatchExamplesWithAI('btn-vocab-ai-batch-examples'));
      document.getElementById('btn-toolbar-ai-batch-examples')?.addEventListener('click', () => generateBatchExamplesWithAI('btn-toolbar-ai-batch-examples'));
      document.getElementById('btn-vocab-mini-story')?.addEventListener('click', () => generateVocabMiniStoryWithAI('btn-vocab-mini-story'));
      document.getElementById('btn-vocab-story-regen')?.addEventListener('click', () => generateVocabMiniStoryWithAI('btn-vocab-story-regen'));
      document.getElementById('btn-vocab-story-close')?.addEventListener('click', () => {
        document.getElementById('vocab-mini-story-card')?.classList.add('hidden');
      });
      document.getElementById('btn-vocab-story-play-all')?.addEventListener('click', playVocabMiniStoryAll);
      document.getElementById('btn-vocab-story-toggle-pinyin')?.addEventListener('click', () => {
        vocabMiniStoryShowPinyin = !vocabMiniStoryShowPinyin;
        renderVocabMiniStoryCard();
      });
      document.getElementById('btn-vocab-story-toggle-vi')?.addEventListener('click', () => {
        vocabMiniStoryShowVi = !vocabMiniStoryShowVi;
        renderVocabMiniStoryCard();
      });
      document.getElementById('btn-ai-reading-close')?.addEventListener('click', () => {
        document.getElementById('ai-reading-card')?.classList.add('hidden');
      });
      document.getElementById('btn-ai-reading-play-all')?.addEventListener('click', playAIReadingAll);
      document.getElementById('btn-ai-reading-toggle-pinyin')?.addEventListener('click', () => {
        aiReadingShowPinyin = !aiReadingShowPinyin;
        renderAIReadingCard();
      });
      document.getElementById('btn-ai-reading-toggle-vi')?.addEventListener('click', () => {
        aiReadingShowVi = !aiReadingShowVi;
        renderAIReadingCard();
      });
      document.getElementById('chk-auto-learned')?.addEventListener('change', (e) => {
        state.autoMarkLearned = Boolean(e.target.checked);
        localStorage.setItem(STORAGE_KEY_AUTO_LEARNED, state.autoMarkLearned ? 'true' : 'false');
      });
      document.getElementById('chk-auto-speak')?.addEventListener('change', (e) => {
        state.autoSpeak = Boolean(e.target.checked);
        localStorage.setItem(STORAGE_KEY_AUTO_SPEAK, state.autoSpeak ? 'true' : 'false');
      });
      document.getElementById('chk-auto-next')?.addEventListener('change', (e) => {
        state.autoNext = Boolean(e.target.checked);
        localStorage.setItem(STORAGE_KEY_AUTO_NEXT, state.autoNext ? 'true' : 'false');
      });

      // Keyboard shortcuts for Modals, Quiz & Handwriting Mode
      document.addEventListener('keydown', (e) => {
        const modalIds = [
          'confirm-modal',
          'vocab-detail-modal',
          'ai-extract-modal',
          'bulk-import-modal',
          'topic-modal',
          'cloud-sync-modal',
          'report-issue-modal'
        ];
        if (e.key === 'Escape') {
          document.getElementById('data-menu-dropdown')?.classList.add('hidden');
          closeQuizShortcuts();
          const modals = [
            { id: 'confirm-modal', close: () => document.getElementById('confirm-cancel')?.click() },
            { id: 'vocab-detail-modal', close: closeVocabDetailModal },
            { id: 'ai-extract-modal', close: closeAIExtractModal },
            { id: 'bulk-import-modal', close: closeBulkImportModal },
            { id: 'topic-modal', close: closeTopicModal },
            { id: 'cloud-sync-modal', close: closeCloudSyncModal },
            { id: 'report-issue-modal', close: closeReportIssueModal }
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

        const hasOpenModal = modalIds.some(id => {
          const el = document.getElementById(id);
          return el && !el.classList.contains('hidden');
        });
        if (hasOpenModal) return;

        if (state.activeTab !== 'quiz') return;
        const activeEl = document.activeElement;
        const isInputFocused = Boolean(
          activeEl && (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl.tagName) || activeEl.isContentEditable)
        );

        if (typeof deepState !== 'undefined' && deepState.active && !isInputFocused) {
          if (deepState.stage === 1) {
            if (!deepState.stage1Answered && ['1', '2', '3', '4'].includes(e.key)) {
              const opt = deepState.stage1Current?.options?.[Number(e.key) - 1];
              if (opt) {
                e.preventDefault();
                submitDeepStage1Answer(opt.id);
              }
              return;
            }
            if (deepState.stage1Answered && e.key === 'Enter') {
              e.preventDefault();
              nextDeepStage1Item();
              return;
            }
            if (e.key.toLowerCase() === 'r') {
              const cur = deepState.stage1Current;
              if (cur) {
                e.preventDefault();
                speakChinese(cur.kind === 'cloze' && cur.cloze?.fullZh ? cur.cloze.fullZh : cur.vocab?.hanzi);
              }
              return;
            }
          } else if (deepState.stage === 2) {
            if (deepState.stage2Answered && e.key === 'Enter') {
              e.preventDefault();
              nextDeepStage2Item();
              return;
            }
            if (e.key.toLowerCase() === 'r') {
              const item = deepState.stage2Queue?.[deepState.stage2Index];
              if (item?.hanzi) {
                e.preventDefault();
                speakChinese(item.hanzi);
              }
              return;
            }
          }
          return;
        }

        const hwArea = document.getElementById('hw-mode-area');
        const hwActiveView = document.getElementById('hw-active-view');
        const isHwActive = hwArea && !hwArea.classList.contains('hidden') && hwActiveView && !hwActiveView.classList.contains('hidden');

        if (isHwActive && !isInputFocused) {
          if (e.code === 'Space' || e.key === ' ') {
            e.preventDefault();
            if (state.hwSubMode === 'quiz') {
              if (!hwRevealed) {
                const writer = hwActiveQuizWriters[hwActiveQuizCharIdx];
                if (writer && typeof writer.showHint === 'function') writer.showHint();
              }
            } else if (!hwRevealed) {
              revealHwAnswer();
            }
            return;
          }
          if ((hwRevealed || state.hwSubMode === 'quiz') && e.key === '1') {
            e.preventDefault();
            gradeHwWord('again');
            return;
          }
          if (hwRevealed && e.key === '2') {
            e.preventDefault();
            gradeHwWord('hard');
            return;
          }
          if (hwRevealed && e.key === '3') {
            e.preventDefault();
            gradeHwWord('good');
            return;
          }
          if (hwRevealed && e.key === '4') {
            e.preventDefault();
            gradeHwWord('easy');
            return;
          }
          if (hwRevealed && e.key.toLowerCase() === 'r') {
            const item = hwQueue[hwIndex];
            if (item?.hanzi) {
              e.preventDefault();
              speakChinese(item.hanzi);
            }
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
          if ((fcFlipped || fcEverFlipped) && e.key === '1') {
            e.preventDefault();
            gradeFlashcard('again');
            return;
          }
          if ((fcFlipped || fcEverFlipped) && e.key === '2') {
            e.preventDefault();
            gradeFlashcard('hard');
            return;
          }
          if ((fcFlipped || fcEverFlipped) && e.key === '3') {
            e.preventDefault();
            gradeFlashcard('good');
            return;
          }
          if ((fcFlipped || fcEverFlipped) && e.key === '4') {
            e.preventDefault();
            gradeFlashcard('easy');
            return;
          }
          if (e.key.toLowerCase() === 'r') {
            const item = state.quiz.questions[state.quiz.currentIndex];
            if (item?.hanzi && (fcFlipped || state.quizDirection === 'zh-vi' || state.quizDirection === 'audio-zh')) {
              e.preventDefault();
              speakChinese(item.hanzi);
            }
            return;
          }
          return;
        }

        if (!state.quiz.active) return;
        if (isInputFocused) {
          if (e.key === 'Enter' && document.activeElement.id === 'quiz-selfcheck-input') {
            e.preventDefault();
            if (!state.quiz.answered) {
              handleSelfCheckSubmit();
            } else {
              nextQuizQuestion();
            }
          }
          return;
        }
        if (e.key.toLowerCase() === 'r') {
          const q = state.quiz.questions[state.quiz.currentIndex];
          if (q?.hanzi && (state.quizDirection === 'zh-vi' || state.quizDirection === 'zh-pinyin' || state.quizDirection === 'audio-zh' || state.quiz.answered)) {
            e.preventDefault();
            speakChinese(q.hanzi);
          }
          return;
        }
        if (!state.quiz.answered && (state.quizFormat === 'choice' || state.quizFormat === 'cloze') && state.vocab.length >= 4 && ['1', '2', '3', '4'].includes(e.key)) {
          const idx = parseInt(e.key, 10) - 1;
          if (idx < state.quiz.options.length) selectQuizOption(idx);
        } else if (state.quiz.answered && e.key === 'Enter') {
          e.preventDefault();
          nextQuizQuestion();
        }
      });

      // Tab 3: Grammar
      document.getElementById('form-grammar').addEventListener('submit', handleGrammarSubmit);
      document.getElementById('btn-grammar-ai-fill')?.addEventListener('click', handleGrammarAIFill);
      document.getElementById('btn-grammar-cancel-edit').addEventListener('click', resetGrammarForm);
      document.getElementById('btn-add-grammar-sentence')?.addEventListener('click', () => {
        syncGrammarFormSentencesFromDOM();
        formGrammarSentences.push({ vi: '', zh: '' });
        renderGrammarFormSentences();
      });
      const grammarEditor = document.getElementById('grammar-sentences-editor');
      grammarEditor?.addEventListener('input', (e) => {
        const idx = Number(e.target.dataset.idx);
        const field = e.target.dataset.field;
        if (!Number.isNaN(idx) && (field === 'vi' || field === 'zh') && formGrammarSentences[idx]) {
          formGrammarSentences[idx][field] = e.target.value;
        }
      });
      grammarEditor?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-remove-sentence]');
        if (!btn) return;
        syncGrammarFormSentencesFromDOM();
        const idx = Number(btn.dataset.removeSentence);
        if (!Number.isNaN(idx)) {
          formGrammarSentences.splice(idx, 1);
          renderGrammarFormSentences();
        }
      });
      renderGrammarFormSentences();
      const debouncedRenderGrammar = debounce(renderGrammarList, 200);
      document.getElementById('grammar-search')?.addEventListener('input', debouncedRenderGrammar);
      document.querySelectorAll('.grammar-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.grammarFilter = btn.dataset.grammarFilter;
          updateGrammarFilterUI();
          renderGrammarList();
        });
      });
      document.getElementById('btn-grammar-toggle-all-formulas')?.addEventListener('click', () => {
        const filtered = getFilteredGrammarList();
        if (filtered.length === 0) return;
        const allRevealed = filtered.every(g => state.revealedGrammarIds.has(g.id));
        if (allRevealed) {
          filtered.forEach(g => state.revealedGrammarIds.delete(g.id));
        } else {
          filtered.forEach(g => state.revealedGrammarIds.add(g.id));
        }
        renderGrammarList();
      });

      // Tab 4: Practice
      document.getElementById('practice-select').addEventListener('change', (e) => {
        loadPracticeSession(e.target.value);
      });
      const toggleCurrentPracticeGrammarLearned = () => {
        const g = state.grammar.find(item => item.id === state.practice.currentGrammarId);
        if (!g) return;
        toggleGrammarLearnedById(g.id);
        showToast(g.learned ? `Đã đánh dấu "${g.name}" là Đã học!` : `Đã chuyển "${g.name}" về Chưa học.`, 'success');
      };
      document.getElementById('btn-practice-toggle-learned').addEventListener('click', toggleCurrentPracticeGrammarLearned);
      document.getElementById('btn-practice-quick-learned')?.addEventListener('click', toggleCurrentPracticeGrammarLearned);
      document.getElementById('btn-practice-random').addEventListener('click', () => {
        if (state.grammar.length === 0) return;
        const unlearned = state.grammar.filter(g => !g.learned);
        const basePool = unlearned.length > 0 ? unlearned : state.grammar;
        const pool = basePool.length > 1
          ? basePool.filter(g => g.id !== state.practice.currentGrammarId)
          : basePool;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        document.getElementById('practice-select').value = pick.id;
        loadPracticeSession(pick.id);
        showToast(`Đã chọn ngẫu nhiên: ${pick.name}`, 'info');
      });
      document.querySelectorAll('.practice-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.practice.practiceMode = btn.dataset.practiceMode === 'scramble' ? 'scramble' : 'typing';
          updatePracticeModeUI();
          renderPracticeSentences();
        });
      });
      document.getElementById('btn-practice-mixed')?.addEventListener('click', startMixedGrammarPractice);
      document.getElementById('btn-practice-srs-due')?.addEventListener('click', startGrammarSrsDue);
      document.querySelectorAll('[data-grammar-srs]').forEach(btn => {
        btn.addEventListener('click', () => {
          rateCurrentGrammarSrs(btn.dataset.grammarSrs);
        });
      });
      if (typeof updateGrammarDueBadge === 'function') updateGrammarDueBadge();
      document.getElementById('btn-practice-ai-refresh').addEventListener('click', handlePracticeAIRefresh);
      document.getElementById('btn-practice-save-ai')?.addEventListener('click', handleSavePracticeAISentences);
      document.getElementById('practice-formula-input')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          checkPracticeFormulaLocally(true);
        }
      });
      document.getElementById('btn-practice-reset').addEventListener('click', () => {
        if (state.practice.isMixed) {
          startMixedGrammarPractice();
        } else {
          loadPracticeSession(state.practice.currentGrammarId, state.practice.activeSentences);
        }
      });

      document.getElementById('btn-hw-toggle-learned')?.addEventListener('click', toggleCurrentHwLearned);
      document.getElementById('btn-hw-speak')?.addEventListener('click', speakCurrentHw);
      document.getElementById('btn-hw-undo-stroke')?.addEventListener('click', () => undoHwStroke());
      document.getElementById('btn-hw-clear-canvas')?.addEventListener('click', () => clearHwCanvas());
      document.getElementById('btn-hw-reveal')?.addEventListener('click', revealHwAnswer);
      document.getElementById('btn-hw-retry-missed-write')?.addEventListener('click', () => startHandwritingMode(hwMissed));
      document.getElementById('btn-hw-retry-missed-quiz')?.addEventListener('click', retryHwMissedAsQuiz);
      document.getElementById('btn-hw-restart')?.addEventListener('click', () => startHandwritingMode(null, false, hwMode));
      document.getElementById('btn-dict-new-session')?.addEventListener('click', () => startQuiz('quick10'));

      document.addEventListener('click', (e) => {
        if (e.target.closest('[data-action="exit-study"]')) {
          exitStudySession();
          return;
        }
        if (e.target.closest('[data-open-cloud-sync]')) {
          openCloudSyncModal();
          return;
        }
        const hwGradeBtn = e.target.closest('[data-hw-grade]');
        if (hwGradeBtn) {
          gradeHwWord(hwGradeBtn.getAttribute('data-hw-grade'));
          return;
        }
        const hwUndoBtn = e.target.closest('[data-hw-undo-idx]');
        if (hwUndoBtn) {
          const idx = parseInt(hwUndoBtn.getAttribute('data-hw-undo-idx'), 10);
          if (!Number.isNaN(idx)) undoHwStroke(idx);
          return;
        }
        const hwClearBtn = e.target.closest('[data-hw-clear-idx]');
        if (hwClearBtn) {
          const idx = parseInt(hwClearBtn.getAttribute('data-hw-clear-idx'), 10);
          if (!Number.isNaN(idx)) clearHwCanvas(idx);
          return;
        }
        if (e.target.closest('[data-hw-replay-strokes]')) {
          replayHwStrokeOrder();
          return;
        }
        const quizOptBtn = e.target.closest('.quiz-opt-btn[data-opt-idx]');
        if (quizOptBtn) {
          const idx = parseInt(quizOptBtn.getAttribute('data-opt-idx'), 10);
          if (!Number.isNaN(idx)) selectQuizOption(idx);
          return;
        }
        const dictPickBtn = e.target.closest('[data-dict-pick-tile]');
        if (dictPickBtn) {
          const idx = parseInt(dictPickBtn.getAttribute('data-dict-pick-tile'), 10);
          if (!Number.isNaN(idx)) pickDictationTile(idx);
          return;
        }
        const dictRemoveBtn = e.target.closest('[data-dict-remove-tile]');
        if (dictRemoveBtn) {
          const idx = parseInt(dictRemoveBtn.getAttribute('data-dict-remove-tile'), 10);
          if (!Number.isNaN(idx)) removeDictationTile(idx);
          return;
        }
        if (e.target.closest('[data-dict-play-audio]')) {
          playDictationAudio();
          return;
        }
        const removeVocabExBtn = e.target.closest('[data-remove-vocab-ex]');
        if (removeVocabExBtn) {
          const idx = parseInt(removeVocabExBtn.getAttribute('data-remove-vocab-ex'), 10);
          if (!Number.isNaN(idx)) removeVocabExampleRow(idx);
          return;
        }
        const speakBtn = e.target.closest('[data-speak-text]');
        if (speakBtn) {
          e.preventDefault();
          e.stopPropagation();
          const text = speakBtn.getAttribute('data-speak-text');
          if (text) speakChinese(text);
          return;
        }
        const practiceQuickBtn = e.target.closest('[data-practice-quick-check]');
        if (practiceQuickBtn) {
          const sIdx = parseInt(practiceQuickBtn.getAttribute('data-practice-quick-check'), 10);
          if (!Number.isNaN(sIdx)) checkPracticeSentenceQuick(sIdx);
          return;
        }
        const practiceAIBtn = e.target.closest('[data-practice-ai-check]');
        if (practiceAIBtn) {
          const sIdx = parseInt(practiceAIBtn.getAttribute('data-practice-ai-check'), 10);
          if (!Number.isNaN(sIdx)) checkPracticeSentenceAI(sIdx, practiceAIBtn);
          return;
        }
        const practiceRefBtn = e.target.closest('[data-practice-toggle-ref]');
        if (practiceRefBtn) {
          const sIdx = parseInt(practiceRefBtn.getAttribute('data-practice-toggle-ref'), 10);
          if (!Number.isNaN(sIdx)) togglePracticeSentenceRef(sIdx);
          return;
        }
        const mixedHintBtn = e.target.closest('[data-mixed-hint-idx]');
        if (mixedHintBtn) {
          const idx = mixedHintBtn.getAttribute('data-mixed-hint-idx');
          document.getElementById(`mixed-hint-text-${idx}`)?.classList.toggle('hidden');
          return;
        }
        const scramblePickBtn = e.target.closest('[data-scramble-pick]');
        if (scramblePickBtn) {
          const [sIdx, cIdx] = scramblePickBtn.getAttribute('data-scramble-pick').split(':').map(n => parseInt(n, 10));
          const st = state.practice.scrambleStates[sIdx];
          if (st && !st.selectedIndices.includes(cIdx)) {
            st.selectedIndices.push(cIdx);
            renderSingleScrambleBox(sIdx);
          }
          return;
        }
        const scrambleRemoveBtn = e.target.closest('[data-scramble-remove]');
        if (scrambleRemoveBtn) {
          const [sIdx, orderIdx] = scrambleRemoveBtn.getAttribute('data-scramble-remove').split(':').map(n => parseInt(n, 10));
          const st = state.practice.scrambleStates[sIdx];
          if (st && orderIdx >= 0 && orderIdx < st.selectedIndices.length) {
            st.selectedIndices.splice(orderIdx, 1);
            renderSingleScrambleBox(sIdx);
          }
          return;
        }
        const saveDetailExBtn = e.target.closest('[data-save-detail-ex]');
        if (saveDetailExBtn) {
          const exIdx = parseInt(saveDetailExBtn.getAttribute('data-save-detail-ex'), 10);
          const ex = detailAiExamples[exIdx];
          const target = state.vocab.find(v => v.id === detailCurrentVocabId);
          if (ex && target) {
            if (!Array.isArray(target.examples)) target.examples = [];
            const exists = target.examples.some(item => item.zh === ex.zh);
            if (!exists) {
              target.examples.push({
                zh: String(ex.zh || '').trim(),
                pinyin: String(ex.pinyin || '').trim(),
                vi: String(ex.vi || '').trim()
              });
              target.updatedAt = Date.now();
            }
            saveVocab();
            renderVocabList();
            renderDetailSavedExamples(target);
            saveDetailExBtn.disabled = true;
            saveDetailExBtn.textContent = '✓ Đã lưu ví dụ';
            showToast('Đã lưu câu ví dụ vào từ vựng!', 'success');
          }
          return;
        }
        const deleteDetailExBtn = e.target.closest('[data-delete-detail-ex]');
        if (deleteDetailExBtn) {
          const exIdx = parseInt(deleteDetailExBtn.getAttribute('data-delete-detail-ex'), 10);
          const target = state.vocab.find(v => v.id === detailCurrentVocabId);
          if (target && Array.isArray(target.examples) && exIdx >= 0 && exIdx < target.examples.length) {
            target.examples.splice(exIdx, 1);
            target.updatedAt = Date.now();
            saveVocab();
            renderDetailSavedExamples(target);
            showToast('Đã xóa câu ví dụ.', 'info');
          }
          return;
        }
        const saveDetailEtyBtn = e.target.closest('[data-save-detail-etymology]');
        if (saveDetailEtyBtn) {
          const target = state.vocab.find(v => v.id === detailCurrentVocabId);
          if (detailAiEtymology && target) {
            const parts = [];
            if (detailAiEtymology.radicals) parts.push(`Chiết tự: ${detailAiEtymology.radicals}`);
            if (detailAiEtymology.mnemonic) parts.push(`Mẹo: ${detailAiEtymology.mnemonic}`);
            const snippet = parts.join(' • ');
            if (snippet) {
              target.note = target.note ? `${target.note} | ${snippet}` : snippet;
              target.updatedAt = Date.now();
              saveVocab();
              renderVocabList();
              const noteEl = document.getElementById('detail-note');
              if (noteEl) {
                noteEl.textContent = `Ghi chú: ${target.note}`;
                noteEl.classList.remove('hidden');
              }
              saveDetailEtyBtn.disabled = true;
              saveDetailEtyBtn.textContent = '✓ Đã lưu vào ghi chú';
              showToast('Đã lưu chiết tự vào ghi chú!', 'success');
            }
          }
          return;
        }
        const practiceMicBtn = e.target.closest('[data-practice-mic-idx]');
        if (practiceMicBtn) {
          const sIdx = parseInt(practiceMicBtn.getAttribute('data-practice-mic-idx'), 10);
          const sent = state.practice.activeSentences[sIdx];
          if (sent) {
            const typedVal = (document.querySelector(`.practice-sent-input[data-sent-idx="${sIdx}"]`)?.value || '').trim();
            const targetText = String(sent.zh || '').trim() || typedVal;
            if (!targetText) {
              showToast('Câu này chưa có mẫu tiếng Trung. Hãy nhập câu tiếng Trung của bạn trước rồi bấm luyện phát âm.', 'info');
              return;
            }
            toggleAIPronunciationPractice({
              targetText,
              meaning: sent.vi || '',
              resultEl: document.getElementById(`practice-speech-fb-${sIdx}`),
              buttonEl: practiceMicBtn
            });
          }
          return;
        }
        const hintBtn = e.target.closest('[data-insert-hanzi]');
        if (hintBtn) {
          const idx = hintBtn.getAttribute('data-insert-idx');
          const hanzi = hintBtn.getAttribute('data-insert-hanzi') || '';
          const inp = document.querySelector(`.practice-sent-input[data-sent-idx="${idx}"]`);
          if (inp && hanzi) {
            const start = typeof inp.selectionStart === 'number' ? inp.selectionStart : inp.value.length;
            const end = typeof inp.selectionEnd === 'number' ? inp.selectionEnd : inp.value.length;
            inp.value = inp.value.slice(0, start) + hanzi + inp.value.slice(end);
            inp.focus();
            const pos = start + hanzi.length;
            inp.setSelectionRange(pos, pos);
          }
        }
      });

      document.getElementById('fc-card')?.addEventListener('click', (e) => {
        if (e.target.closest('button') || e.target.closest('.btn-speech-rate')) return;
        flipFlashcard();
      });
      document.getElementById('btn-fc-audio-prompt')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = state.quiz.questions[state.quiz.currentIndex];
        if (item?.hanzi) speakChinese(item.hanzi);
      });
      document.getElementById('btn-fc-speak')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = state.quiz.questions[state.quiz.currentIndex];
        if (item?.hanzi) speakChinese(item.hanzi);
      });
      document.getElementById('btn-fc-back-speak')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = state.quiz.questions[state.quiz.currentIndex];
        if (item?.hanzi) speakChinese(item.hanzi);
      });
      document.getElementById('btn-fc-pronounce')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = state.quiz.questions[state.quiz.currentIndex];
        if (!item) return;
        toggleAIPronunciationPractice({
          targetText: item.hanzi || '',
          pinyin: item.pinyin || '',
          meaning: item.meaning || '',
          resultEl: document.getElementById('fc-pronounce-result'),
          buttonEl: e.currentTarget
        });
      });
      document.getElementById('btn-fc-again')?.addEventListener('click', () => gradeFlashcard('again'));
      document.getElementById('btn-fc-hard')?.addEventListener('click', () => gradeFlashcard('hard'));
      document.getElementById('btn-fc-good')?.addEventListener('click', () => gradeFlashcard('good'));
      document.getElementById('btn-fc-easy')?.addEventListener('click', () => gradeFlashcard('easy'));
      document.getElementById('btn-quiz-override')?.addEventListener('click', handleQuizOverrideCorrect);
      document.getElementById('btn-fc-toggle-learned')?.addEventListener('click', () => {
        const item = state.quiz.questions[state.quiz.currentIndex];
        if (!item) return;
        toggleVocabLearned(item);
        const actual = state.vocab.find(v => v.id === item.id) || item;
        updateLearnedToggleButton(document.getElementById('btn-fc-toggle-learned'), Boolean(actual.learned));
      });

      document.getElementById('quiz-selfcheck-input')?.addEventListener('input', (e) => {
        if (state.quizDirection !== 'zh-pinyin') return;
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

      document.querySelectorAll('.btn-speech-rate').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleSpeechRate();
        });
      });

      document.querySelectorAll('.hw-submode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          setHwSubMode(btn.dataset.hwSubmode);
        });
      });
      document.getElementById('chk-hw-blind')?.addEventListener('change', (e) => {
        setHwBlindMode(e.target.checked);
      });
      document.getElementById('btn-hw-quiz-hint')?.addEventListener('click', () => {
        const writer = hwActiveQuizWriters[hwActiveQuizCharIdx];
        if (writer && typeof writer.showHint === 'function') {
          writer.showHint();
        }
      });

      document.getElementById('vocab-list')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-vocab-action]');
        if (!btn) return;
        const id = btn.getAttribute('data-vocab-id');
        const action = btn.getAttribute('data-vocab-action');
        if (!id) return;
        if (action === 'detail') openVocabDetailModal(id);
        else if (action === 'edit') editVocab(id);
        else if (action === 'delete') deleteVocab(id);
        else if (action === 'toggle-learned') toggleVocabLearnedById(id);
      });
      document.getElementById('vocab-list')?.addEventListener('change', (e) => {
        const chk = e.target.closest('[data-vocab-select-id]');
        if (!chk) return;
        const id = chk.getAttribute('data-vocab-select-id');
        if (id) toggleSelectVocab(id, chk);
      });
      document.getElementById('grammar-list')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-grammar-action]');
        if (!btn) return;
        const id = btn.getAttribute('data-grammar-id');
        const action = btn.getAttribute('data-grammar-action');
        if (!id) return;
        if (action === 'edit') editGrammar(id);
        else if (action === 'delete') deleteGrammar(id);
        else if (action === 'reveal') toggleRevealGrammar(id);
        else if (action === 'toggle-learned') toggleGrammarLearnedById(id);
        else if (action === 'examples') toggleGrammarExamples(id);
        else if (action === 'toggle-ai-check') toggleGrammarAICheck(id);
        else if (action === 'ai-check-sentence') checkGrammarCardSentenceWithAI(id);
        else if (action === 'practice') practiceGrammarById(id);
      });
      document.getElementById('grammar-list')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target && e.target.id && e.target.id.startsWith('grammar-ai-input-')) {
          e.preventDefault();
          const gid = e.target.id.replace('grammar-ai-input-', '');
          if (gid) checkGrammarCardSentenceWithAI(gid);
        }
      });

      // Deep Mastery 3-Stage events
      document.getElementById('deep-study-area')?.addEventListener('click', (e) => {
        const s1Opt = e.target.closest('[data-deep-s1-opt]');
        if (s1Opt) {
          submitDeepStage1Answer(s1Opt.getAttribute('data-deep-s1-opt'));
          return;
        }
        if (e.target.closest('[data-deep-s1-speak]')) {
          const cur = deepState?.stage1Current;
          if (cur) speakChinese(cur.kind === 'cloze' && cur.cloze?.fullZh ? cur.cloze.fullZh : cur.vocab?.hanzi);
          return;
        }
        const s2SubBtn = e.target.closest('[data-deep-s2-submode]');
        if (s2SubBtn) {
          setDeepStage2SubMode(s2SubBtn.getAttribute('data-deep-s2-submode'));
          return;
        }
        const overrideBtn = e.target.closest('[data-deep-override-id]');
        if (overrideBtn) {
          overrideDeepSummaryWordSrs(
            overrideBtn.getAttribute('data-deep-override-id'),
            overrideBtn.getAttribute('data-deep-override-rating')
          );
          return;
        }
      });
      document.getElementById('btn-deep-jump-roleplay')?.addEventListener('click', () => goToDeepStage(3));
      document.getElementById('deep-grammar-select')?.addEventListener('change', (e) => {
        if (typeof deepState !== 'undefined') {
          deepState.grammarId = e.target.value || '';
          renderDeepTargetChips();
        }
      });
      document.getElementById('btn-deep-s1-next')?.addEventListener('click', nextDeepStage1Item);
      document.getElementById('btn-deep-s2-speak')?.addEventListener('click', () => {
        const item = deepState?.stage2Queue?.[deepState.stage2Index];
        if (item?.hanzi) speakChinese(item.hanzi);
      });
      document.getElementById('chk-deep-s2-blind')?.addEventListener('change', (e) => setDeepStage2Blind(e.target.checked));
      document.getElementById('btn-deep-s2-submit')?.addEventListener('click', submitDeepStage2Typing);
      document.getElementById('btn-deep-s2-skip')?.addEventListener('click', skipDeepStage2Item);
      document.getElementById('btn-deep-s2-hanzi-skip')?.addEventListener('click', skipDeepStage2Item);
      document.getElementById('btn-deep-s2-hint')?.addEventListener('click', () => {
        const w = deepState?.stage2Writers?.[deepState.stage2ActiveCharIdx];
        if (w && typeof w.showHint === 'function') w.showHint();
      });
      document.getElementById('btn-deep-s2-next')?.addEventListener('click', nextDeepStage2Item);
      document.getElementById('deep-s2-input')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (deepState.stage2Answered) nextDeepStage2Item();
          else submitDeepStage2Typing();
        }
      });
      document.getElementById('btn-deep-toggle-pinyin')?.addEventListener('click', toggleDeepRoleplayPinyin);
      document.getElementById('btn-deep-toggle-vi')?.addEventListener('click', toggleDeepRoleplayVi);
      document.getElementById('btn-deep-regen-scenario')?.addEventListener('click', () => {
        const custom = (document.getElementById('deep-custom-scenario')?.value || '').trim();
        initDeepStage3Roleplay(custom);
      });
      document.getElementById('btn-deep-send')?.addEventListener('click', sendDeepRoleplayTextTurn);
      document.getElementById('deep-chat-input')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          sendDeepRoleplayTextTurn();
        }
      });
      document.getElementById('btn-deep-mic')?.addEventListener('click', toggleDeepRoleplayMic);
      document.getElementById('btn-deep-finish')?.addEventListener('click', finishDeepStudySession);
      document.getElementById('btn-deep-restart')?.addEventListener('click', () => {
        startDeepStudyMode(null, deepState.sourceMode || 'quick10');
      });

      switchTab('vocab');
      window.lucide?.createIcons({ root: document.body });
    });

