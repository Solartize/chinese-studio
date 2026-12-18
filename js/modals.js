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
  `;
})();
