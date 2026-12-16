// ==================== MODULE: VOCABULARY & TOPICS ====================
    async function fetchStarterVocabData() {
      try {
        const res = await fetch('./data/vocab.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      } catch (err) {
        console.warn('Không thể tải data/vocab.json:', err);
        return [];
      }
    }

    function pickWordsForMiniStory(minCount = 10, maxCount = 15) {
      const picked = [];
      const seen = new Set();
      const addWord = (v) => {
        if (!v || !v.hanzi || seen.has(v.id) || picked.length >= maxCount) return;
        seen.add(v.id);
        picked.push(v);
      };

      // Ưu tiên 1: Từ hay sai
      const wrongWords = state.vocab
        .filter(v => (Number(v.wrongCount) || 0) > 0)
        .sort((a, b) => (Number(b.wrongCount) || 0) - (Number(a.wrongCount) || 0));
      wrongWords.slice(0, 8).forEach(addWord);

      // Ưu tiên 2: Từ đã học gần nhất (từ cuối mảng về đầu)
      const learnedRecent = [...state.vocab].reverse().filter(v => v.learned);
      learnedRecent.forEach(addWord);

      // Ưu tiên 3: Các từ gần nhất trong kho để đủ 10-15 từ
      if (picked.length < minCount) {
        [...state.vocab].reverse().forEach(addWord);
      }
      return picked.slice(0, maxCount);
    }

    function normalizeSearchText(str) {
      return String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .replace(/[üǖǘǚǜ]/g, 'u')
        .toLowerCase()
        .trim();
    }

    function renderTopicSelects() {
      const topicsDatalist = document.getElementById('topics-datalist');
      const quizFilterTopic = document.getElementById('quiz-filter-topic');

      // Quét toàn bộ chủ đề duy nhất từ state.topics và state.vocab
      const topicSet = new Set();
      (state.topics || []).forEach(t => {
        const clean = String(t || '').trim();
        if (clean) topicSet.add(clean);
      });
      (state.vocab || []).forEach(v => {
        const clean = String(v?.topic || '').trim();
        if (clean) topicSet.add(clean);
      });
      const allTopics = Array.from(topicSet);
      state.topics = allTopics;

      const topicOptions = allTopics.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');

      if (topicsDatalist) {
        topicsDatalist.innerHTML = topicOptions;
      }
      if (quizFilterTopic) {
        const cur = state.quizTopicFilter || 'all';
        quizFilterTopic.innerHTML = `<option value="all">Tất cả</option><option value="__none__">Chưa có chủ đề</option>${topicOptions}`;
        if (cur === '__none__' || allTopics.includes(cur)) quizFilterTopic.value = cur;
        else {
          quizFilterTopic.value = 'all';
          state.quizTopicFilter = 'all';
        }
      }
      renderLessonSelects();
      updateQuizDeckInfoUI();
    }

    function sortLessons(lessonsArr) {
      return [...lessonsArr].sort((a, b) => {
        const na = Number(a);
        const nb = Number(b);
        if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
        return String(a).localeCompare(String(b), 'vi');
      });
    }

    function renderLessonSelects() {
      const vocabFilterHsk = document.getElementById('vocab-filter-hsk')?.value || 'all';
      const vocabFilterLesson = document.getElementById('vocab-filter-lesson');
      const quizFilterLesson = document.getElementById('quiz-filter-lesson');

      if (vocabFilterLesson) {
        const cur = vocabFilterLesson.value || 'all';
        const lessonSet = new Set();
        (state.vocab || []).forEach(v => {
          if (vocabFilterHsk !== 'all' && v.hsk !== vocabFilterHsk) return;
          if (v.lesson) lessonSet.add(v.lesson);
        });
        const sorted = sortLessons(lessonSet);
        vocabFilterLesson.innerHTML = `<option value="all">Tất cả Bài</option>` +
          sorted.map(l => `<option value="${escapeHtml(l)}">Bài ${escapeHtml(l)}</option>`).join('');
        vocabFilterLesson.value = sorted.includes(cur) ? cur : 'all';
      }

      if (quizFilterLesson) {
        const cur = state.quizLessonFilter || 'all';
        const lessonSet = new Set();
        (state.vocab || []).forEach(v => {
          if (state.quizHskFilter && state.quizHskFilter !== 'all' && v.hsk !== state.quizHskFilter) return;
          if (v.lesson) lessonSet.add(v.lesson);
        });
        const sorted = sortLessons(lessonSet);
        quizFilterLesson.innerHTML = `<option value="all">Tất cả</option>` +
          sorted.map(l => `<option value="${escapeHtml(l)}">Bài ${escapeHtml(l)}</option>`).join('');
        if (sorted.includes(cur)) {
          quizFilterLesson.value = cur;
        } else {
          quizFilterLesson.value = 'all';
          state.quizLessonFilter = 'all';
        }
      }
    }

    function renderTopicModalList() {
      const container = document.getElementById('topic-list');
      if (!container) return;
      if (state.topics.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-500 dark:text-slate-400 text-center py-4">Chưa có chủ đề nào. Hãy thêm chủ đề mới ở trên!</p>`;
        return;
      }
      container.innerHTML = state.topics.map(t => {
        const count = state.vocab.filter(v => v.topic === t).length;
        return `
          <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">${escapeHtml(t)}</span>
              <span class="text-[11px] px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">${count} từ</span>
            </div>
            <button type="button" data-delete-topic="${escapeHtml(t)}" title="Xóa chủ đề" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition shrink-0">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        `;
      }).join('');
      window.lucide?.createIcons({ root: container });
    }

    function openTopicModal() {
      renderTopicModalList();
      document.getElementById('topic-modal').classList.remove('hidden');
      setTimeout(() => document.getElementById('new-topic-input').focus(), 50);
    }

    function closeTopicModal() {
      document.getElementById('topic-modal').classList.add('hidden');
    }

    function addTopic() {
      const input = document.getElementById('new-topic-input');
      const val = input.value.trim();
      if (!val) {
        showToast('Vui lòng nhập tên chủ đề.', 'error');
        return;
      }
      if (state.topics.some(t => t.toLowerCase() === val.toLowerCase())) {
        showToast('Chủ đề này đã tồn tại.', 'info');
        return;
      }
      state.topics.push(val);
      saveTopics();
      renderTopicSelects();
      renderTopicModalList();
      input.value = '';
      showToast(`Đã thêm chủ đề "${val}"!`, 'success');
    }

    window.deleteTopic = function(topicName) {
      openConfirm('Xóa chủ đề', `Xóa chủ đề "${topicName}"? Các từ thuộc chủ đề này sẽ chuyển về chưa phân loại.`, () => {
        state.topics = state.topics.filter(t => t !== topicName);
        let changed = false;
        state.vocab.forEach(v => {
          if (v.topic === topicName) {
            v.topic = '';
            changed = true;
          }
        });
        saveTopics();
        if (changed) saveVocab();
        renderTopicSelects();
        renderTopicModalList();
        renderVocabList();
        showToast(`Đã xóa chủ đề "${topicName}".`, 'info');
      });
    };

    window.toggleSelectVocab = function(id) {
      if (state.selectedVocabIds.has(id)) state.selectedVocabIds.delete(id);
      else state.selectedVocabIds.add(id);
      updateBulkTopicBar();
    };

    function updateVocabSelectAllButtonUI() {
      const btn = document.getElementById('btn-vocab-select-all');
      if (!btn) return;
      const filtered = getFilteredVocabList();
      const allSelected = filtered.length > 0 && filtered.every(item => state.selectedVocabIds.has(item.id));
      btn.innerHTML = allSelected
        ? `<i data-lucide="square" class="w-4 h-4 text-slate-500"></i><span>Bỏ chọn tất cả</span>`
        : `<i data-lucide="check-square" class="w-4 h-4 text-indigo-500"></i><span>Chọn tất cả</span>`;
      window.lucide?.createIcons({ root: btn });
    }

    function updateBulkTopicBar() {
      const bar = document.getElementById('vocab-bulk-topic-bar');
      const countEl = document.getElementById('vocab-selected-count');
      if (!bar || !countEl) return;
      const count = state.selectedVocabIds.size;
      countEl.textContent = count;
      bar.classList.toggle('hidden', count === 0);
      updateVocabSelectAllButtonUI();
    }

    function updateVocabListFilterUI() {
      document.querySelectorAll('.vocab-list-filter-btn').forEach(btn => {
        const active = btn.dataset.vocabListFilter === state.vocabListFilter;
        btn.className = active
          ? 'vocab-list-filter-btn px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
          : 'vocab-list-filter-btn px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
    }

    function getFilteredVocabList() {
      const rawQuery = (document.getElementById('vocab-search')?.value || '').trim();
      const normQuery = normalizeSearchText(rawQuery);
      const posFilter = (document.getElementById('vocab-filter-pos')?.value || 'all');
      const rawTopicFilter = (document.getElementById('vocab-filter-topic')?.value || '').trim();
      const normTopicFilter = normalizeSearchText(rawTopicFilter);
      const hskFilter = (document.getElementById('vocab-filter-hsk')?.value || 'all');
      const lessonFilter = (document.getElementById('vocab-filter-lesson')?.value || 'all');

      return state.vocab.filter(item => {
        if (state.vocabListFilter === 'unlearned' && item.learned) return false;
        if (state.vocabListFilter === 'learned' && !item.learned) return false;
        if (state.vocabListFilter === 'wrong' && (Number(item.wrongCount) || 0) <= 0) return false;
        if (state.vocabListFilter === 'leech' && (Number(item.wrongCount) || 0) < 3) return false;
        const itemPos = normalizePosLabel(item.pos || item.slot || '');
        if (posFilter !== 'all' && itemPos !== posFilter) return false;
        if (hskFilter !== 'all' && (item.hsk || '') !== hskFilter) return false;
        if (lessonFilter !== 'all' && (item.lesson || '') !== lessonFilter) return false;
        if (normTopicFilter) {
          const itemTopicNorm = normalizeSearchText(item.topic || '');
          if (!itemTopicNorm.includes(normTopicFilter)) return false;
        }
        if (!normQuery) return true;
        return (
          normalizeSearchText(item.hanzi).includes(normQuery) ||
          normalizeSearchText(item.pinyin || '').includes(normQuery) ||
          normalizeSearchText(item.meaning).includes(normQuery) ||
          normalizeSearchText(itemPos).includes(normQuery) ||
          normalizeSearchText(item.topic || '').includes(normQuery) ||
          normalizeSearchText(item.hsk || '').includes(normQuery) ||
          (item.lesson ? normalizeSearchText(`bài ${item.lesson}`).includes(normQuery) : false) ||
          normalizeSearchText(item.note || '').includes(normQuery)
        );
      });
    }

    function updateVocabResetFiltersButtonUI() {
      const btn = document.getElementById('btn-vocab-reset-filters');
      if (!btn) return;
      const hasSearch = (document.getElementById('vocab-search')?.value || '').trim() !== '';
      const hasPos = (document.getElementById('vocab-filter-pos')?.value || 'all') !== 'all';
      const hasTopic = (document.getElementById('vocab-filter-topic')?.value || '').trim() !== '';
      const hasHsk = (document.getElementById('vocab-filter-hsk')?.value || 'all') !== 'all';
      const hasLesson = (document.getElementById('vocab-filter-lesson')?.value || 'all') !== 'all';
      const hasListFilter = state.vocabListFilter !== 'all';
      const isFiltered = hasSearch || hasPos || hasTopic || hasHsk || hasLesson || hasListFilter;
      btn.classList.toggle('hidden', !isFiltered);
    }

    function renderVocabList() {
      updateVocabResetFiltersButtonUI();
      const container = document.getElementById('vocab-list');
      const paginationBox = document.getElementById('vocab-pagination');
      const paginationInfo = document.getElementById('vocab-pagination-info');
      const loadMoreBtn = document.getElementById('btn-vocab-load-more');
      const filtered = getFilteredVocabList();

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500 dark:text-slate-400">
            ${state.vocab.length === 0 ? 'Chưa có Hán tự nào. Hãy thêm từ đầu tiên ở phía trên!' : 'Không tìm thấy Hán tự nào khớp với bộ lọc hiện tại.'}
          </div>`;
        paginationBox?.classList.add('hidden');
        updateBulkTopicBar();
        return;
      }

      const visibleItems = filtered.slice(0, vocabVisibleLimit);
      if (paginationBox && paginationInfo && loadMoreBtn) {
        if (filtered.length > visibleItems.length) {
          const remaining = filtered.length - visibleItems.length;
          const nextBatch = Math.min(VOCAB_PAGE_SIZE, remaining);
          paginationInfo.textContent = `Đang hiển thị ${visibleItems.length} / ${filtered.length} từ`;
          loadMoreBtn.querySelector('span').textContent = `Xem thêm ${nextBatch} từ`;
          paginationBox.classList.remove('hidden');
        } else {
          paginationBox.classList.add('hidden');
        }
      }

      container.innerHTML = visibleItems.map(item => {
        const posLabel = normalizePosLabel(item.pos || item.slot || '');
        const isChecked = state.selectedVocabIds.has(item.id);
        const now = Date.now();
        const nextRev = Number(item.nextReview) || 0;
        const reps = Number(item.repetitions) || 0;
        let srsBadgeHtml = '';
        if (nextRev > now) {
          const diffMs = nextRev - now;
          let waitLabel = '';
          if (diffMs < 60 * 60 * 1000) {
            const minsLeft = Math.max(1, Math.ceil(diffMs / 60000));
            waitLabel = `Ôn sau ${minsLeft} phút`;
          } else if (diffMs < 24 * 60 * 60 * 1000) {
            const hrsLeft = Math.max(1, Math.ceil(diffMs / (60 * 60 * 1000)));
            waitLabel = `Ôn sau ${hrsLeft} giờ`;
          } else {
            const daysLeft = Math.max(1, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));
            waitLabel = `Ôn sau ${daysLeft} ngày`;
          }
          srsBadgeHtml = `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">${waitLabel}</span>`;
        } else if (item.learned || reps > 0 || (Number(item.wrongCount) || 0) > 0) {
          srsBadgeHtml = `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800">Đến hạn ôn</span>`;
        }
        return `
          <div class="bg-white dark:bg-slate-900 rounded-2xl border ${isChecked ? 'border-indigo-400 dark:border-indigo-600 ring-1 ring-indigo-300 dark:ring-indigo-700' : 'border-slate-200 dark:border-slate-800'} p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-start gap-2.5">
                <input type="checkbox" ${isChecked ? 'checked' : ''} data-vocab-select-id="${escapeHtml(item.id)}" title="Chọn để gán chủ đề" class="mt-1.5 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" />
                <div>
                  <div class="flex items-center gap-2">
                    <div class="font-hanzi text-3xl font-bold text-slate-900 dark:text-white leading-tight">${escapeHtml(item.hanzi)}</div>
                    <button type="button" data-speak-text="${escapeHtml(item.hanzi)}" title="Nghe phát âm" class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition">
                      <i data-lucide="volume-2" class="w-4 h-4"></i>
                    </button>
                  </div>
                  ${state.showPinyinInList && item.pinyin ? `<div class="text-sm font-semibold mt-0.5">${renderColoredPinyin(item.pinyin)}</div>` : ''}
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button type="button" data-vocab-action="detail" data-vocab-id="${escapeHtml(item.id)}" title="Xem chi tiết & nét viết" class="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition">
                  <i data-lucide="eye" class="w-4 h-4"></i>
                </button>
                <button type="button" data-vocab-action="edit" data-vocab-id="${escapeHtml(item.id)}" title="Sửa" class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition">
                  <i data-lucide="pencil" class="w-4 h-4"></i>
                </button>
                <button type="button" data-vocab-action="delete" data-vocab-id="${escapeHtml(item.id)}" title="Xóa" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition">
                  <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
            <div class="space-y-1.5">
              <div class="text-sm font-semibold text-slate-800 dark:text-slate-100">${escapeHtml(item.meaning)}</div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <button type="button" data-vocab-action="toggle-learned" data-vocab-id="${escapeHtml(item.id)}" title="Đổi trạng thái đã học" class="text-[10px] font-semibold px-2 py-0.5 rounded-full border transition cursor-pointer ${item.learned ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'}">
                  ${item.learned ? 'Đã học' : 'Chưa học'}
                </button>
                ${srsBadgeHtml}
                ${Number(item.wrongCount) >= 3
                  ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-200 border border-rose-300 dark:border-rose-700">Khó nhớ • Sai ${Number(item.wrongCount)} lần</span>`
                  : Number(item.wrongCount) > 0
                    ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800">Sai ${Number(item.wrongCount)} lần</span>`
                    : ''}
                ${posLabel ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">${escapeHtml(posLabel)}</span>` : ''}
                ${item.topic ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">${escapeHtml(item.topic)}</span>` : ''}
                ${item.hsk ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">${escapeHtml(item.hsk)}</span>` : ''}
                ${item.lesson ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">Bài ${escapeHtml(item.lesson)}</span>` : ''}
              </div>
              ${item.note ? `<div class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">${escapeHtml(item.note)}</div>` : ''}
            </div>
          </div>
        `;
      }).join('');
      updateBulkTopicBar();
      updateVocabProgressStats();
      window.lucide?.createIcons({ root: container });
    }

    function ensureTopicExists(topicName) {
      const clean = String(topicName || '').trim();
      if (!clean) return;
      if (!state.topics.some(t => t.toLowerCase() === clean.toLowerCase())) {
        state.topics.push(clean);
        saveTopics();
        renderTopicSelects();
      }
    }

    function renderVocabExamplesEditor(examples = []) {
      const container = document.getElementById('vocab-examples-editor');
      if (!container) return;
      const list = Array.isArray(examples) ? examples : [];
      if (list.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-400 dark:text-slate-500 italic">Chưa có câu ví dụ nào. Bấm "+ Thêm ví dụ" để thêm câu mẫu cho Cloze Test & Nghe chép.</p>`;
        return;
      }
      container.innerHTML = list.map((ex, idx) => `
        <div data-vocab-ex-row class="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 items-center">
          <input type="text" data-ex-field="zh" value="${escapeHtml(ex.zh || '')}" placeholder="Câu tiếng Trung (VD: 我正在准备考试。)" class="sm:col-span-4 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-hanzi text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <input type="text" data-ex-field="pinyin" value="${escapeHtml(ex.pinyin || '')}" placeholder="Pinyin (tùy chọn)" class="sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <input type="text" data-ex-field="vi" value="${escapeHtml(ex.vi || '')}" placeholder="Nghĩa tiếng Việt" class="sm:col-span-4 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <div class="sm:col-span-1 flex justify-end">
            <button type="button" onclick="removeVocabExampleRow(${idx})" title="Xóa ví dụ" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      `).join('');
      window.lucide?.createIcons({ root: container });
    }

    function readVocabExamplesFromForm() {
      const rows = document.querySelectorAll('#vocab-examples-editor [data-vocab-ex-row]');
      const out = [];
      rows.forEach(row => {
        const zh = (row.querySelector('[data-ex-field="zh"]')?.value || '').trim();
        let pinyin = (row.querySelector('[data-ex-field="pinyin"]')?.value || '').trim();
        const vi = (row.querySelector('[data-ex-field="vi"]')?.value || '').trim();
        if (pinyin && typeof convertNumberedPinyinToToneMarks === 'function') {
          pinyin = convertNumberedPinyinToToneMarks(pinyin);
        }
        if (zh) out.push({ zh, pinyin, vi });
      });
      return out;
    }

    function addVocabExampleRow() {
      const current = readVocabExamplesFromForm();
      current.push({ zh: '', pinyin: '', vi: '' });
      renderVocabExamplesEditor(current);
      const rows = document.querySelectorAll('#vocab-examples-editor [data-vocab-ex-row]');
      rows[rows.length - 1]?.querySelector('[data-ex-field="zh"]')?.focus();
    }

    window.removeVocabExampleRow = function(idx) {
      const current = readVocabExamplesFromForm();
      current.splice(idx, 1);
      renderVocabExamplesEditor(current);
    };

    function renderDetailSavedExamples(item) {
      const box = document.getElementById('detail-saved-examples-box');
      if (!box || !item) return;
      const list = Array.isArray(item.examples) ? item.examples : [];
      if (list.length === 0) {
        box.innerHTML = `<p class="text-xs text-slate-400 dark:text-slate-500 italic">Chưa có câu ví dụ đã lưu.</p>`;
        return;
      }
      box.innerHTML = list.map((ex, idx) => `
        <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
          <div class="flex items-start justify-between gap-2">
            <span class="font-hanzi text-sm font-semibold text-slate-900 dark:text-white leading-snug">${escapeHtml(ex.zh)}</span>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-speak-text="${escapeHtml(ex.zh)}" title="Nghe câu ví dụ" class="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition">
                <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
              </button>
              <button type="button" data-delete-detail-ex="${idx}" title="Xóa câu ví dụ này" class="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
          ${ex.pinyin ? `<div class="text-blue-600 dark:text-blue-400">${renderColoredPinyin(ex.pinyin)}</div>` : ''}
          ${ex.vi ? `<div class="text-slate-600 dark:text-slate-300">${escapeHtml(ex.vi)}</div>` : ''}
        </div>
      `).join('');
      window.lucide?.createIcons({ root: box });
    }

    function handleVocabSubmit(e) {
      e.preventDefault();
      const id = document.getElementById('vocab-edit-id').value;
      const hanzi = document.getElementById('vocab-hanzi').value.trim();
      const pinyin = document.getElementById('vocab-pinyin').value.trim();
      const meaning = document.getElementById('vocab-meaning').value.trim();
      const pos = document.getElementById('vocab-pos').value.trim();
      const topic = document.getElementById('vocab-topic').value.trim();
      const hsk = normalizeHskValue(document.getElementById('vocab-hsk').value);
      const lesson = normalizeLessonValue(document.getElementById('vocab-lesson').value);
      const note = document.getElementById('vocab-note').value.trim();

      if (!hanzi || !meaning) {
        showToast('Vui lòng nhập Hán tự và nghĩa tiếng Việt.', 'error');
        return;
      }

      const examples = readVocabExamplesFromForm();
      ensureTopicExists(topic);

      if (id) {
        const idx = state.vocab.findIndex(v => v.id === id);
        if (idx !== -1) {
          state.vocab[idx] = normalizeVocabItem({ ...state.vocab[idx], hanzi, pinyin, meaning, pos, topic, hsk, lesson, note, examples });
          showToast('Đã cập nhật Hán tự.', 'success');
        }
        resetVocabForm();
      } else {
        const existingIdx = state.vocab.findIndex(v => v.hanzi.trim() === hanzi);
        if (existingIdx !== -1) {
          openConfirm(
            'Từ vựng đã tồn tại',
            `Từ "${hanzi}" đã có trong kho từ. Bạn có muốn cập nhật đè thông tin mới vào mục cũ (giữ nguyên lịch sử SRS và số lần sai)?`,
            () => {
              const prev = state.vocab[existingIdx];
              state.vocab[existingIdx] = normalizeVocabItem({
                ...prev,
                hanzi,
                pinyin: pinyin || prev.pinyin,
                meaning,
                pos: pos || prev.pos,
                topic: topic || prev.topic,
                hsk: hsk || prev.hsk,
                lesson: lesson || prev.lesson,
                note: note || prev.note,
                examples: examples.length > 0 ? examples : (prev.examples || [])
              });
              saveVocab();
              renderLessonSelects();
              renderVocabList();
              updateQuizDeckInfoUI();
              document.getElementById('vocab-hanzi').value = '';
              document.getElementById('vocab-pinyin').value = '';
              document.getElementById('vocab-meaning').value = '';
              document.getElementById('vocab-pos').value = '';
              document.getElementById('vocab-note').value = '';
              renderVocabExamplesEditor([]);
              document.getElementById('vocab-hanzi').focus();
              showToast(`Đã cập nhật đè thông tin cho "${hanzi}"!`, 'success');
            }
          );
          return;
        }
        state.vocab.unshift(normalizeVocabItem({ id: generateId('v'), hanzi, pinyin, meaning, pos, topic, hsk, lesson, note, examples }));
        markVocabAddedForBackup(1);
        showToast(`Đã thêm "${hanzi}" vào kho từ vựng.`, 'success');
        document.getElementById('vocab-hanzi').value = '';
        document.getElementById('vocab-pinyin').value = '';
        document.getElementById('vocab-meaning').value = '';
        document.getElementById('vocab-pos').value = '';
        document.getElementById('vocab-note').value = '';
        renderVocabExamplesEditor([]);
        document.getElementById('vocab-hanzi').focus();
      }

      saveVocab();
      renderLessonSelects();
      renderVocabList();
      updateQuizDeckInfoUI();
    }

    window.editVocab = function(id) {
      const item = state.vocab.find(v => v.id === id);
      if (!item) return;
      document.getElementById('vocab-edit-id').value = item.id;
      document.getElementById('vocab-hanzi').value = item.hanzi;
      document.getElementById('vocab-pinyin').value = item.pinyin || '';
      document.getElementById('vocab-meaning').value = item.meaning;
      document.getElementById('vocab-pos').value = normalizePosLabel(item.pos || '');
      document.getElementById('vocab-topic').value = item.topic || '';
      document.getElementById('vocab-hsk').value = normalizeHskValue(item.hsk || '');
      document.getElementById('vocab-lesson').value = normalizeLessonValue(item.lesson || '');
      document.getElementById('vocab-note').value = item.note || '';
      renderVocabExamplesEditor(item.examples || []);
      document.getElementById('vocab-form-title').innerHTML = `<i data-lucide="pencil" class="w-5 h-5 text-amber-500"></i><span>Đang sửa Hán tự</span>`;
      document.getElementById('btn-vocab-submit').innerHTML = `<i data-lucide="check" class="w-4 h-4"></i><span>Cập nhật</span>`;
      document.getElementById('btn-vocab-cancel-edit').classList.remove('hidden');
      window.lucide?.createIcons({ root: document.getElementById('form-vocab') });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    function resetVocabForm() {
      document.getElementById('form-vocab').reset();
      document.getElementById('vocab-edit-id').value = '';
      renderVocabExamplesEditor([]);
      document.getElementById('vocab-form-title').innerHTML = `<i data-lucide="plus-circle" class="w-5 h-5 text-blue-600 dark:text-blue-400"></i><span>Thêm Hán tự khó nhớ</span>`;
      document.getElementById('btn-vocab-submit').innerHTML = `<i data-lucide="save" class="w-4 h-4"></i><span>Lưu vào kho từ</span>`;
      document.getElementById('btn-vocab-cancel-edit').classList.add('hidden');
      window.lucide?.createIcons({ root: document.getElementById('form-vocab') });
    }

    function parseBulkImportLines(rawText) {
      const lines = String(rawText || '').split(/\r?\n/);
      const valid = [];
      const invalid = [];

      lines.forEach((rawLine, index) => {
        const trimmed = rawLine.trim();
        if (!trimmed) return;
        const cols = trimmed.split('|').map(c => {
          const val = c.trim();
          return val === '-' ? '' : val;
        });
        const hanzi = cols[0] || '';
        const pinyin = cols[1] || '';
        const meaning = cols[2] || '';
        const pos = cols[3] || '';
        const topic = cols[4] || '';
        let hsk = cols[5] || '';
        let lesson = cols[6] || '';

        if (hsk) {
          const hskMatch = hsk.match(/^(?:hsk\s*)?([1-6])$/i);
          if (hskMatch) hsk = `HSK ${hskMatch[1]}`;
        }
        if (lesson) {
          lesson = lesson.replace(/^bài\s*/i, '').trim();
        }

        if (!hanzi || !meaning) {
          invalid.push({ lineNumber: index + 1, text: trimmed });
          return;
        }

        valid.push(normalizeVocabItem({
          hanzi,
          pinyin,
          meaning,
          pos,
          topic,
          hsk,
          lesson
        }));
      });

      const seenExisting = new Set(state.vocab.map(v => v.hanzi.trim()));
      let newCount = 0;
      let updateCount = 0;
      valid.forEach(item => {
        if (seenExisting.has(item.hanzi)) {
          updateCount++;
        } else {
          seenExisting.add(item.hanzi);
          newCount++;
        }
      });

      return { valid, invalid, newCount, updateCount };
    }

    function openBulkImportModal() {
      const modal = document.getElementById('bulk-import-modal');
      const textarea = document.getElementById('bulk-import-textarea');
      const previewBox = document.getElementById('bulk-preview-box');
      if (!modal) return;
      if (textarea) textarea.value = '';
      if (previewBox) {
        previewBox.innerHTML = '';
        previewBox.classList.add('hidden');
      }
      modal.classList.remove('hidden');
      textarea?.focus();
    }

    function closeBulkImportModal() {
      document.getElementById('bulk-import-modal')?.classList.add('hidden');
    }

    function previewBulkImport() {
      const textarea = document.getElementById('bulk-import-textarea');
      const previewBox = document.getElementById('bulk-preview-box');
      if (!textarea || !previewBox) return;

      const { valid, invalid, newCount, updateCount } = parseBulkImportLines(textarea.value);
      previewBox.classList.remove('hidden');

      if (valid.length === 0 && invalid.length === 0) {
        previewBox.innerHTML = '<p class="text-slate-500 dark:text-slate-400">Chưa có dòng dữ liệu nào để kiểm tra.</p>';
        return;
      }

      const invalidHtml = invalid.length > 0
        ? `<div class="text-rose-600 dark:text-rose-400 pt-1 border-t border-slate-200 dark:border-slate-700">
            <strong>${invalid.length} dòng lỗi</strong> (thiếu Hán tự hoặc Nghĩa tiếng Việt): dòng ${invalid.map(i => i.lineNumber).join(', ')}
           </div>`
        : '';

      previewBox.innerHTML = `
        <div class="flex flex-wrap items-center gap-3 font-medium">
          <span class="text-emerald-600 dark:text-emerald-400">Hợp lệ: ${valid.length} từ</span>
          <span class="text-blue-600 dark:text-blue-400">+${newCount} từ mới</span>
          <span class="text-amber-600 dark:text-amber-400">${updateCount} từ cập nhật</span>
        </div>
        ${invalidHtml}
      `;
    }

    function saveBulkImport() {
      const textarea = document.getElementById('bulk-import-textarea');
      if (!textarea) return;
      const { valid, invalid } = parseBulkImportLines(textarea.value);

      if (valid.length === 0) {
        showToast('Không có dòng hợp lệ nào (cần ít nhất Hán tự | | Nghĩa tiếng Việt).', 'error');
        previewBulkImport();
        return;
      }

      let added = 0;
      let updated = 0;
      valid.forEach(item => {
        if (item.topic) ensureTopicExists(item.topic);
        const existingIdx = state.vocab.findIndex(v => v.hanzi.trim() === item.hanzi);
        if (existingIdx !== -1) {
          const prev = state.vocab[existingIdx];
          state.vocab[existingIdx] = {
            ...prev,
            meaning: item.meaning,
            pinyin: item.pinyin || prev.pinyin,
            pos: item.pos || prev.pos,
            slot: item.slot || prev.slot,
            topic: item.topic || prev.topic,
            hsk: item.hsk || prev.hsk,
            lesson: item.lesson || prev.lesson
          };
          updated++;
        } else {
          state.vocab.unshift(item);
          added++;
        }
      });

      if (added > 0) markVocabAddedForBackup(added);
      saveVocab();
      renderTopicSelects();
      renderLessonSelects();
      renderVocabList();
      updateQuizDeckInfoUI();
      updateBadges();
      closeBulkImportModal();

      const warnSuffix = invalid.length > 0 ? ` (bỏ qua ${invalid.length} dòng lỗi)` : '';
      showToast(`Đã nhập hàng loạt: +${added} từ mới, cập nhật ${updated} từ${warnSuffix}!`, 'success');
    }

    // AI Extract Vocab from Passage
    let aiExtractedItems = [];

    async function replayDetailStrokeOrder() {
      for (const writer of detailWriters) {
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

    window.openVocabDetailModal = function(id) {
      const item = state.vocab.find(v => v.id === id);
      if (!item) return;
      detailCurrentVocabId = id;
      detailAiExamples = [];
      detailAiEtymology = null;
      const exBox = document.getElementById('detail-ai-examples-box');
      if (exBox) {
        exBox.innerHTML = '';
        exBox.classList.add('hidden');
      }
      const etyBox = document.getElementById('detail-ai-etymology-box');
      if (etyBox) {
        etyBox.innerHTML = '';
        etyBox.classList.add('hidden');
      }
      const speechResEl = document.getElementById('detail-speech-result');
      if (speechResEl) {
        speechResEl.innerHTML = '';
        speechResEl.classList.add('hidden');
      }

      document.getElementById('detail-hanzi').textContent = item.hanzi || '';
      const detailPinyinEl = document.getElementById('detail-pinyin');
      if (detailPinyinEl) {
        detailPinyinEl.innerHTML = item.pinyin ? renderColoredPinyin(item.pinyin) : 'Chưa có Pinyin';
      }
      document.getElementById('detail-meaning').textContent = item.meaning || '';

      const speakBtn = document.getElementById('btn-detail-speak');
      if (speakBtn) speakBtn.setAttribute('data-speak-text', item.hanzi || '');

      const posLabel = normalizePosLabel(item.pos || item.slot || '');
      const badges = [];
      badges.push(`<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${item.learned ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'}">${item.learned ? 'Đã học' : 'Chưa học'}</span>`);
      if (posLabel) badges.push(`<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">${escapeHtml(posLabel)}</span>`);
      if (item.topic) badges.push(`<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">${escapeHtml(item.topic)}</span>`);
      if (item.hsk) badges.push(`<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">${escapeHtml(item.hsk)}</span>`);
      if (item.lesson) badges.push(`<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">Bài ${escapeHtml(item.lesson)}</span>`);
      document.getElementById('detail-badges').innerHTML = badges.join('');

      const noteEl = document.getElementById('detail-note');
      if (item.note) {
        noteEl.textContent = `Ghi chú: ${item.note}`;
        noteEl.classList.remove('hidden');
      } else {
        noteEl.classList.add('hidden');
      }
      renderDetailSavedExamples(item);

      const nextRev = Number(item.nextReview) || 0;
      const reps = Number(item.repetitions) || 0;
      const wrongCnt = Number(item.wrongCount) || 0;
      let nextStr = 'Chưa có lịch';
      if (nextRev > 0) {
        nextStr = nextRev <= Date.now() ? 'Đến hạn hôm nay' : new Date(nextRev).toLocaleDateString('vi-VN');
      }
      document.getElementById('detail-srs-info').innerHTML = `
        <span>Cấp SRS: <strong>${reps}</strong> • Ôn tiếp: <strong>${escapeHtml(nextStr)}</strong></span>
        <span>Số lần sai: <strong class="${wrongCnt > 0 ? 'text-rose-600 dark:text-rose-400' : ''}">${wrongCnt}</strong></span>
      `;

      detailWriters = [];
      const writerRow = document.getElementById('detail-writer-row');
      const replayBtn = document.getElementById('btn-detail-replay');
      const chars = Array.from(String(item.hanzi || '').trim()).filter(ch => /[\u4e00-\u9fff]/.test(ch));

      if (typeof HanziWriter !== 'undefined' && chars.length > 0) {
        const size = chars.length === 1 ? 120 : chars.length === 2 ? 96 : chars.length === 3 ? 78 : 64;
        const isDark = document.documentElement.classList.contains('dark');
        const strokeColor = isDark ? '#f8fafc' : '#0f172a';
        const outlineColor = isDark ? '#334155' : '#cbd5e1';

        writerRow.innerHTML = chars.map((_, i) => `<div id="detail-writer-char-${i}" class="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center"></div>`).join('') + `<div id="detail-writer-error" class="hidden w-full text-center text-[11px] text-amber-600 dark:text-amber-400"></div>`;
        let failedChars = 0;
        chars.forEach((ch, i) => {
          const el = document.getElementById(`detail-writer-char-${i}`);
          if (!el) return;
          detailWriters.push(HanziWriter.create(el, ch, {
            width: size,
            height: size,
            padding: 4,
            showOutline: true,
            strokeAnimationSpeed: 1.2,
            delayBetweenStrokes: 150,
            strokeColor,
            outlineColor,
            radicalColor: '#4f46e5',
            onLoadCharDataError: () => {
              failedChars++;
              if (detailWriters[i]) detailWriters[i].__loadFailed = true;
              el.innerHTML = `<span class="font-hanzi font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.62)}px">${escapeHtml(ch)}</span>`;
              const errEl = document.getElementById('detail-writer-error');
              if (errEl) {
                errEl.textContent = 'Chưa có dữ liệu nét viết cho chữ này';
                errEl.classList.remove('hidden');
              }
              if (failedChars >= chars.length) {
                replayBtn?.classList.add('hidden');
              }
            }
          }));
        });
        replayBtn?.classList.remove('hidden');
        replayDetailStrokeOrder();
      } else {
        writerRow.innerHTML = `<span class="text-xs text-slate-400">Không có dữ liệu nét viết cho từ này.</span>`;
        replayBtn?.classList.add('hidden');
      }

      document.getElementById('vocab-detail-modal').classList.remove('hidden');
      window.lucide?.createIcons({ root: document.getElementById('vocab-detail-modal') });
    };

    function closeVocabDetailModal() {
      if (typeof stopActivePronunciationRecording === 'function') stopActivePronunciationRecording(true);
      document.getElementById('vocab-detail-modal')?.classList.add('hidden');
      detailWriters = [];
    }

    // ==================== QUICK JSON IMPORT / GENERATOR MODAL ====================
    let quickJsonParsedRows = [];

    function parseSingleRawVocabLine(rawLine, lineIdx, defaultHsk, defaultTopic) {
      const line = String(rawLine || '').trim();
      if (!line) return null;

      let parts = [];
      if (line.includes('\t')) {
        parts = line.split('\t').map(s => s.trim());
      } else if (line.includes('|')) {
        parts = line.split('|').map(s => s.trim());
      } else if (/\s+[-–—]\s+/.test(line)) {
        parts = line.split(/\s+[-–—]\s+/).map(s => s.trim());
      } else if (line.includes(' -') || line.includes('- ')) {
        parts = line.split(/\s*[-–—]\s*/).map(s => s.trim());
      } else if (line.includes(';')) {
        parts = line.split(';').map(s => s.trim());
      } else if (line.includes('：') || line.includes(':')) {
        parts = line.split(/[：:]/).map(s => s.trim());
      } else {
        parts = [line];
      }

      parts = parts.filter((p, idx) => idx < 6);
      const hanzi = String(parts[0] || '').trim();
      let pinyin = '';
      let meaning = '';
      let pos = '';
      let hsk = defaultHsk || '';
      let note = '';

      if (parts.length === 2) {
        meaning = parts[1];
      } else if (parts.length >= 3) {
        pinyin = parts[1];
        meaning = parts[2];
        pos = normalizePosLabel(parts[3] || '');
        if (parts[4]) hsk = normalizeHskValue(parts[4]);
        note = parts[5] || '';
      }

      if (pinyin && typeof convertNumberedPinyinToToneMarks === 'function') {
        pinyin = convertNumberedPinyinToToneMarks(pinyin);
      }

      const errors = [];
      if (!hanzi) errors.push('Thiếu Hán tự');
      else if (!/[\u4e00-\u9fff]/.test(hanzi)) errors.push('Cột 1 chưa có chữ Hán');
      if (!meaning) errors.push('Thiếu nghĩa tiếng Việt');

      const existingSet = new Set(state.vocab.map(v => String(v.hanzi || '').trim()));
      const isDuplicate = Boolean(hanzi && existingSet.has(hanzi));

      const schemaItem = {
        id: `v_${Date.now()}_${lineIdx + 1}`,
        hanzi,
        pinyin,
        meaning,
        pos,
        hsk,
        note
      };
      if (defaultTopic) schemaItem.topic = defaultTopic;

      return {
        lineNum: lineIdx + 1,
        raw: line,
        item: schemaItem,
        isValid: errors.length === 0,
        isDuplicate,
        errorText: errors.join(', ')
      };
    }

    function updateQuickJsonPreview() {
      const textarea = document.getElementById('quick-json-input');
      const tbody = document.getElementById('quick-json-preview-body');
      const rawPre = document.getElementById('quick-json-raw-preview');
      const validEl = document.getElementById('quick-json-valid-count');
      const dupEl = document.getElementById('quick-json-dup-count');
      const errEl = document.getElementById('quick-json-err-count');
      if (!textarea || !tbody) return;

      const defaultHsk = document.getElementById('quick-json-default-hsk')?.value || '';
      const defaultTopic = (document.getElementById('quick-json-default-topic')?.value || '').trim();
      const lines = textarea.value.split(/\r?\n/);

      quickJsonParsedRows = [];
      lines.forEach((ln, idx) => {
        const parsed = parseSingleRawVocabLine(ln, idx, defaultHsk, defaultTopic);
        if (parsed) quickJsonParsedRows.push(parsed);
      });

      const validRows = quickJsonParsedRows.filter(r => r.isValid);
      const dupRows = validRows.filter(r => r.isDuplicate);
      const errRows = quickJsonParsedRows.filter(r => !r.isValid);

      if (validEl) validEl.textContent = String(validRows.length);
      if (dupEl) dupEl.textContent = String(dupRows.length);
      if (errEl) errEl.textContent = String(errRows.length);

      if (rawPre) {
        const jsonItems = validRows.map(r => r.item);
        rawPre.textContent = jsonItems.length > 0 ? JSON.stringify(jsonItems, null, 2) : '[]';
      }

      if (quickJsonParsedRows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="px-3 py-6 text-center text-slate-400 dark:text-slate-500">Dán danh sách từ vựng ở khung trên để xem trước...</td></tr>`;
        return;
      }

      tbody.innerHTML = quickJsonParsedRows.map((row, idx) => {
        const badge = !row.isValid
          ? `<span class="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300">${escapeHtml(row.errorText)}</span>`
          : row.isDuplicate
            ? `<span class="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">Trùng kho</span>`
            : `<span class="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">Hợp lệ</span>`;
        const meta = [row.item.pos, row.item.hsk, row.item.topic].filter(Boolean).join(' · ');
        return `
          <tr class="${!row.isValid ? 'bg-rose-50/50 dark:bg-rose-950/20' : ''}">
            <td class="px-3 py-2 text-slate-400 font-mono">${idx + 1}</td>
            <td class="px-3 py-2 font-hanzi text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(row.item.hanzi || '—')}</td>
            <td class="px-3 py-2 text-blue-600 dark:text-blue-400">${escapeHtml(row.item.pinyin || '—')}</td>
            <td class="px-3 py-2 text-slate-700 dark:text-slate-200">${escapeHtml(row.item.meaning || '—')}</td>
            <td class="px-3 py-2 text-slate-500 dark:text-slate-400 hidden sm:table-cell">${escapeHtml(meta || '—')}</td>
            <td class="px-3 py-2 text-right whitespace-nowrap">${badge}</td>
          </tr>
        `;
      }).join('');
    }

    function openQuickJsonModal() {
      const modal = document.getElementById('quick-json-modal');
      if (!modal) return;
      modal.classList.remove('hidden');
      updateQuickJsonPreview();
      document.getElementById('quick-json-input')?.focus();
      window.lucide?.createIcons({ root: modal });
    }

    function closeQuickJsonModal() {
      document.getElementById('quick-json-modal')?.classList.add('hidden');
    }

    function getQuickJsonValidArray() {
      return quickJsonParsedRows.filter(r => r.isValid).map(r => r.item);
    }

    async function copyQuickJsonToClipboard() {
      const items = getQuickJsonValidArray();
      if (items.length === 0) {
        showToast('Chưa có dòng từ vựng hợp lệ nào để copy JSON.', 'info');
        return;
      }
      const text = JSON.stringify(items, null, 2);
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        showToast(`Đã copy JSON (${items.length} từ) vào clipboard!`, 'success');
      } catch (err) {
        showToast('Không thể copy tự động. Hãy bấm "Xem mã JSON" để copy thủ công.', 'error');
      }
    }

    function downloadQuickJsonFile() {
      const items = getQuickJsonValidArray();
      if (items.length === 0) {
        showToast('Chưa có dòng từ vựng hợp lệ nào để tải file vocab.json.', 'info');
        return;
      }
      const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'vocab.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`Đã tải xuống file vocab.json (${items.length} từ)!`, 'success');
    }

    function loadQuickJsonToLocalStorage() {
      const validRows = quickJsonParsedRows.filter(r => r.isValid);
      if (validRows.length === 0) {
        showToast('Chưa có dòng từ vựng hợp lệ nào để nạp vào trình duyệt.', 'info');
        return;
      }
      let added = 0;
      let skipped = 0;
      const existingSet = new Set(state.vocab.map(v => String(v.hanzi || '').trim()));
      validRows.forEach(row => {
        const cleanHanzi = String(row.item.hanzi || '').trim();
        if (existingSet.has(cleanHanzi)) {
          skipped++;
          return;
        }
        const norm = normalizeVocabItem(row.item);
        state.vocab.push(norm);
        existingSet.add(cleanHanzi);
        if (norm.topic && !state.topics.includes(norm.topic)) {
          state.topics.push(norm.topic);
        }
        added++;
      });

      if (added > 0) {
        saveTopics();
        saveVocab();
        renderTopicSelects();
        renderVocabList();
        updateQuizDeckInfoUI();
        updateSrsDueButtonUI();
        closeQuickJsonModal();
        showToast(`Đã nạp tạm ${added} từ mới vào trình duyệt${skipped > 0 ? ` (bỏ qua ${skipped} từ trùng)` : ''}!`, 'success');
      } else {
        showToast(`Tất cả ${skipped} từ hợp lệ đều đã có sẵn trong kho hiện tại.`, 'info');
      }
    }

    function printSelectedVocabMiZiGe() {
      const selected = state.vocab.filter(v => state.selectedVocabIds.has(v.id));
      if (selected.length === 0) {
        showToast('Hãy chọn ít nhất 1 từ vựng để in phiếu tập viết ô chữ Mễ.', 'info');
        return;
      }

      const rowsHtml = selected.map((item, idx) => {
        const chars = Array.from(String(item.hanzi || '').trim()).filter(ch => /[\u4e00-\u9fff]/.test(ch));
        const charRows = (chars.length > 0 ? chars : [item.hanzi || '?']).map(ch => `
          <div class="mz-grid-row">
            <div class="mz-cell mz-sample">${escapeHtml(ch)}</div>
            <div class="mz-cell mz-trace">${escapeHtml(ch)}</div>
            <div class="mz-cell mz-trace">${escapeHtml(ch)}</div>
            <div class="mz-cell mz-trace">${escapeHtml(ch)}</div>
            <div class="mz-cell"></div>
            <div class="mz-cell"></div>
            <div class="mz-cell"></div>
            <div class="mz-cell"></div>
            <div class="mz-cell"></div>
            <div class="mz-cell"></div>
          </div>
        `).join('');

        return `
          <div class="mz-word-block">
            <div class="mz-word-meta">
              <span class="mz-idx">${idx + 1}.</span>
              <span class="mz-hanzi">${escapeHtml(item.hanzi)}</span>
              ${item.pinyin ? `<span class="mz-pinyin">${escapeHtml(item.pinyin)}</span>` : ''}
              <span class="mz-meaning">— ${escapeHtml(item.meaning || '')}</span>
            </div>
            ${charRows}
          </div>
        `;
      }).join('');

      const htmlDoc = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>Phiếu Luyện Viết Hán Tự (Ô chữ Mễ) — ${selected.length} từ</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+SC:wght@400;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Inter', system-ui, sans-serif; color: #0f172a; margin: 0; padding: 20px; background: #fff; }
    .mz-header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 16px; }
    .mz-header h1 { font-size: 18px; margin: 0; }
    .mz-header span { font-size: 12px; color: #475569; }
    .mz-word-block { margin-bottom: 14px; page-break-inside: avoid; }
    .mz-word-meta { font-size: 13px; margin-bottom: 6px; display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; }
    .mz-idx { font-weight: 700; color: #475569; }
    .mz-hanzi { font-family: 'Noto Sans SC', serif; font-size: 16px; font-weight: 700; }
    .mz-pinyin { color: #2563eb; font-weight: 600; }
    .mz-meaning { color: #334155; }
    .mz-grid-row { display: grid; grid-template-columns: repeat(10, 1fr); gap: 4px; margin-bottom: 6px; }
    .mz-cell {
      position: relative; aspect-ratio: 1 / 1; border: 1.5px solid #dc2626;
      display: flex; align-items: center; justify-content: center;
      font-family: 'Noto Sans SC', serif; font-size: 30px; line-height: 1;
      background-image:
        linear-gradient(to right, transparent calc(50% - 0.5px), #fca5a5 calc(50% - 0.5px), #fca5a5 calc(50% + 0.5px), transparent calc(50% + 0.5px)),
        linear-gradient(to bottom, transparent calc(50% - 0.5px), #fca5a5 calc(50% - 0.5px), #fca5a5 calc(50% + 0.5px), transparent calc(50% + 0.5px)),
        linear-gradient(45deg, transparent calc(50% - 0.5px), #fecaca calc(50% - 0.5px), #fecaca calc(50% + 0.5px), transparent calc(50% + 0.5px)),
        linear-gradient(-45deg, transparent calc(50% - 0.5px), #fecaca calc(50% - 0.5px), #fecaca calc(50% + 0.5px), transparent calc(50% + 0.5px));
    }
    .mz-sample { color: #0f172a; font-weight: 700; background-color: #f8fafc; }
    .mz-trace { color: rgba(15, 23, 42, 0.22); font-weight: 400; }
    @media print {
      body { padding: 8mm; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="mz-header">
    <h1>Phiếu Luyện Viết Hán Tự — Ô chữ Mễ (MiZiGe)</h1>
    <span>Bộ ${selected.length} từ • Hán Tự &amp; Ngữ Pháp Studio</span>
  </div>
  ${rowsHtml}
  <script>window.onload = function() { setTimeout(function() { window.print(); }, 250); };<\/script>
</body>
</html>`;

      const win = window.open('', '_blank', 'width=960,height=760');
      if (!win) {
        showToast('Trình duyệt đã chặn cửa sổ bật lên (pop-up). Hãy cho phép pop-up để in phiếu tập viết!', 'error');
        return;
      }
      win.document.open();
      win.document.write(htmlDoc);
      win.document.close();
    }

    // =========================================================================
    // 10. EVENT LISTENERS & INITIALIZATION
    // =========================================================================
