// ==================== MODULE: DYNAMIC MODALS TEMPLATES ====================
// Tách các modal phụ ít dùng khỏi index.html để giữ HTML gọn nhẹ và dễ bảo trì
(function injectSecondaryModals() {
  const root = document.getElementById('dynamic-modals-root');
  if (!root || root.dataset.injected === '1') return;
  root.dataset.injected = '1';
  root.innerHTML = `
    <!-- ==================== STARTER PACKS MODAL (OFFLINE HSK 1-3) ==================== -->
    <div id="starter-packs-modal" class="hidden fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-xl w-full p-6 shadow-xl space-y-4 animate-fade-in max-h-[90vh] flex flex-col">
        <div class="flex items-start justify-between gap-3 shrink-0">
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <i data-lucide="package-plus" class="w-5 h-5"></i>
            </div>
            <div>
              <h3 class="font-semibold text-slate-900 dark:text-white">Gói Khởi đầu HSK 1–3 (Offline)</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Nạp nhanh bộ từ vựng &amp; ngữ pháp chuẩn hóa kèm câu ví dụ mà không cần kết nối AI. Các mục đã có sẽ được bỏ qua tự động.</p>
            </div>
          </div>
          <button id="btn-starter-close" type="button" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>
        <div id="starter-packs-list" class="flex-1 overflow-y-auto space-y-3"></div>
        <div class="flex justify-end pt-1 shrink-0">
          <button id="btn-starter-done" type="button" class="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition">Đóng</button>
        </div>
      </div>
    </div>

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

    <!-- ==================== QUICK JSON IMPORT / GENERATOR MODAL ==================== -->
    <div id="quick-json-modal" class="hidden fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl animate-fade-in overflow-hidden">
        <div class="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-900/40 text-teal-600 dark:text-teal-300 flex items-center justify-center shrink-0">
              <i data-lucide="file-json" class="w-5 h-5"></i>
            </div>
            <div class="min-w-0">
              <h3 class="font-bold text-slate-900 dark:text-white text-sm sm:text-base truncate">Import / Tạo JSON nhanh (data/vocab.json)</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 truncate">Dán danh sách thô (-, | hoặc Tab) để parse sang JSON chuẩn &amp; xem trước</p>
            </div>
          </div>
          <button id="btn-quick-json-close" type="button" title="Đóng" class="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <div class="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <select id="quick-json-default-hsk" class="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500">
                <option value="">HSK mặc định (tùy chọn)</option>
                <option value="HSK 1">HSK 1</option>
                <option value="HSK 2">HSK 2</option>
                <option value="HSK 3">HSK 3</option>
                <option value="HSK 4">HSK 4</option>
                <option value="HSK 5">HSK 5</option>
                <option value="HSK 6">HSK 6</option>
              </select>
              <input id="quick-json-default-topic" type="text" list="topics-datalist" placeholder="Chủ đề mặc định..." class="w-36 sm:w-44 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500" />
            </div>
            <div class="flex items-center gap-1.5">
              <button id="btn-quick-json-sample" type="button" class="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition">
                Dán mẫu thử
              </button>
              <button id="btn-quick-json-clear" type="button" class="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-900/20 text-slate-500 hover:text-rose-600 text-xs font-medium transition">
                Xóa trống
              </button>
            </div>
          </div>

          <div class="space-y-1.5">
            <label for="quick-json-input" class="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Mỗi dòng 1 từ — Hỗ trợ <code class="font-mono">Hán - Pinyin - Nghĩa</code>, <code class="font-mono">Hán | Pinyin | Nghĩa | Loại từ | HSK | Ghi chú</code> hoặc dán từ Excel/Sheets (Tab):
            </label>
            <textarea id="quick-json-input" rows="5" placeholder="Ví dụ:&#10;坚持 - jiānchí - kiên trì&#10;经验 | jīngyàn | kinh nghiệm | Danh từ | HSK 3 | 工作经验&#10;提高	tígāo	nâng cao" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500"></textarea>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-800">
                Hợp lệ: <strong id="quick-json-valid-count">0</strong>
              </span>
              <span class="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 font-semibold border border-amber-200 dark:border-amber-800">
                Trùng kho: <strong id="quick-json-dup-count">0</strong>
              </span>
              <span class="px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 font-semibold border border-rose-200 dark:border-rose-800">
                Lỗi dòng: <strong id="quick-json-err-count">0</strong>
              </span>
            </div>
            <button id="btn-quick-json-toggle-raw" type="button" class="text-xs font-medium text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1">
              <i data-lucide="code-2" class="w-3.5 h-3.5"></i>
              <span>Xem mã JSON</span>
            </button>
          </div>

          <pre id="quick-json-raw-preview" class="hidden max-h-40 overflow-auto p-3 rounded-xl bg-slate-900 text-emerald-300 text-xs font-mono border border-slate-700"></pre>

          <div class="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div class="overflow-x-auto max-h-56 overflow-y-auto">
              <table class="w-full text-left text-xs border-collapse">
                <thead class="bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 sticky top-0">
                  <tr>
                    <th class="px-3 py-2 font-semibold w-8">#</th>
                    <th class="px-3 py-2 font-semibold">Hán tự</th>
                    <th class="px-3 py-2 font-semibold">Pinyin</th>
                    <th class="px-3 py-2 font-semibold">Nghĩa tiếng Việt</th>
                    <th class="px-3 py-2 font-semibold hidden sm:table-cell">Phân loại</th>
                    <th class="px-3 py-2 font-semibold text-right">Trạng thái</th>
                  </tr>
                </thead>
                <tbody id="quick-json-preview-body" class="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                  <tr>
                    <td colspan="6" class="px-3 py-6 text-center text-slate-400 dark:text-slate-500">Dán danh sách từ vựng ở khung trên để xem trước...</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button id="btn-quick-json-cancel" type="button" class="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            Đóng
          </button>
          <div class="flex flex-wrap items-center gap-2">
            <button id="btn-quick-json-copy" type="button" class="px-3.5 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white text-xs sm:text-sm font-semibold transition flex items-center gap-1.5">
              <i data-lucide="copy" class="w-4 h-4"></i>
              <span>Copy JSON</span>
            </button>
            <button id="btn-quick-json-download" type="button" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition flex items-center gap-1.5">
              <i data-lucide="download" class="w-4 h-4"></i>
              <span>Tải vocab.json</span>
            </button>
            <button id="btn-quick-json-load-local" type="button" class="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition flex items-center gap-1.5">
              <i data-lucide="zap" class="w-4 h-4"></i>
              <span>Nạp tạm vào trình duyệt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
})();
