// ==================== MODULE: DYNAMIC MODALS TEMPLATES ====================
// Tách các modal phụ ít dùng khỏi index.html để giữ HTML gọn nhẹ và dễ bảo trì
(function injectSecondaryModals() {
  const root = document.getElementById('dynamic-modals-root');
  if (!root || root.dataset.injected === '1') return;
  root.dataset.injected = '1';
  root.innerHTML = `
    <!-- ==================== TOPIC MANAGEMENT MODAL ==================== -->
    <div id="topic-modal" class="hidden fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl space-y-4 animate-fade-in">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <i data-lucide="folder-plus" class="w-5 h-5"></i>
            </div>
            <div>
              <h3 class="font-semibold text-slate-900 dark:text-white">Quản lý Chủ đề Từ vựng</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Thêm hoặc xóa chủ đề để phân loại và lọc khi ôn tập</p>
            </div>
          </div>
          <button id="btn-topic-modal-close" type="button" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <div class="flex items-center gap-2">
          <input id="new-topic-input" type="text" placeholder="Nhập tên chủ đề mới (VD: Du lịch)..." class="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <button id="btn-add-topic" type="button" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition shrink-0">Thêm</button>
        </div>

        <div id="topic-list" class="max-h-60 overflow-y-auto space-y-2 pr-1"></div>

        <div class="flex justify-end pt-1">
          <button id="btn-topic-modal-done" type="button" class="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition">Đóng</button>
        </div>
      </div>
    </div>

    <!-- ==================== QUICK ISSUE REPORT MODAL ==================== -->
    <div id="report-issue-modal" class="hidden fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl space-y-4 animate-fade-in">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <i data-lucide="bug" class="w-5 h-5"></i>
            </div>
            <div>
              <h3 class="font-semibold text-slate-900 dark:text-white">Báo lỗi nhanh</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Ghi nhanh lỗi nội dung hoặc hiển thị để xử lý sau</p>
            </div>
          </div>
          <button id="btn-report-issue-close" type="button" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <form id="form-report-issue" class="space-y-3.5">
          <div>
            <label for="report-issue-context" class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Ngữ cảnh hiện tại</label>
            <input id="report-issue-context" type="text" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs sm:text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div>
            <label for="report-issue-message" class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Nội dung lỗi cần sửa <span class="text-rose-500">*</span></label>
            <textarea id="report-issue-message" rows="4" required placeholder="Sai nghĩa, lỗi công thức, lỗi hiển thị..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
          </div>

          <div class="flex items-center justify-end gap-2 pt-1">
            <button id="btn-report-issue-cancel" type="button" class="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition">Hủy</button>
            <button id="btn-report-issue-submit" type="submit" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-sm transition flex items-center gap-1.5">
              <i data-lucide="send" class="w-4 h-4"></i>
              <span>Gửi</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
})();

let isSubmittingReportIssue = false;

function collectCurrentReportContext() {
  const tabLabels = {
    vocab: 'Kho Từ Vựng',
    quiz: 'Ôn Tập Hán Tự',
    grammar: 'Kho Ngữ Pháp',
    practice: 'Ôn Tập Ngữ Pháp'
  };
  const activeTab = typeof state !== 'undefined' && state?.activeTab ? state.activeTab : 'vocab';
  const parts = [tabLabels[activeTab] || activeTab];

  // Nếu đang mở modal chi tiết Hán tự
  const detailModal = document.getElementById('vocab-detail-modal');
  if (detailModal && !detailModal.classList.contains('hidden') && typeof detailCurrentVocabId !== 'undefined' && detailCurrentVocabId) {
    const item = state?.vocab?.find(v => v.id === detailCurrentVocabId);
    if (item) parts.push(`Chi tiết: ${item.hanzi} (${item.meaning || ''})`);
  }

  if (activeTab === 'vocab') {
    const hsk = document.getElementById('vocab-filter-hsk')?.value;
    const lesson = document.getElementById('vocab-filter-lesson')?.value;
    const topic = (document.getElementById('vocab-filter-topic')?.value || '').trim();
    if (hsk && hsk !== 'all') parts.push(hsk);
    if (lesson && lesson !== 'all') parts.push(`Bài ${lesson}`);
    if (topic) parts.push(`Chủ đề: ${topic}`);
  } else if (activeTab === 'quiz') {
    const fmtLabels = {
      choice: 'Trắc nghiệm',
      typing: 'Tự luận',
      cloze: 'Điền khuyết',
      flashcard: 'Flashcard',
      handwriting: 'Luyện viết tay',
      dictation: 'Nghe chép',
      deep: 'Luyện sâu (3 tầng)'
    };
    const fmt = state?.quizFormat || 'choice';
    parts.push(fmtLabels[fmt] || fmt);

    if (typeof deepState !== 'undefined' && deepState?.active) {
      parts.push(`Tầng ${deepState.stage}`);
      const curDeep = deepState.stage === 1
        ? deepState.stage1Current?.vocab
        : deepState.stage === 2
          ? deepState.stage2Queue?.[deepState.stage2Index]
          : null;
      if (curDeep?.hanzi) parts.push(`Từ: ${curDeep.hanzi}`);
    } else if (state?.quiz?.active) {
      const q = state.quiz.questions?.[state.quiz.currentIndex];
      if (q?.hanzi) parts.push(`Từ: ${q.hanzi}`);
    } else if (typeof hwQueue !== 'undefined' && Array.isArray(hwQueue) && typeof hwIndex === 'number') {
      const hwArea = document.getElementById('hw-mode-area');
      if (hwArea && !hwArea.classList.contains('hidden') && hwQueue[hwIndex]?.hanzi) {
        parts.push(`Từ: ${hwQueue[hwIndex].hanzi}`);
      }
    }
    if (state?.quizHskFilter && state.quizHskFilter !== 'all') parts.push(state.quizHskFilter);
    if (state?.quizLessonFilter && state.quizLessonFilter !== 'all') parts.push(`Bài ${state.quizLessonFilter}`);
    if (state?.quizTopicFilter && state.quizTopicFilter !== 'all' && state.quizTopicFilter !== '__none__') {
      parts.push(`Chủ đề: ${state.quizTopicFilter}`);
    }
  } else if (activeTab === 'practice') {
    if (state?.practice?.isMixed) {
      parts.push('Ôn hỗn hợp 5 cấu trúc');
    } else if (state?.practice?.currentGrammarId) {
      const g = state?.grammar?.find(item => item.id === state.practice.currentGrammarId);
      if (g) parts.push(`${g.name || ''}${g.formula ? ` (${g.formula})` : ''}`);
    }
  } else if (activeTab === 'grammar') {
    const q = (document.getElementById('grammar-search')?.value || '').trim();
    if (q) parts.push(`Tìm: ${q}`);
  }

  return parts.filter(Boolean).join(' • ');
}

function openReportIssueModal() {
  const modal = document.getElementById('report-issue-modal');
  if (!modal) return;
  const ctxInput = document.getElementById('report-issue-context');
  if (ctxInput) ctxInput.value = collectCurrentReportContext();
  modal.classList.remove('hidden');
  window.lucide?.createIcons({ root: modal });
  setTimeout(() => document.getElementById('report-issue-message')?.focus(), 50);
}

function closeReportIssueModal() {
  document.getElementById('report-issue-modal')?.classList.add('hidden');
}

async function submitReportIssue(e) {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  if (isSubmittingReportIssue) return;

  const msgEl = document.getElementById('report-issue-message');
  const ctxEl = document.getElementById('report-issue-context');
  const submitBtn = document.getElementById('btn-report-issue-submit');

  const message = (msgEl?.value || '').trim();
  const context = (ctxEl?.value || '').trim() || collectCurrentReportContext();
  if (!message) {
    showToast?.('Vui lòng nhập nội dung lỗi cần báo.', 'info');
    msgEl?.focus();
    return;
  }

  if (typeof hasBackendConfig !== 'function' || !hasBackendConfig()) {
    showToast?.('Chưa cấu hình URL Backend hoặc Mã PIN cá nhân! Vui lòng mở mục "Đồng bộ" để thiết lập.', 'error');
    return;
  }

  const url = typeof getBackendUrl === 'function' ? getBackendUrl() : '';
  const pin = typeof getBackendPin === 'function' ? getBackendPin() : '';
  if (!url || !pin) {
    showToast?.('Chưa cấu hình URL Backend hoặc Mã PIN cá nhân! Vui lòng mở mục "Đồng bộ" để thiết lập.', 'error');
    return;
  }

  isSubmittingReportIssue = true;
  const origHtml = submitBtn ? submitBtn.innerHTML : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Đang gửi...</span>`;
    window.lucide?.createIcons({ root: submitBtn });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch(`${url}/api/report-issue`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-app-pin': pin
      },
      body: JSON.stringify({
        app: 'Chinese Studio',
        context,
        message,
        pageUrl: typeof window !== 'undefined' && window.location ? window.location.href : ''
      }),
      signal: controller.signal
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const detail = typeof errData?.error === 'string'
        ? errData.error
        : (errData?.error?.message || errData?.message || `HTTP ${res.status}`);
      if (res.status === 401 || res.status === 403) {
        throw new Error('Sai mã PIN cá nhân. Hãy kiểm tra lại trong mục Đồng bộ.');
      }
      throw new Error(detail);
    }

    if (msgEl) msgEl.value = '';
    closeReportIssueModal();
    showToast?.('Đã gửi báo lỗi lên Discord!', 'success');
  } catch (err) {
    const errText = err?.name === 'AbortError'
      ? 'Quá thời gian chờ kết nối tới Backend.'
      : (err?.message || 'Không thể kết nối tới Backend.');
    showToast?.(`Gửi báo lỗi thất bại: ${errText}`, 'error');
  } finally {
    clearTimeout(timeoutId);
    isSubmittingReportIssue = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origHtml;
      window.lucide?.createIcons({ root: submitBtn });
    }
  }
}
