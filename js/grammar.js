// ==================== MODULE: GRAMMAR BANK & PRACTICE ====================
    async function fetchStarterGrammarData() {
      try {
        const res = await fetch('./data/grammar.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      } catch (err) {
        console.warn('Không thể tải data/grammar.json:', err);
        return [];
      }
    }

    if (!state.selectedGrammarIds) {
      state.selectedGrammarIds = new Set();
    }
    if (!state.expandedGrammarAICheckIds) {
      state.expandedGrammarAICheckIds = new Set();
    }

    function updateGrammarSelectAllButtonUI(filtered = null) {
      const btn = document.getElementById('btn-grammar-select-all');
      if (!btn) return;
      const list = filtered || getFilteredGrammarList();
      const allSelected = list.length > 0 && list.every(g => state.selectedGrammarIds.has(g.id));
      btn.innerHTML = allSelected
        ? `<i data-lucide="square" class="w-3.5 h-3.5 text-slate-500"></i><span>Bỏ chọn tất cả</span>`
        : `<i data-lucide="check-square" class="w-3.5 h-3.5 text-indigo-500"></i><span>Chọn tất cả</span>`;
      window.lucide?.createIcons({ root: btn });
    }

    function updateGrammarBulkBar(filtered = null) {
      const bar = document.getElementById('grammar-bulk-bar');
      const countEl = document.getElementById('grammar-selected-count');
      if (!bar || !countEl) return;
      const count = state.selectedGrammarIds.size;
      countEl.textContent = count;
      bar.classList.toggle('hidden', count === 0);
      updateGrammarSelectAllButtonUI(filtered);
    }

    function toggleSelectGrammar(id, checkboxEl = null) {
      if (state.selectedGrammarIds.has(id)) state.selectedGrammarIds.delete(id);
      else state.selectedGrammarIds.add(id);
      const isChecked = state.selectedGrammarIds.has(id);
      const card = checkboxEl?.closest('[data-grammar-card]');
      if (card) {
        card.classList.toggle('border-indigo-400', isChecked);
        card.classList.toggle('dark:border-indigo-600', isChecked);
        card.classList.toggle('ring-1', isChecked);
        card.classList.toggle('ring-indigo-300', isChecked);
        card.classList.toggle('dark:ring-indigo-700', isChecked);
        card.classList.toggle('border-slate-200', !isChecked);
        card.classList.toggle('dark:border-slate-800', !isChecked);
      }
      updateGrammarBulkBar();
    }

    function toggleSelectAllGrammar() {
      const filtered = getFilteredGrammarList();
      if (filtered.length === 0) {
        showToast('Không có cấu trúc nào đang hiển thị để chọn.', 'info');
        return;
      }
      const allSelected = filtered.every(g => state.selectedGrammarIds.has(g.id));
      if (allSelected) {
        filtered.forEach(g => state.selectedGrammarIds.delete(g.id));
      } else {
        filtered.forEach(g => state.selectedGrammarIds.add(g.id));
      }
      renderGrammarList();
    }

    function bulkMarkGrammarLearned() {
      if (state.selectedGrammarIds.size === 0) return;
      let updated = 0;
      const now = Date.now();
      const nextReviewTs = now + 3 * 24 * 60 * 60 * 1000;
      state.grammar.forEach(g => {
        if (state.selectedGrammarIds.has(g.id)) {
          g.learned = true;
          g.srsLevel = Math.max(1, Number(g.srsLevel) || 0);
          g.intervalDays = Math.max(3, Number(g.intervalDays) || 0);
          if ((Number(g.nextReviewAt) || 0) <= now) {
            g.nextReviewAt = nextReviewTs;
          }
          g.updatedAt = now;
          updated++;
        }
      });
      state.selectedGrammarIds.clear();
      saveGrammar();
      renderGrammarList();
      showToast(`Đã đánh dấu ${updated} cấu trúc là Đã học!`, 'success');
    }

    function bulkDeleteGrammar() {
      const count = state.selectedGrammarIds.size;
      if (count === 0) return;
      openConfirm('Xóa ngữ pháp hàng loạt', `Bạn có chắc muốn xóa ${count} cấu trúc ngữ pháp đang chọn?`, () => {
        state.grammar = state.grammar.filter(g => !state.selectedGrammarIds.has(g.id));
        state.selectedGrammarIds.forEach(id => {
          if (typeof recordDeletedItem === 'function') recordDeletedItem('grammar', id);
          state.revealedGrammarIds.delete(id);
          state.expandedGrammarExampleIds.delete(id);
        });
        state.selectedGrammarIds.clear();
        saveGrammar();
        renderGrammarList();
        showToast(`Đã xóa ${count} cấu trúc ngữ pháp.`, 'info');
      });
    }

    function clearGrammarSelection() {
      state.selectedGrammarIds.clear();
      renderGrammarList();
    }

    document.addEventListener('DOMContentLoaded', () => {
      const tabGrammar = document.getElementById('tab-grammar');
      if (!tabGrammar) return;

      tabGrammar.addEventListener('change', (e) => {
        const chk = e.target.closest('[data-grammar-action="toggle-select"]');
        if (!chk) return;
        const id = chk.getAttribute('data-grammar-id');
        if (id) toggleSelectGrammar(id, chk);
      });

      tabGrammar.addEventListener('click', (e) => {
        const el = e.target.closest('[data-grammar-action]');
        if (!el) return;
        const action = el.getAttribute('data-grammar-action');
        if (action === 'select-all') toggleSelectAllGrammar();
        else if (action === 'bulk-mark-learned') bulkMarkGrammarLearned();
        else if (action === 'bulk-delete') bulkDeleteGrammar();
        else if (action === 'bulk-clear') clearGrammarSelection();
      });
    });

    function updateGrammarFilterUI() {
      document.querySelectorAll('.grammar-filter-btn').forEach(btn => {
        const active = btn.dataset.grammarFilter === state.grammarFilter;
        btn.className = active
          ? 'grammar-filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
          : 'grammar-filter-btn px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
    }

    function getFilteredGrammarList() {
      const query = normalizeSearchText(document.getElementById('grammar-search')?.value || '');
      return state.grammar.filter(g => {
        if (state.grammarFilter === 'unlearned' && g.learned) return false;
        if (state.grammarFilter === 'learned' && !g.learned) return false;
        if (!query) return true;
        return (
          normalizeSearchText(g.name).includes(query) ||
          normalizeSearchText(g.formula).includes(query) ||
          normalizeSearchText(g.note || '').includes(query)
        );
      });
    }

    function updateGrammarToggleAllFormulasBtn(filtered = null) {
      const btn = document.getElementById('btn-grammar-toggle-all-formulas');
      if (!btn) return;
      const list = filtered || getFilteredGrammarList();
      const allRevealed = list.length > 0 && list.every(g => state.revealedGrammarIds.has(g.id));
      btn.innerHTML = allRevealed
        ? `<i data-lucide="eye-off" class="w-3.5 h-3.5 text-slate-500"></i><span>Ẩn tất cả công thức</span>`
        : `<i data-lucide="eye" class="w-3.5 h-3.5 text-blue-500"></i><span>Hiện tất cả công thức</span>`;
      window.lucide?.createIcons({ root: btn });
    }

    function renderGrammarList() {
      const container = document.getElementById('grammar-list');
      const existingIds = new Set(state.grammar.map(g => g.id));
      state.selectedGrammarIds.forEach(id => {
        if (!existingIds.has(id)) state.selectedGrammarIds.delete(id);
      });

      // Preserve open AI check inputs & feedback boxes across re-renders
      const preservedAIFeedback = new Map();
      const preservedAIInputs = new Map();
      state.expandedGrammarAICheckIds.forEach(id => {
        const fbEl = document.getElementById(`grammar-ai-feedback-${id}`);
        if (fbEl && !fbEl.classList.contains('hidden') && fbEl.innerHTML.trim()) {
          preservedAIFeedback.set(id, { html: fbEl.innerHTML, className: fbEl.className });
        }
        const inpEl = document.getElementById(`grammar-ai-input-${id}`);
        if (inpEl && inpEl.value) {
          preservedAIInputs.set(id, inpEl.value);
        }
      });

      const filtered = getFilteredGrammarList();

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500 dark:text-slate-400">
            ${state.grammar.length === 0 ? 'Chưa có cấu trúc ngữ pháp nào. Hãy thêm cấu trúc đầu tiên ở phía trên!' : 'Không tìm thấy cấu trúc ngữ pháp nào khớp với bộ lọc.'}
          </div>`;
        updateGrammarProgressStats();
        updateGrammarToggleAllFormulasBtn(filtered);
        updateGrammarBulkBar(filtered);
        return;
      }

      container.innerHTML = filtered.map(g => {
        const isRevealed = state.revealedGrammarIds.has(g.id);
        const isChecked = state.selectedGrammarIds.has(g.id);
        const sentences = Array.isArray(g.sentences) ? g.sentences : [];
        const isExamplesExpanded = sentences.length > 0 && state.expandedGrammarExampleIds.has(g.id);
        const isAICheckExpanded = state.expandedGrammarAICheckIds.has(g.id);
        return `
          <div data-grammar-card class="bg-white dark:bg-slate-900 rounded-2xl border ${isChecked ? 'border-indigo-400 dark:border-indigo-600 ring-1 ring-indigo-300 dark:ring-indigo-700' : 'border-slate-200 dark:border-slate-800'} p-5 shadow-sm flex flex-col justify-between gap-4 transition">
            <div class="space-y-2.5">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-start gap-2.5 min-w-0">
                  <input type="checkbox" ${isChecked ? 'checked' : ''} data-grammar-action="toggle-select" data-grammar-id="${escapeHtml(g.id)}" title="Chọn cấu trúc này" class="mt-1 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0" />
                  <h3 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(g.name)}</h3>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button type="button" data-grammar-action="edit" data-grammar-id="${escapeHtml(g.id)}" title="Sửa" class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition">
                    <i data-lucide="pencil" class="w-4 h-4"></i>
                  </button>
                  <button type="button" data-grammar-action="delete" data-grammar-id="${escapeHtml(g.id)}" title="Xóa" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>

              <!-- Formula Reveal Box -->
              <div class="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span data-grammar-formula-text="${escapeHtml(g.id)}" class="font-hanzi text-base font-semibold truncate min-w-0 ${isRevealed ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 select-none blur-sm'}">
                  ${isRevealed ? escapeHtml(g.formula) : '••••••••••••'}
                </span>
                <button type="button" data-grammar-action="reveal" data-grammar-id="${escapeHtml(g.id)}" class="text-xs font-medium text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 shrink-0 whitespace-nowrap py-1">
                  <i data-lucide="${isRevealed ? 'eye-off' : 'eye'}" class="w-3.5 h-3.5"></i>
                  <span>${isRevealed ? 'Ẩn' : 'Xem công thức'}</span>
                </button>
              </div>

              ${g.note ? `<p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(g.note)}</p>` : ''}
            </div>

            <div class="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2 flex-wrap">
                  <button type="button" data-grammar-action="toggle-learned" data-grammar-id="${escapeHtml(g.id)}" title="Đổi trạng thái đã học" class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border transition cursor-pointer whitespace-nowrap ${g.learned ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'}">
                    ${g.learned ? 'Đã học' : 'Chưa học'}
                  </button>
                  ${sentences.length > 0 ? `
                    <button type="button" data-grammar-action="examples" data-grammar-id="${escapeHtml(g.id)}" class="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 transition cursor-pointer whitespace-nowrap">
                      <span>${sentences.length} câu luyện dịch</span>
                      <i data-lucide="${isExamplesExpanded ? 'chevron-up' : 'chevron-down'}" class="w-3.5 h-3.5"></i>
                    </button>
                  ` : `
                    <span class="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">0 câu luyện dịch</span>
                  `}
                </div>
                <div class="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                  <button type="button" data-grammar-action="toggle-ai-check" data-grammar-id="${escapeHtml(g.id)}" class="px-3 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/50 border border-violet-200/80 dark:border-violet-800/70 text-xs font-semibold transition flex items-center gap-1.5">
                    <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                    <span>Đặt câu AI</span>
                  </button>
                  <button type="button" data-grammar-action="practice" data-grammar-id="${escapeHtml(g.id)}" class="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-xs font-semibold transition flex items-center gap-1.5 shrink-0">
                    <i data-lucide="pen-tool" class="w-3.5 h-3.5"></i>
                    <span>Ôn cấu trúc</span>
                  </button>
                </div>
              </div>
              ${isAICheckExpanded ? `
                <div class="p-3 rounded-xl bg-violet-50/60 dark:bg-violet-950/20 border border-violet-200/80 dark:border-violet-800/60 space-y-2 animate-fade-in">
                  <label for="grammar-ai-input-${escapeHtml(g.id)}" class="block text-xs font-semibold text-violet-800 dark:text-violet-300">
                    Tự đặt 1 câu tiếng Trung áp dụng cấu trúc <span class="font-hanzi">${escapeHtml(g.formula)}</span>:
                  </label>
                  <div class="flex flex-col sm:flex-row gap-2">
                    <input id="grammar-ai-input-${escapeHtml(g.id)}" type="text" placeholder="Nhập câu tiếng Trung của bạn..." class="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-hanzi text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
                    <button type="button" id="btn-grammar-ai-check-${escapeHtml(g.id)}" data-grammar-action="ai-check-sentence" data-grammar-id="${escapeHtml(g.id)}" class="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition flex items-center justify-center gap-1.5 shrink-0">
                      <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                      <span>AI Chấm câu</span>
                    </button>
                  </div>
                  <div id="grammar-ai-feedback-${escapeHtml(g.id)}" class="hidden"></div>
                </div>
              ` : ''}
              ${isExamplesExpanded ? `
                <div class="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 animate-fade-in">
                  ${sentences.map((s, idx) => `
                    <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
                      <div class="text-xs text-slate-600 dark:text-slate-300"><span class="font-semibold text-indigo-600 dark:text-indigo-400 mr-1">${idx + 1}.</span>${escapeHtml(s.vi || '')}</div>
                      ${s.zh ? `
                        <div class="flex items-center justify-between gap-2">
                          <span class="font-hanzi text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(s.zh)}</span>
                          <button type="button" data-speak-text="${escapeHtml(s.zh)}" title="Nghe phát âm" class="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition shrink-0">
                            <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
                          </button>
                        </div>
                      ` : ''}
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }).join('');

      preservedAIInputs.forEach((val, id) => {
        const inpEl = document.getElementById(`grammar-ai-input-${id}`);
        if (inpEl) inpEl.value = val;
      });
      preservedAIFeedback.forEach((snap, id) => {
        const fbEl = document.getElementById(`grammar-ai-feedback-${id}`);
        if (fbEl) {
          fbEl.className = snap.className;
          fbEl.innerHTML = snap.html;
        }
      });

      updateGrammarProgressStats();
      updateGrammarToggleAllFormulasBtn(filtered);
      updateGrammarBulkBar(filtered);
      window.lucide?.createIcons({ root: container });
    }

    window.toggleGrammarExamples = function(id) {
      const g = state.grammar.find(item => item.id === id);
      if (!g || !Array.isArray(g.sentences) || g.sentences.length === 0) return;
      if (state.expandedGrammarExampleIds.has(id)) {
        state.expandedGrammarExampleIds.delete(id);
      } else {
        state.expandedGrammarExampleIds.add(id);
      }
      renderGrammarList();
    };

    window.toggleGrammarAICheck = function(id) {
      if (state.expandedGrammarAICheckIds.has(id)) {
        state.expandedGrammarAICheckIds.delete(id);
      } else {
        state.expandedGrammarAICheckIds.add(id);
      }
      renderGrammarList();
      if (state.expandedGrammarAICheckIds.has(id)) {
        document.getElementById(`grammar-ai-input-${id}`)?.focus();
      }
    };

    window.toggleGrammarLearnedById = function(id) {
      const g = state.grammar.find(item => item.id === id);
      if (!g) return;
      const now = Date.now();
      g.learned = !g.learned;
      if (g.learned) {
        g.srsLevel = Math.max(1, Number(g.srsLevel) || 0);
        g.intervalDays = Math.max(3, Number(g.intervalDays) || 0);
        if ((Number(g.nextReviewAt) || 0) <= now) {
          g.nextReviewAt = now + 3 * 24 * 60 * 60 * 1000;
        }
      } else {
        g.srsLevel = 0;
        g.intervalDays = 0;
        g.nextReviewAt = 0;
      }
      g.updatedAt = now;
      saveGrammar();
      renderGrammarList();
      if (state.practice.currentGrammarId === g.id) {
        updatePracticeLearnedBtn(g);
      }
      const select = document.getElementById('practice-select');
      const opt = select ? Array.from(select.options).find(o => o.value === g.id) : null;
      if (opt) {
        opt.textContent = `${g.learned ? '[Đã học]' : '[Chưa học]'} ${g.name}`;
      }
    };

    window.toggleRevealGrammar = function(id) {
      if (state.revealedGrammarIds.has(id)) state.revealedGrammarIds.delete(id);
      else state.revealedGrammarIds.add(id);
      const g = state.grammar.find(item => item.id === id);
      const textEl = document.querySelector(`[data-grammar-formula-text="${id}"]`);
      const btnEl = document.querySelector(`[data-grammar-action="reveal"][data-grammar-id="${id}"]`);
      if (g && textEl && btnEl) {
        const isRevealed = state.revealedGrammarIds.has(id);
        textEl.className = `font-hanzi text-base font-semibold truncate min-w-0 ${isRevealed ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 select-none blur-sm'}`;
        textEl.textContent = isRevealed ? g.formula : '••••••••••••';
        btnEl.innerHTML = `<i data-lucide="${isRevealed ? 'eye-off' : 'eye'}" class="w-3.5 h-3.5"></i><span>${isRevealed ? 'Ẩn' : 'Xem công thức'}</span>`;
        window.lucide?.createIcons({ root: btnEl });
        updateGrammarToggleAllFormulasBtn();
        return;
      }
      renderGrammarList();
    };

    let formGrammarSentences = [];

    function syncGrammarFormSentencesFromDOM() {
      const editor = document.getElementById('grammar-sentences-editor');
      if (!editor) return;
      const rows = editor.querySelectorAll('[data-grammar-sentence-row]');
      formGrammarSentences = Array.from(rows).map(row => ({
        vi: row.querySelector('[data-field="vi"]')?.value || '',
        zh: row.querySelector('[data-field="zh"]')?.value || ''
      }));
    }

    function renderGrammarFormSentences() {
      const editor = document.getElementById('grammar-sentences-editor');
      if (!editor) return;
      if (formGrammarSentences.length === 0) {
        editor.innerHTML = `<div class="text-xs text-slate-400 italic py-1">Chưa có câu mẫu nào. Nhấn "+ Thêm câu mẫu" hoặc dùng "AI điền nhanh".</div>`;
        return;
      }
      editor.innerHTML = formGrammarSentences.map((s, idx) => `
        <div data-grammar-sentence-row="${idx}" class="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-center bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl border border-slate-200 dark:border-slate-700/70">
          <input type="text" data-field="vi" data-idx="${idx}" value="${escapeHtml(s.vi || '')}" placeholder="Nghĩa tiếng Việt..." class="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <input type="text" data-field="zh" data-idx="${idx}" value="${escapeHtml(s.zh || '')}" placeholder="Câu tiếng Trung..." class="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-hanzi text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button type="button" data-remove-sentence="${idx}" title="Xóa câu mẫu" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition justify-self-end sm:justify-self-auto">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </div>
      `).join('');
      window.lucide?.createIcons({ root: editor });
    }

    function handleGrammarSubmit(e) {
      e.preventDefault();
      const id = document.getElementById('grammar-edit-id').value;
      const name = document.getElementById('grammar-name').value.trim();
      const formula = document.getElementById('grammar-formula').value.trim();
      const note = document.getElementById('grammar-note').value.trim();

      if (!name || !formula) {
        showToast('Vui lòng nhập tên cấu trúc và công thức tiếng Trung.', 'error');
        return;
      }

      syncGrammarFormSentencesFromDOM();
      const editedSentences = formGrammarSentences
        .map(s => ({ vi: (s.vi || '').trim(), zh: (s.zh || '').trim() }))
        .filter(s => s.vi && s.zh);

      const nowTs = Date.now();
      if (id) {
        const idx = state.grammar.findIndex(g => g.id === id);
        if (idx !== -1) {
          state.grammar[idx] = {
            ...state.grammar[idx],
            name,
            meaning: name,
            formula,
            note,
            sentences: editedSentences,
            updatedAt: nowTs
          };
          showToast('Đã cập nhật cấu trúc ngữ pháp.', 'success');
        }
        resetGrammarForm();
      } else {
        state.grammar.unshift({
          id: generateId('g'),
          name,
          meaning: name,
          formula,
          note,
          sentences: editedSentences,
          updatedAt: nowTs
        });
        showToast(`Đã lưu cấu trúc "${name}".`, 'success');
        resetGrammarForm();
      }

      saveGrammar();
      renderGrammarList();
    }

    window.editGrammar = function(id) {
      const g = state.grammar.find(item => item.id === id);
      if (!g) return;
      formGrammarSentences = Array.isArray(g.sentences)
        ? g.sentences.map(s => ({ vi: String(s.vi || ''), zh: String(s.zh || '') }))
        : [];
      renderGrammarFormSentences();
      document.getElementById('grammar-edit-id').value = g.id;
      document.getElementById('grammar-name').value = g.name;
      document.getElementById('grammar-formula').value = g.formula;
      document.getElementById('grammar-note').value = g.note || '';

      document.getElementById('grammar-form-title').innerHTML = `<i data-lucide="pencil" class="w-5 h-5 text-amber-500"></i><span>Đang sửa cấu trúc ngữ pháp</span>`;
      document.getElementById('btn-grammar-submit').innerHTML = `<i data-lucide="check" class="w-4 h-4"></i><span>Cập nhật cấu trúc</span>`;
      document.getElementById('btn-grammar-cancel-edit').classList.remove('hidden');
      window.lucide?.createIcons({ root: document.getElementById('form-grammar') });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    function resetGrammarForm() {
      formGrammarSentences = [];
      document.getElementById('form-grammar').reset();
      renderGrammarFormSentences();
      document.getElementById('grammar-edit-id').value = '';
      document.getElementById('grammar-form-title').innerHTML = `<i data-lucide="plus-circle" class="w-5 h-5 text-blue-600 dark:text-blue-400"></i><span>Thêm cấu trúc ngữ pháp tiếng Trung</span>`;
      document.getElementById('btn-grammar-submit').innerHTML = `<i data-lucide="save" class="w-4 h-4"></i><span>Lưu cấu trúc ngữ pháp</span>`;
      document.getElementById('btn-grammar-cancel-edit').classList.add('hidden');
      window.lucide?.createIcons({ root: document.getElementById('form-grammar') });
    }

    window.deleteGrammar = function(id) {
      const g = state.grammar.find(item => item.id === id);
      if (!g) return;
      openConfirm('Xóa ngữ pháp', `Bạn có chắc muốn xóa cấu trúc "${g.name}"?`, () => {
        state.grammar = state.grammar.filter(item => item.id !== id);
        state.selectedGrammarIds.delete(id);
        if (typeof recordDeletedItem === 'function') recordDeletedItem('grammar', id);
        saveGrammar();
        renderGrammarList();
        showToast(`Đã xóa "${g.name}".`, 'info');
      });
    };

    // =========================================================================
    // 8. TAB 4: ÔN TẬP NGỮ PHÁP (GRAMMAR PRACTICE)
    // =========================================================================
    window.practiceGrammarById = function(id) {
      const isSameLoaded = !state.practice.isMixed && state.practice.loadedGrammarId === id && state.practice.currentGrammarId === id;
      state.practice.currentGrammarId = id;
      if (!isSameLoaded) {
        state.practice.isMixed = false;
      }
      switchTab('practice');
    };

    function renderPracticeSelector(options = {}) {
      const select = document.getElementById('practice-select');
      const workspace = document.getElementById('practice-workspace');
      const empty = document.getElementById('practice-empty');

      if (state.grammar.length === 0) {
        workspace.classList.add('hidden');
        empty.classList.remove('hidden');
        select.innerHTML = '<option value="">Chưa có ngữ pháp</option>';
        state.practice.loadedGrammarId = null;
        return;
      }

      empty.classList.add('hidden');
      workspace.classList.remove('hidden');

      select.innerHTML = state.grammar.map(g => {
        const statusTag = g.learned ? '[Đã học]' : '[Chưa học]';
        return `<option value="${g.id}">${statusTag} ${escapeHtml(g.name)}</option>`;
      }).join('');

      if (!state.practice.currentGrammarId || !state.grammar.some(g => g.id === state.practice.currentGrammarId)) {
        state.practice.currentGrammarId = state.grammar[0].id;
      }
      select.value = state.practice.currentGrammarId;

      if (!options.forceReload && state.practice.isMixed && Array.isArray(state.practice.activeSentences) && state.practice.activeSentences.length > 0) {
        return;
      }

      const isSameGrammarActive =
        !state.practice.isMixed &&
        state.practice.loadedGrammarId === state.practice.currentGrammarId &&
        (state.practice.hasUnsavedAI || (Array.isArray(state.practice.activeSentences) && state.practice.activeSentences.length > 0));

      if (!options.forceReload && isSameGrammarActive) {
        const g = state.grammar.find(item => item.id === state.practice.currentGrammarId);
        if (g) {
          document.getElementById('practice-grammar-name').textContent = g.name;
          document.getElementById('practice-grammar-note').textContent = g.note || '';
          updatePracticeLearnedBtn(g);
          updatePracticeSaveAIButton();
        }
        return;
      }

      loadPracticeSession(state.practice.currentGrammarId);
    }

    function updatePracticeLearnedBtn(g) {
      const btn = document.getElementById('btn-practice-toggle-learned');
      const quickBtn = document.getElementById('btn-practice-quick-learned');
      if (btn && g) {
        if (g.learned) {
          btn.className = 'px-3.5 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-sm font-semibold transition flex items-center justify-center gap-1.5 shrink-0';
          btn.innerHTML = `<i data-lucide="check-circle-2" class="w-4 h-4"></i><span>Đã học</span>`;
        } else {
          btn.className = 'px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium transition flex items-center justify-center gap-1.5 shrink-0';
          btn.innerHTML = `<i data-lucide="circle" class="w-4 h-4"></i><span>Chưa học</span>`;
        }
        window.lucide?.createIcons({ root: btn });
      }
      if (quickBtn && g) {
        quickBtn.classList.toggle('hidden', state.practice.isMixed);
        if (g.learned) {
          quickBtn.className = 'px-4 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-semibold transition flex items-center gap-1.5';
          quickBtn.innerHTML = `<i data-lucide="check-circle-2" class="w-4 h-4"></i><span>Cấu trúc này đã thuộc (Bấm để hoàn tác)</span>`;
        } else {
          quickBtn.className = 'px-4 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-xs sm:text-sm font-semibold transition flex items-center gap-1.5';
          quickBtn.innerHTML = `<i data-lucide="check" class="w-4 h-4"></i><span>Đánh dấu cấu trúc này là Đã học</span>`;
        }
        window.lucide?.createIcons({ root: quickBtn });
      }
    }

    function updatePracticeSaveAIButton() {
      const btn = document.getElementById('btn-practice-save-ai');
      if (!btn) return;
      btn.classList.toggle('hidden', !state.practice.hasUnsavedAI);
    }

    function updatePracticeModeUI() {
      document.querySelectorAll('.practice-mode-btn').forEach(btn => {
        const active = btn.dataset.practiceMode === state.practice.practiceMode;
        btn.className = active
          ? 'practice-mode-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm transition'
          : 'practice-mode-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
    }

    function tokenizeChineseSentenceForScramble(zhStr) {
      const raw = String(zhStr || '').trim();
      if (!raw) return [];

      const punctRe = /^[。！？，、；：“”‘’（）().,!?;:'"《》【】\s]+$/;
      let chunks = [];

      if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
        const segmenter = new Intl.Segmenter('zh', { granularity: 'word' });
        for (const seg of segmenter.segment(raw)) {
          const text = seg.segment.trim();
          if (!text || punctRe.test(text)) continue;
          const cleanedSeg = text.replace(/[。！？，、；：“”‘’（）().,!?;:'"《》【】\s]+/g, '');
          if (cleanedSeg) chunks.push(cleanedSeg);
        }
      } else {
        const clauses = raw.split(/[。！？，、；：“”‘’（）().,!?;:'"《》【】\s]+/).filter(Boolean);
        const knownWords = Array.from(new Set(
          state.vocab
            .map(v => String(v.hanzi || '').trim())
            .filter(h => h.length >= 2 && /[\u4e00-\u9fff]/.test(h))
        )).sort((a, b) => b.length - a.length);

        for (const clause of clauses) {
          let i = 0;
          while (i < clause.length) {
            let matchedWord = '';
            for (const w of knownWords) {
              if (clause.startsWith(w, i)) {
                matchedWord = w;
                break;
              }
            }
            if (matchedWord) {
              chunks.push(matchedWord);
              i += matchedWord.length;
            } else {
              const remaining = clause.length - i;
              const step = remaining >= 3 ? 2 : 1;
              chunks.push(clause.slice(i, i + step));
              i += step;
            }
          }
        }
      }

      if (chunks.length <= 1) return chunks;
      let shuffled = shuffleArray(chunks);
      if (shuffled.join('') === chunks.join('') && chunks.length > 1) {
        shuffled = [...chunks.slice(1), chunks[0]];
      }
      return shuffled;
    }

    function initPracticeScrambleStates() {
      state.practice.scrambleStates = state.practice.activeSentences.map(s => ({
        chunks: s?.zh ? tokenizeChineseSentenceForScramble(s.zh) : [],
        selectedIndices: []
      }));
    }

    function renderSingleScrambleBox(idx) {
      const st = state.practice.scrambleStates[idx];
      const ansEl = document.getElementById(`practice-scramble-answer-${idx}`);
      const poolEl = document.getElementById(`practice-scramble-pool-${idx}`);
      if (!st || !ansEl || !poolEl) return;

      const selectedSet = new Set(st.selectedIndices);
      ansEl.innerHTML = st.selectedIndices.length > 0
        ? st.selectedIndices.map((chunkIdx, orderIdx) => `
            <button type="button" data-scramble-remove="${idx}:${orderIdx}" class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-hanzi text-sm font-semibold transition shadow-sm">
              ${escapeHtml(st.chunks[chunkIdx])}
            </button>
          `).join('')
        : `<span class="text-xs text-slate-400 dark:text-slate-500">Bấm các thẻ bên dưới theo đúng thứ tự...</span>`;

      poolEl.innerHTML = st.chunks.map((chunk, chunkIdx) => {
        const isUsed = selectedSet.has(chunkIdx);
        return `
          <button type="button" data-scramble-pick="${idx}:${chunkIdx}" ${isUsed ? 'disabled' : ''}
            class="px-2.5 py-1 rounded-lg border font-hanzi text-sm font-medium transition ${isUsed
              ? 'opacity-30 cursor-not-allowed border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-400'
              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 cursor-pointer'}">
            ${escapeHtml(chunk)}
          </button>
        `;
      }).join('');
    }

    function loadPracticeSession(grammarId, customSentences = null) {
      const g = state.grammar.find(item => item.id === grammarId);
      if (!g) return;
      state.practice.isMixed = false;
      state.practice.mixedItems = [];
      state.practice.currentGrammarId = grammarId;
      state.practice.loadedGrammarId = grammarId;
      state.practice.activeSentences = customSentences
        ? customSentences.slice(0, 5)
        : (g.sentences || []).slice(0, 5);
      if (!customSentences) {
        state.practice.hasUnsavedAI = false;
      }

      document.getElementById('practice-formula-card')?.classList.remove('hidden');
      document.getElementById('btn-practice-ai-refresh')?.classList.remove('hidden');
      document.getElementById('btn-practice-toggle-learned')?.classList.remove('hidden');

      document.getElementById('practice-grammar-name').textContent = g.name;
      document.getElementById('practice-grammar-note').textContent = g.note || '';
      updatePracticeLearnedBtn(g);
      updatePracticeSaveAIButton();

      const formulaInput = document.getElementById('practice-formula-input');
      formulaInput.value = '';
      document.getElementById('practice-formula-feedback').classList.add('hidden');
      document.getElementById('practice-srs-rating-bar')?.classList.remove('hidden');

      renderPracticeSentences();
    }

    function updateGrammarDueBadge() {
      if (typeof getDueGrammarList !== 'function') return;
      const dueCount = getDueGrammarList().length;
      const navBadge = document.getElementById('nav-grammar-due-badge');
      const btnCount = document.getElementById('practice-srs-due-count');
      if (navBadge) {
        navBadge.textContent = String(dueCount);
        navBadge.classList.toggle('hidden', dueCount <= 0);
      }
      if (btnCount) {
        btnCount.textContent = String(dueCount);
      }
    }

    function startGrammarSrsDue() {
      const dueList = typeof getDueGrammarList === 'function' ? getDueGrammarList() : [];
      if (dueList.length === 0) {
        showToast('Tuyệt vời! Hôm nay không còn cấu trúc ngữ pháp nào đến hạn.', 'success');
        return;
      }
      const target = dueList[0];
      const sel = document.getElementById('practice-select');
      if (sel) sel.value = target.id;
      loadPracticeSession(target.id);
      showToast(`Đang ôn cấu trúc đến hạn (${dueList.length} cấu trúc chờ ôn).`, 'info');
    }

    function rateCurrentGrammarSrs(rating) {
      const gId = state.practice.currentGrammarId;
      if (!gId || state.practice.isMixed) return;
      const days = updateGrammarSRS(gId, rating);
      if (typeof incrementDailyReviewCount === 'function') {
        incrementDailyReviewCount();
      }
      const g = state.grammar.find(item => item.id === gId);
      if (g) updatePracticeLearnedBtn(g);
      renderGrammarList();
      document.getElementById('practice-srs-rating-bar')?.classList.add('hidden');
      showToast(`Đã lên lịch ôn lại cấu trúc này sau ${days} ngày (+1 tiến độ ngày)!`, 'success');
    }

    function startMixedGrammarPractice() {
      const withSentences = state.grammar.filter(g => Array.isArray(g.sentences) && g.sentences.length > 0);
      if (withSentences.length === 0) {
        showToast('Chưa có cấu trúc ngữ pháp nào có câu mẫu để ôn hỗn hợp!', 'info');
        return;
      }

      const unlearned = shuffleArray(withSentences.filter(g => !g.learned));
      const learned = shuffleArray(withSentences.filter(g => g.learned));
      const pickedGrammars = [...unlearned, ...learned].slice(0, 5);

      const mixedItems = pickedGrammars.map(g => {
        const sents = g.sentences || [];
        const chosenSent = sents[Math.floor(Math.random() * sents.length)];
        return { grammar: g, sentence: chosenSent };
      });

      state.practice.isMixed = true;
      state.practice.mixedItems = mixedItems;
      state.practice.loadedGrammarId = null;
      state.practice.activeSentences = mixedItems.map(m => m.sentence);
      state.practice.hasUnsavedAI = false;

      document.getElementById('practice-empty')?.classList.add('hidden');
      document.getElementById('practice-workspace')?.classList.remove('hidden');
      document.getElementById('practice-formula-card')?.classList.add('hidden');
      document.getElementById('btn-practice-ai-refresh')?.classList.add('hidden');
      document.getElementById('btn-practice-save-ai')?.classList.add('hidden');
      document.getElementById('btn-practice-toggle-learned')?.classList.add('hidden');
      document.getElementById('btn-practice-quick-learned')?.classList.add('hidden');
      document.getElementById('practice-srs-rating-bar')?.classList.add('hidden');

      renderPracticeSentences();
      showToast(`Đã tạo bài ôn hỗn hợp ${mixedItems.length} cấu trúc ngữ pháp!`, 'success');
    }

    function findMatchingVocabForSentence(viText) {
      const lowerVi = String(viText || '').toLowerCase().trim();
      if (!lowerVi || state.vocab.length === 0) return [];

      const matched = [];
      const seenIds = new Set();

      for (const v of state.vocab) {
        if (matched.length >= 6) break;
        if (!v?.hanzi || !v?.meaning || seenIds.has(v.id)) continue;

        const meaningParts = String(v.meaning)
          .split(/[,;/]/)
          .map(part => part
            .replace(/\([^)]*\)/g, '')
            .replace(/（[^）]*）/g, '')
            .trim()
            .toLowerCase()
            .replace(/\s+/g, ' '))
          .filter(p => p.length >= 2);

        const isMatch = meaningParts.some(phrase => {
          if (!lowerVi.includes(phrase)) return false;
          const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const regex = new RegExp(`(?:^|[^\\p{L}\\p{N}_])${escaped}(?=$|[^\\p{L}\\p{N}_])`, 'iu');
          return regex.test(lowerVi);
        });

        if (isMatch) {
          seenIds.add(v.id);
          matched.push(v);
        }
      }
      return matched;
    }

    function renderPracticeSentences() {
      if (typeof stopActivePronunciationRecording === 'function') stopActivePronunciationRecording(true);
      const container = document.getElementById('practice-sentences-list');
      const list = state.practice.activeSentences;

      if (list.length === 0) {
        container.innerHTML = `
          <div class="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
            <p class="text-sm text-slate-600 dark:text-slate-300">Cấu trúc này chưa có câu tiếng Việt mẫu.</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">Hãy bấm nút <strong>"AI đổi bộ 5 câu mới"</strong> ở góc trên để tạo ngay 5 câu luyện dịch!</p>
          </div>`;
        return;
      }

      container.innerHTML = list.map((s, idx) => {
        const matchedVocab = findMatchingVocabForSentence(s.vi);
        const mixedEntry = state.practice.isMixed ? state.practice.mixedItems[idx] : null;
        const mixedHintHtml = mixedEntry
          ? `<div class="flex flex-wrap items-center gap-2">
              <button type="button" data-mixed-hint-idx="${idx}" class="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-800 transition">Gợi ý cấu trúc</button>
              <span id="mixed-hint-text-${idx}" class="hidden text-xs font-medium text-indigo-700 dark:text-indigo-300">${escapeHtml(mixedEntry.grammar.name)} (<span class="font-hanzi font-bold">${escapeHtml(mixedEntry.grammar.formula)}</span>)</span>
            </div>`
          : '';
        const hintsHtml = matchedVocab.length > 0
          ? `<div class="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Gợi ý từ đã lưu:</span>
              ${matchedVocab.map(v => `<button type="button" data-insert-idx="${idx}" data-insert-hanzi="${escapeHtml(v.hanzi)}" title="Bấm để chèn vào ô dịch" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-800 transition cursor-pointer"><strong class="font-hanzi">${escapeHtml(v.hanzi)}</strong>${v.pinyin ? `<span class="opacity-80">(${escapeHtml(v.pinyin)})</span>` : ''}</button>`).join('')}
            </div>`
          : '';
        return `
        <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2.5">
          <div class="flex items-start gap-2.5">
            <span class="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">${idx + 1}</span>
            <p class="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100">${escapeHtml(s.vi)}</p>
          </div>
          ${mixedHintHtml}
          ${state.practice.practiceMode === 'scramble' && s.zh ? `
            <div class="space-y-2">
              <div id="practice-scramble-answer-${idx}" class="min-h-[44px] p-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 flex flex-wrap items-center gap-1.5"></div>
              <div id="practice-scramble-pool-${idx}" class="flex flex-wrap items-center gap-1.5"></div>
            </div>
          ` : `
            <input type="text" data-sent-idx="${idx}" placeholder="${state.practice.practiceMode === 'scramble' ? 'Câu này chưa có đáp án mẫu để ghép, hãy tự gõ tiếng Trung...' : 'Nhập câu dịch tiếng Trung của bạn...'}" class="practice-sent-input w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-hanzi text-base focus:outline-none focus:ring-2 focus:ring-blue-500" />
            ${hintsHtml}
          `}
          <div class="space-y-2 pt-0.5">
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" data-practice-quick-check="${idx}" class="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition inline-flex items-center gap-1.5 shrink-0">
                <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>
                <span>Kiểm tra nhanh</span>
              </button>
              <button type="button" data-practice-ai-check="${idx}" class="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition inline-flex items-center gap-1.5 shrink-0">
                <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                <span>AI chấm &amp; sửa lỗi</span>
              </button>
              ${s.zh ? `
                <button type="button" data-practice-toggle-ref="${idx}" class="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold transition inline-flex items-center gap-1.5 shrink-0">
                  <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                  <span>Đáp án gợi ý</span>
                </button>
              ` : ''}
              <button type="button" data-practice-mic-idx="${idx}" title="Thu âm giọng đọc câu tiếng Trung để AI chấm thanh điệu &amp; phát âm" class="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-800 text-xs font-semibold transition inline-flex items-center gap-1.5 shrink-0">
                <i data-lucide="mic" class="w-3.5 h-3.5"></i>
                <span>Luyện phát âm</span>
              </button>
              ${s.zh ? `
                <button type="button" data-speak-text="${escapeHtml(s.zh)}" title="Nghe câu mẫu tiếng Trung" class="px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-200/80 dark:border-blue-800/70 text-xs font-medium transition inline-flex items-center gap-1 shrink-0">
                  <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
                  <span>Nghe mẫu</span>
                </button>
              ` : ''}
            </div>
            ${s.zh ? `
              <div id="practice-sent-ref-${idx}" class="hidden rounded-xl p-2.5 bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/70 text-xs sm:text-sm">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div class="flex items-center gap-1.5 flex-wrap min-w-0">
                    <span class="text-indigo-700 dark:text-indigo-300 font-semibold">Đáp án gợi ý:</span>
                    <strong class="font-hanzi text-base text-slate-900 dark:text-white">${escapeHtml(s.zh)}</strong>
                  </div>
                  <button type="button" data-speak-text="${escapeHtml(s.zh)}" title="Nghe đáp án gợi ý" class="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition shrink-0">
                    <i data-lucide="volume-2" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>
            ` : ''}
            <div id="practice-speech-fb-${idx}" class="hidden"></div>
          </div>
          <div id="practice-sent-fb-${idx}" class="hidden rounded-xl p-3 text-xs sm:text-sm space-y-1"></div>
        </div>`;
      }).join('');

      if (state.practice.practiceMode === 'scramble') {
        initPracticeScrambleStates();
        list.forEach((s, idx) => {
          if (s.zh) renderSingleScrambleBox(idx);
        });
      }
      window.lucide?.createIcons({ root: container });
    }

    function getPracticeUserAnswer(idx) {
      const ref = state.practice.activeSentences[idx];
      if (!ref) return '';
      if (state.practice.practiceMode === 'scramble' && ref.zh) {
        const st = state.practice.scrambleStates[idx];
        return st ? st.selectedIndices.map(i => st.chunks[i]).join('').trim() : '';
      }
      const inp = document.querySelector(`.practice-sent-input[data-sent-idx="${idx}"]`);
      return inp ? inp.value.trim() : '';
    }

    function checkPracticeFormulaLocally(forceShow = false) {
      if (state.practice.isMixed) return;
      const g = state.grammar.find(item => item.id === state.practice.currentGrammarId);
      if (!g) return;
      const formulaInput = document.getElementById('practice-formula-input');
      const formulaFb = document.getElementById('practice-formula-feedback');
      if (!formulaInput || !formulaFb) return;
      const userFormula = formulaInput.value.trim();
      if (!userFormula && !forceShow) return;

      formulaFb.classList.remove('hidden');
      const normUser = normalizeChinese(userFormula);
      const normTarget = normalizeChinese(g.formula);
      const formulaOk = normUser.length > 0 && normUser === normTarget;

      if (formulaOk) {
        formulaFb.className = 'rounded-xl p-3.5 text-sm bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200';
        formulaFb.innerHTML = `<strong>Chính xác!</strong> Công thức chuẩn: <span class="font-hanzi font-bold text-base ml-1">${escapeHtml(g.formula)}</span>`;
      } else {
        formulaFb.className = 'rounded-xl p-3.5 text-sm bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200';
        formulaFb.innerHTML = `<strong>Công thức đã lưu:</strong> <span class="font-hanzi font-bold text-base ml-1">${escapeHtml(g.formula)}</span>`;
      }
    }

    function togglePracticeSentenceRef(idx) {
      const refBox = document.getElementById(`practice-sent-ref-${idx}`);
      if (!refBox) return;
      refBox.classList.toggle('hidden');
      window.lucide?.createIcons({ root: refBox });
    }

    function checkPracticeSentenceQuick(idx) {
      const isMixed = state.practice.isMixed;
      const ref = state.practice.activeSentences[idx];
      const targetGrammar = isMixed
        ? state.practice.mixedItems[idx]?.grammar
        : state.grammar.find(item => item.id === state.practice.currentGrammarId);
      const fbEl = document.getElementById(`practice-sent-fb-${idx}`);
      if (!ref || !fbEl) return;

      checkPracticeFormulaLocally(false);
      if (!isMixed && targetGrammar) {
        document.getElementById('practice-srs-rating-bar')?.classList.remove('hidden');
      }

      const mixedLabel = isMixed && targetGrammar
        ? `<div class="text-xs font-semibold text-indigo-700 dark:text-indigo-300">Cấu trúc: ${escapeHtml(targetGrammar.name)} (<span class="font-hanzi">${escapeHtml(targetGrammar.formula)}</span>)</div>`
        : '';

      const answer = getPracticeUserAnswer(idx);
      if (!answer) {
        fbEl.classList.remove('hidden');
        fbEl.className = 'rounded-xl p-3 text-xs sm:text-sm bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 space-y-1';
        fbEl.innerHTML = `${mixedLabel}<div><em>${state.practice.practiceMode === 'scramble' && ref.zh ? 'Bạn chưa ghép câu này.' : 'Bạn chưa nhập câu này.'}</em> ${ref.zh ? `<span class="inline-flex items-center gap-1.5 flex-wrap">Đáp án tham khảo: <strong class="font-hanzi text-slate-900 dark:text-white">${escapeHtml(ref.zh)}</strong><button type="button" data-speak-text="${escapeHtml(ref.zh)}" title="Nghe phát âm" class="p-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"><i data-lucide="volume-2" class="w-4 h-4"></i></button></span>` : ''}</div>`;
        window.lucide?.createIcons({ root: fbEl });
        return;
      }

      if (state.practice.practiceMode === 'scramble' && ref.zh && normalizeChinese(answer) === normalizeChinese(ref.zh)) {
        fbEl.classList.remove('hidden');
        fbEl.className = 'rounded-xl p-3 text-xs sm:text-sm bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 space-y-1';
        fbEl.innerHTML = `${mixedLabel}<div class="font-semibold flex items-center gap-1.5"><i data-lucide="check-circle" class="w-4 h-4 text-emerald-600"></i><span>Chính xác!</span></div><div class="flex items-center gap-1.5 flex-wrap"><span class="font-hanzi font-semibold text-base">${escapeHtml(ref.zh)}</span><button type="button" data-speak-text="${escapeHtml(ref.zh)}" title="Nghe phát âm" class="p-1 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition"><i data-lucide="volume-2" class="w-4 h-4"></i></button></div>`;
        window.lucide?.createIcons({ root: fbEl });
        return;
      }

      const item = {
        index: idx,
        vi: ref.vi,
        userZh: answer,
        refZh: ref.zh || '',
        grammarName: targetGrammar?.name || '',
        grammarFormula: targetGrammar?.formula || ''
      };
      if (isMixed) {
        gradeMixedPracticeLocally([item]);
      } else {
        gradePracticeLocally(targetGrammar, [item]);
      }
    }

    async function checkPracticeSentenceAI(idx, btn) {
      const isMixed = state.practice.isMixed;
      const ref = state.practice.activeSentences[idx];
      const targetGrammar = isMixed
        ? state.practice.mixedItems[idx]?.grammar
        : state.grammar.find(item => item.id === state.practice.currentGrammarId);
      const fbEl = document.getElementById(`practice-sent-fb-${idx}`);
      if (!ref || !fbEl) return;

      checkPracticeFormulaLocally(false);
      if (!isMixed && targetGrammar) {
        document.getElementById('practice-srs-rating-bar')?.classList.remove('hidden');
      }

      const answer = getPracticeUserAnswer(idx);
      if (!answer) {
        showToast(state.practice.practiceMode === 'scramble' && ref.zh ? 'Vui lòng ghép câu trước khi nhờ AI chấm.' : 'Vui lòng nhập câu dịch của bạn trước khi nhờ AI chấm.', 'info');
        return;
      }

      if (!hasBackendConfig()) {
        checkPracticeSentenceQuick(idx);
        showToast('Chưa cấu hình Backend Cloud Run — đã chuyển sang Kiểm tra nhanh cục bộ.', 'info');
        return;
      }

      const originalHtml = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>AI đang chấm...</span>`;
        window.lucide?.createIcons({ root: btn });
      }

      try {
        const grammarLabel = targetGrammar ? `"${targetGrammar.title || targetGrammar.name}" (${targetGrammar.formula})` : 'cấu trúc ngữ pháp tiếng Trung';
        const prompt = `Hãy chấm điểm 1 câu dịch Việt -> Trung của học viên cho cấu trúc ngữ pháp: ${grammarLabel}.
Kiểm tra: ngữ pháp đúng, có sử dụng đúng cấu trúc mục tiêu, diễn đạt tự nhiên.
Dữ liệu câu cần chấm:
${JSON.stringify({ vi: ref.vi, userZh: answer, refZh: ref.zh || '', grammarName: targetGrammar?.name || '', grammarFormula: targetGrammar?.formula || '' }, null, 2)}

Chỉ trả về duy nhất 1 JSON object hợp lệ gồm:
- passed: true nếu câu đúng và tự nhiên theo cấu trúc mục tiêu, false nếu cần sửa (boolean)
- correctedZh: câu tiếng Trung chuẩn nhất (giữ nguyên nếu học viên đã dịch đúng)
- pinyin: phiên âm Pinyin có dấu thanh của correctedZh
- feedbackVi: giải thích chi tiết bằng tiếng Việt về lỗi ngữ pháp/từ vựng (nếu có) và cách sửa.
Không thêm markdown \`\`\`json hay văn bản ngoài lề.`;

        const res = await callAIJSON(
          'Bạn là giáo viên tiếng Trung tận tâm, chấm bài dịch chính xác và giải thích rõ ràng bằng tiếng Việt. Luôn trả về JSON hợp lệ.',
          prompt,
          { tier: 'deep', maxOutputTokens: 4096, timeoutMs: 30000 }
        );

        const item = Array.isArray(res) ? res[0] : res;
        if (!item || typeof item !== 'object') {
          throw new Error('Dữ liệu chấm bài từ AI không hợp lệ.');
        }

        fbEl.classList.remove('hidden');
        const mixedHeader = isMixed && targetGrammar
          ? `<div class="text-xs font-semibold text-indigo-700 dark:text-indigo-300">Cấu trúc: ${escapeHtml(targetGrammar.name)} (<span class="font-hanzi">${escapeHtml(targetGrammar.formula)}</span>)</div>`
          : '';
        if (item.passed) {
          fbEl.className = 'rounded-xl p-3 text-xs sm:text-sm bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 space-y-1';
          fbEl.innerHTML = `
            ${mixedHeader}
            <div class="font-semibold flex items-center gap-1.5"><i data-lucide="check-circle" class="w-4 h-4 text-emerald-600"></i><span>Đạt • Dịch rất tốt!</span></div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-hanzi font-semibold text-base">${escapeHtml(item.correctedZh || answer)}</span>
              <button type="button" data-speak-text="${escapeHtml(item.correctedZh || answer)}" title="Nghe phát âm" class="p-1 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition"><i data-lucide="volume-2" class="w-4 h-4"></i></button>
              ${item.pinyin ? `<span class="text-xs opacity-80">(${escapeHtml(item.pinyin)})</span>` : ''}
            </div>
            <div class="text-xs opacity-90">${escapeHtml(item.feedbackVi || '')}</div>
          `;
        } else {
          fbEl.className = 'rounded-xl p-3 text-xs sm:text-sm bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 space-y-1';
          fbEl.innerHTML = `
            ${mixedHeader}
            <div class="font-semibold flex items-center gap-1.5"><i data-lucide="alert-triangle" class="w-4 h-4 text-rose-600"></i><span>Cần chỉnh sửa</span></div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <span>Gợi ý chuẩn:</span>
              <span class="font-hanzi font-semibold text-base">${escapeHtml(item.correctedZh || ref.zh || '')}</span>
              ${(item.correctedZh || ref.zh) ? `<button type="button" data-speak-text="${escapeHtml(item.correctedZh || ref.zh)}" title="Nghe phát âm" class="p-1 rounded-lg text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition"><i data-lucide="volume-2" class="w-4 h-4"></i></button>` : ''}
              ${item.pinyin ? `<span class="text-xs opacity-80">(${escapeHtml(item.pinyin)})</span>` : ''}
            </div>
            <div class="text-xs opacity-90">${escapeHtml(item.feedbackVi || '')}</div>
          `;
        }
        window.lucide?.createIcons({ root: fbEl });
      } catch (err) {
        checkPracticeSentenceQuick(idx);
        showToast(`Không kết nối được AI (${err.message || 'Offline'}) — đã chấm nhanh cục bộ.`, 'info');
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = originalHtml;
          window.lucide?.createIcons({ root: btn });
        }
      }
    }

    function gradeMixedPracticeLocally(filledItems) {
      filledItems.forEach(item => {
        const entry = state.practice.mixedItems[item.index];
        if (!entry) return;
        gradePracticeLocally(entry.grammar, [item]);
        const fbEl = document.getElementById(`practice-sent-fb-${item.index}`);
        if (fbEl) {
          const header = `<div class="text-xs font-semibold text-indigo-700 dark:text-indigo-300">Cấu trúc: ${escapeHtml(entry.grammar.name)} (<span class="font-hanzi">${escapeHtml(entry.grammar.formula)}</span>)</div>`;
          fbEl.innerHTML = header + fbEl.innerHTML;
        }
      });
      window.lucide?.createIcons({ root: document.getElementById('practice-sentences-list') });
    }

    function extractFormulaKeywords(formula) {
      const cleaned = String(formula || '')
        .replace(/\b(Adj|Adv|NP|VP|N|V|S|O|A|B|C)\b/g, ' ')
        .replace(/[.…·/+\-()（）~～]/g, ' ');
      const chunks = cleaned.match(/[\u4e00-\u9fff]+/g) || [];
      return Array.from(new Set(chunks.filter(Boolean)));
    }

    function computeChineseCharSimilarity(a, b) {
      const normA = normalizeChinese(a);
      const normB = normalizeChinese(b);
      if (!normA || !normB) return 0;
      if (normA === normB) return 1;
      const charsA = Array.from(normA);
      const charsB = Array.from(normB);
      const lcsLen = computeChineseLCSLength(charsA, charsB);
      return lcsLen / Math.max(charsA.length, charsB.length);
    }

    function gradePracticeLocally(grammarItem, filledItems) {
      const keywords = extractFormulaKeywords(grammarItem?.formula || '');

      filledItems.forEach(item => {
        const fbEl = document.getElementById(`practice-sent-fb-${item.index}`);
        if (!fbEl) return;
        fbEl.classList.remove('hidden');

        const normUser = normalizeChinese(item.userZh);
        const missingKeywords = keywords.filter(kw => !normUser.includes(normalizeChinese(kw)));
        const hasFormula = keywords.length === 0 || missingKeywords.length === 0;
        const sim = item.refZh ? computeChineseCharSimilarity(item.userZh, item.refZh) : (hasFormula ? 0.7 : 0.3);
        const passed = hasFormula && (item.refZh ? sim >= 0.55 : normUser.length >= 2);
        const simPct = Math.round(sim * 100);

        const formulaNote = keywords.length > 0
          ? (hasFormula
            ? `Có chứa từ khóa cấu trúc (${keywords.join(' / ')}).`
            : `Thiếu từ khóa cấu trúc: ${missingKeywords.join(', ')}.`)
          : 'Đã kiểm tra độ dài câu.';

        if (passed) {
          fbEl.className = 'rounded-xl p-3 text-xs sm:text-sm bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 space-y-1';
          fbEl.innerHTML = `
            <div class="font-semibold flex items-center gap-1.5"><i data-lucide="check-circle" class="w-4 h-4 text-emerald-600"></i><span>Chấm nhanh cục bộ: Khớp cấu trúc${item.refZh ? ` (${simPct}% tương đồng)` : ''}</span></div>
            <div class="text-xs opacity-90">${escapeHtml(formulaNote)}</div>
            ${item.refZh ? `<div class="flex items-center gap-1.5 flex-wrap"><span>Tham khảo:</span><strong class="font-hanzi text-base">${escapeHtml(item.refZh)}</strong><button type="button" data-speak-text="${escapeHtml(item.refZh)}" title="Nghe phát âm" class="p-1 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition"><i data-lucide="volume-2" class="w-4 h-4"></i></button></div>` : ''}
          `;
        } else {
          fbEl.className = 'rounded-xl p-3 text-xs sm:text-sm bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 space-y-1';
          fbEl.innerHTML = `
            <div class="font-semibold flex items-center gap-1.5"><i data-lucide="alert-triangle" class="w-4 h-4 text-amber-600"></i><span>Chấm nhanh cục bộ: Cần đối chiếu thêm${item.refZh ? ` (${simPct}% tương đồng)` : ''}</span></div>
            <div class="text-xs opacity-90">${escapeHtml(formulaNote)}</div>
            ${item.refZh ? `<div class="flex items-center gap-1.5 flex-wrap"><span>Đáp án tham khảo:</span><strong class="font-hanzi text-base">${escapeHtml(item.refZh)}</strong><button type="button" data-speak-text="${escapeHtml(item.refZh)}" title="Nghe phát âm" class="p-1 rounded-lg text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition"><i data-lucide="volume-2" class="w-4 h-4"></i></button></div>` : ''}
          `;
        }
      });
      window.lucide?.createIcons({ root: document.getElementById('practice-sentences-list') });
    }

    // =========================================================================
    // 9. EXPORT / IMPORT JSON BACKUP
    // =========================================================================
