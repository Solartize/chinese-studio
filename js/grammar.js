import {
  state,
  generateId,
  normalizeChinese,
  normalizeSearchText,
  escapeHtml,
  saveGrammar,
  incrementUnbackedChanges,
  showToast,
  openConfirm,
  speakChinese
} from './storage.js';
import {
  getApiKey,
  callOpenRouterFreeJSON,
  generateSentencesWithOpenRouter
} from './ai.js';

export function updateGrammarFilterUI() {
  document.querySelectorAll('.grammar-filter-btn').forEach(btn => {
    const active = btn.dataset.grammarFilter === state.grammarFilter;
    btn.className = active
      ? 'grammar-filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
      : 'grammar-filter-btn px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
}

export function renderGrammarList() {
  const container = document.getElementById('grammar-list');
  if (!container) return;
  const query = normalizeSearchText(document.getElementById('grammar-search')?.value || '');

  const filtered = state.grammar.filter(g => {
    if (state.grammarFilter === 'unlearned' && g.learned) return false;
    if (state.grammarFilter === 'learned' && !g.learned) return false;
    if (!query) return true;
    return (
      normalizeSearchText(g.name).includes(query) ||
      normalizeSearchText(g.formula).includes(query) ||
      normalizeSearchText(g.note || '').includes(query)
    );
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500 dark:text-slate-400">
        ${state.grammar.length === 0 ? 'Chưa có cấu trúc ngữ pháp nào. Hãy thêm cấu trúc đầu tiên ở phía trên!' : 'Không tìm thấy cấu trúc ngữ pháp nào khớp với bộ lọc.'}
      </div>`;
    return;
  }

  container.innerHTML = filtered.map(g => {
    const isRevealed = state.revealedGrammarIds.has(g.id);
    const sentences = Array.isArray(g.sentences) ? g.sentences : [];
    const isExamplesExpanded = sentences.length > 0 && state.expandedGrammarExampleIds.has(g.id);
    const pCount = Number(g.practiceCount) || 0;
    const lastDateStr = g.lastPracticedAt ? new Date(g.lastPracticedAt).toLocaleDateString('vi-VN') : '';

    return `
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-4">
        <div class="space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <h3 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(g.name)}</h3>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-action="edit" data-id="${escapeHtml(g.id)}" title="Sửa" class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition">
                <i data-lucide="pencil" class="w-4 h-4"></i>
              </button>
              <button type="button" data-action="delete" data-id="${escapeHtml(g.id)}" title="Xóa" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <span class="font-hanzi text-base font-semibold ${isRevealed ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 select-none blur-sm'}">
              ${isRevealed ? escapeHtml(g.formula) : '••••••••••••'}
            </span>
            <button type="button" data-action="reveal" data-id="${escapeHtml(g.id)}" class="text-xs font-medium text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 shrink-0">
              <i data-lucide="${isRevealed ? 'eye-off' : 'eye'}" class="w-3.5 h-3.5"></i>
              <span>${isRevealed ? 'Ẩn' : 'Xem công thức'}</span>
            </button>
          </div>

          ${g.note ? `<p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(g.note)}</p>` : ''}
          ${pCount > 0 ? `<p class="text-[11px] text-slate-400 dark:text-slate-500">Đã luyện: <strong>${pCount}</strong> lần${lastDateStr ? ` • Gần nhất: ${escapeHtml(lastDateStr)}` : ''}</p>` : ''}
        </div>

        <div class="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 flex-wrap">
              <button type="button" data-action="toggle-learned" data-id="${escapeHtml(g.id)}" title="Đổi trạng thái đã học" class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border transition cursor-pointer ${g.learned ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'}">
                ${g.learned ? 'Đã học' : 'Chưa học'}
              </button>
              ${sentences.length > 0 ? `
                <button type="button" data-action="toggle-examples" data-id="${escapeHtml(g.id)}" class="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 transition cursor-pointer">
                  <span>${sentences.length} câu luyện dịch</span>
                  <i data-lucide="${isExamplesExpanded ? 'chevron-up' : 'chevron-down'}" class="w-3.5 h-3.5"></i>
                </button>
              ` : `
                <span class="text-xs text-slate-500 dark:text-slate-400">0 câu luyện dịch</span>
              `}
            </div>
            <button type="button" data-action="practice" data-id="${escapeHtml(g.id)}" class="px-3.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-xs font-semibold transition flex items-center gap-1.5 shrink-0">
              <i data-lucide="pen-tool" class="w-3.5 h-3.5"></i>
              <span>Ôn cấu trúc này</span>
            </button>
          </div>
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
  if (window.lucide) window.lucide.createIcons({ root: container });
}

let switchTabHandler = null;
export function registerTabSwitcher(fn) {
  switchTabHandler = fn;
}

export function handleGrammarListClick(e) {
  const speakBtn = e.target.closest('[data-speak-text]');
  if (speakBtn) {
    const text = speakBtn.getAttribute('data-speak-text');
    if (text) speakChinese(text);
    return;
  }

  const btn = e.target.closest('[data-action][data-id]');
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === 'edit') editGrammar(id);
  else if (action === 'delete') deleteGrammar(id);
  else if (action === 'reveal') toggleRevealGrammar(id);
  else if (action === 'toggle-learned') toggleGrammarLearnedById(id);
  else if (action === 'toggle-examples') toggleGrammarExamples(id);
  else if (action === 'practice') practiceGrammarById(id);
}

let pendingGrammarAISentences = null;

export async function handleGrammarAIFill() {
  const formulaInput = document.getElementById('grammar-formula');
  const formula = formulaInput?.value.trim() || '';
  if (!formula) {
    showToast('Vui lòng nhập công thức tổng quát tiếng Trung trước khi dùng AI điền nhanh.', 'info');
    formulaInput?.focus();
    return;
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    showToast('Bạn chưa nhập OpenRouter API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để cài đặt Key.', 'error');
    return;
  }

  const btn = document.getElementById('btn-grammar-ai-fill');
  const originalHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<i data-lucide="loader-2" class="w-3 h-3 animate-spin"></i><span>Đang điền...</span>`;
  if (window.lucide) window.lucide.createIcons({ root: btn });

  try {
    const systemPrompt = 'Bạn là giáo viên tiếng Trung giàu kinh nghiệm. Chỉ trả về đúng 1 JSON object hợp lệ, không markdown, không giải thích thêm.';
    const userPrompt = `Phân tích cấu trúc ngữ pháp tiếng Trung "${formula}" và trả về JSON với đúng cấu trúc sau:
{
  "name": "tên hoặc ý nghĩa cấu trúc ngắn gọn bằng tiếng Việt (VD: Vừa... vừa...)",
  "note": "ghi chú cách dùng ngắn gọn, dễ hiểu bằng tiếng Việt",
  "sentences": [
    { "vi": "câu tiếng Việt 1", "zh": "câu tiếng Trung 1 dùng đúng cấu trúc" },
    { "vi": "câu tiếng Việt 2", "zh": "câu tiếng Trung 2 dùng đúng cấu trúc" },
    { "vi": "câu tiếng Việt 3", "zh": "câu tiếng Trung 3 dùng đúng cấu trúc" },
    { "vi": "câu tiếng Việt 4", "zh": "câu tiếng Trung 4 dùng đúng cấu trúc" },
    { "vi": "câu tiếng Việt 5", "zh": "câu tiếng Trung 5 dùng đúng cấu trúc" }
  ]
}`;

    const res = await callOpenRouterFreeJSON(systemPrompt, userPrompt, apiKey);
    if (res?.name) document.getElementById('grammar-name').value = String(res.name).trim();
    if (res?.note) document.getElementById('grammar-note').value = String(res.note).trim();

    const rawSentences = Array.isArray(res?.sentences) ? res.sentences : [];
    pendingGrammarAISentences = rawSentences
      .filter(s => s && s.vi && s.zh)
      .slice(0, 5)
      .map(s => ({ vi: String(s.vi).trim(), zh: String(s.zh).trim() }));

    showToast(`AI đã điền thông tin và tạo ${pendingGrammarAISentences.length} câu mẫu. Hãy bấm Lưu để lưu lại!`, 'success');
  } catch (err) {
    showToast(`Lỗi AI điền nhanh ngữ pháp: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalHtml;
    if (window.lucide) window.lucide.createIcons({ root: btn });
  }
}

export function handleGrammarSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('grammar-edit-id').value;
  const name = document.getElementById('grammar-name').value.trim();
  const formula = document.getElementById('grammar-formula').value.trim();
  const note = document.getElementById('grammar-note').value.trim();

  if (!name || !formula) return;

  const aiSentences = Array.isArray(pendingGrammarAISentences) && pendingGrammarAISentences.length > 0
    ? pendingGrammarAISentences
    : null;

  if (id) {
    const idx = state.grammar.findIndex(g => g.id === id);
    if (idx !== -1) {
      state.grammar[idx] = {
        ...state.grammar[idx],
        name,
        formula,
        note,
        ...(aiSentences ? { sentences: aiSentences } : {})
      };
      showToast('Đã cập nhật cấu trúc ngữ pháp.', 'success');
    }
    resetGrammarForm();
  } else {
    state.grammar.unshift(normalizeGrammarItem({
      id: generateId('g'),
      name,
      formula,
      note,
      sentences: aiSentences || []
    }));
    showToast(`Đã lưu cấu trúc "${name}".`, 'success');
    resetGrammarForm();
  }

  saveGrammar();
  incrementUnbackedChanges(1);
  renderGrammarList();
}

export function editGrammar(id) {
  const g = state.grammar.find(item => item.id === id);
  if (!g) return;
  pendingGrammarAISentences = null;
  document.getElementById('grammar-edit-id').value = g.id;
  document.getElementById('grammar-name').value = g.name;
  document.getElementById('grammar-formula').value = g.formula;
  document.getElementById('grammar-note').value = g.note || '';
  document.getElementById('grammar-form-title').innerHTML = `<i data-lucide="pencil" class="w-5 h-5 text-amber-500"></i><span>Đang sửa cấu trúc ngữ pháp</span>`;
  document.getElementById('btn-grammar-submit').innerHTML = `<i data-lucide="check" class="w-4 h-4"></i><span>Cập nhật cấu trúc</span>`;
  document.getElementById('btn-grammar-cancel-edit').classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons({ root: document.getElementById('form-grammar')?.parentElement });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function resetGrammarForm() {
  pendingGrammarAISentences = null;
  document.getElementById('form-grammar')?.reset();
  document.getElementById('grammar-edit-id').value = '';
  document.getElementById('grammar-form-title').innerHTML = `<i data-lucide="plus-circle" class="w-5 h-5 text-blue-600 dark:text-blue-400"></i><span>Thêm cấu trúc ngữ pháp tiếng Trung</span>`;
  document.getElementById('btn-grammar-submit').innerHTML = `<i data-lucide="save" class="w-4 h-4"></i><span>Lưu cấu trúc ngữ pháp</span>`;
  document.getElementById('btn-grammar-cancel-edit')?.classList.add('hidden');
  if (window.lucide) window.lucide.createIcons({ root: document.getElementById('form-grammar')?.parentElement });
}

export function deleteGrammar(id) {
  const g = state.grammar.find(item => item.id === id);
  if (!g) return;
  openConfirm('Xóa ngữ pháp', `Bạn có chắc muốn xóa cấu trúc "${g.name}"?`, () => {
    state.grammar = state.grammar.filter(item => item.id !== id);
    saveGrammar();
    incrementUnbackedChanges(1);
    renderGrammarList();
    showToast(`Đã xóa "${g.name}".`, 'info');
  });
}

function toggleRevealGrammar(id) {
  if (state.revealedGrammarIds.has(id)) state.revealedGrammarIds.delete(id);
  else state.revealedGrammarIds.add(id);
  renderGrammarList();
}

function toggleGrammarExamples(id) {
  if (state.expandedGrammarExampleIds.has(id)) state.expandedGrammarExampleIds.delete(id);
  else state.expandedGrammarExampleIds.add(id);
  renderGrammarList();
}

function toggleGrammarLearnedById(id) {
  const g = state.grammar.find(item => item.id === id);
  if (!g) return;
  g.learned = !g.learned;
  saveGrammar();
  renderGrammarList();
  showToast(g.learned ? `Đã đánh dấu "${g.name}" là Đã học!` : `Đã chuyển "${g.name}" về Chưa học.`, 'success');
}

function practiceGrammarById(id) {
  state.practice.currentGrammarId = id;
  if (typeof switchTabHandler === 'function') switchTabHandler('practice');
}

// =========================================================================
// TAB 4: ÔN TẬP NGỮ PHÁP
// =========================================================================
export function renderPracticeSelector() {
  const select = document.getElementById('practice-select');
  const emptyEl = document.getElementById('practice-empty');
  const workspaceEl = document.getElementById('practice-workspace');
  if (!select || !emptyEl || !workspaceEl) return;

  if (state.grammar.length === 0) {
    emptyEl.classList.remove('hidden');
    workspaceEl.classList.add('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  workspaceEl.classList.remove('hidden');

  select.innerHTML = state.grammar.map(g =>
    `<option value="${escapeHtml(g.id)}">${g.learned ? '[Đã học] ' : '[Chưa học] '}${escapeHtml(g.name)}</option>`
  ).join('');

  if (!state.practice.currentGrammarId || !state.grammar.some(g => g.id === state.practice.currentGrammarId)) {
    state.practice.currentGrammarId = state.grammar[0].id;
  }
  select.value = state.practice.currentGrammarId;
  loadPracticeSession(state.practice.currentGrammarId);
}

export function updatePracticeLearnedBtn(g) {
  const btn = document.getElementById('btn-practice-toggle-learned');
  if (!btn || !g) return;
  if (g.learned) {
    btn.className = 'px-3.5 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-sm font-semibold transition flex items-center justify-center gap-1.5 shrink-0';
    btn.innerHTML = `<i data-lucide="check-circle-2" class="w-4 h-4"></i><span>Đã học</span>`;
  } else {
    btn.className = 'px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium transition flex items-center justify-center gap-1.5 shrink-0';
    btn.innerHTML = `<i data-lucide="circle" class="w-4 h-4"></i><span>Chưa học</span>`;
  }
  if (window.lucide) window.lucide.createIcons({ root: btn });
}

export function updatePracticeSaveAIButton() {
  const btn = document.getElementById('btn-practice-save-ai');
  if (!btn) return;
  btn.classList.toggle('hidden', !state.practice.hasUnsavedAI);
}

function findVocabHintsForSentence(sent) {
  const zh = String(sent?.zh || '');
  const viNorm = normalizeSearchText(sent?.vi || '');
  const matched = [];
  for (const v of state.vocab) {
    if (!v.hanzi) continue;
    if (zh && zh.includes(v.hanzi)) {
      matched.push(v);
    } else if (v.meaning) {
      const mFirst = normalizeSearchText(v.meaning.split(/[,;]/)[0] || '');
      if (mFirst.length >= 2 && viNorm.includes(mFirst)) matched.push(v);
    }
    if (matched.length >= 2) break;
  }
  return matched;
}

export function loadPracticeSession(grammarId, customSentences = null) {
  const g = state.grammar.find(item => item.id === grammarId);
  if (!g) return;
  state.practice.currentGrammarId = grammarId;
  state.practice.activeSentences = customSentences
    ? customSentences.slice(0, 5)
    : (g.sentences || []).slice(0, 5);
  if (!customSentences) {
    state.practice.hasUnsavedAI = false;
  }

  document.getElementById('practice-grammar-name').textContent = g.name;
  document.getElementById('practice-grammar-note').textContent = g.note || '';
  updatePracticeLearnedBtn(g);
  updatePracticeSaveAIButton();

  document.getElementById('practice-formula-input').value = '';
  document.getElementById('practice-formula-feedback').classList.add('hidden');

  renderPracticeSentences();
}

export function renderPracticeSentences() {
  const container = document.getElementById('practice-sentences-list');
  const list = state.practice.activeSentences;
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = `
      <div class="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
        <p class="text-sm text-slate-600 dark:text-slate-300">Cấu trúc này chưa có câu tiếng Việt mẫu.</p>
        <p class="text-xs text-slate-500 dark:text-slate-400">Hãy bấm nút <strong>"AI đổi bộ 5 câu mới"</strong> ở góc trên để tạo ngay 5 câu luyện dịch!</p>
      </div>`;
    return;
  }

  container.innerHTML = list.map((s, idx) => {
    const hints = findVocabHintsForSentence(s);
    const hintText = hints.length > 0
      ? hints.map(v => `${v.hanzi}${v.pinyin ? ` (${v.pinyin})` : ''} – ${v.meaning}`).join(' • ')
      : (s.zh ? `Tham khảo từ trong câu: ${s.zh.slice(0, 4)}...` : 'Chưa có từ gợi ý trong kho từ vựng.');
    return `
      <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2.5">
        <div class="flex items-start gap-2.5">
          <span class="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">${idx + 1}</span>
          <p class="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100">${escapeHtml(s.vi)}</p>
        </div>
        <input type="text" data-sent-idx="${idx}" placeholder="Nhập câu dịch tiếng Trung của bạn..." class="practice-sent-input w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-hanzi text-base focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" data-practice-hint="${idx}" class="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-200 dark:border-amber-800 transition inline-flex items-center gap-1">
            <i data-lucide="lightbulb" class="w-3 h-3"></i>
            <span>Gợi ý từ vựng</span>
          </button>
          <span id="practice-hint-box-${idx}" class="hidden text-xs text-slate-600 dark:text-slate-300 font-medium">${escapeHtml(hintText)}</span>
        </div>
        <div id="practice-sent-fb-${idx}" class="hidden rounded-xl p-3 text-xs sm:text-sm space-y-1"></div>
      </div>
    `;
  }).join('');
  if (window.lucide) window.lucide.createIcons({ root: container });
}

export async function handlePracticeAIRefresh() {
  const g = state.grammar.find(item => item.id === state.practice.currentGrammarId);
  if (!g) return;

  const key = getApiKey();
  if (!key) {
    showToast('Bạn chưa nhập OpenRouter API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để nhập Key.', 'error');
    return;
  }

  const btn = document.getElementById('btn-practice-ai-refresh');
  const originalHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>AI đang tạo 5 câu mới...</span>`;
  if (window.lucide) window.lucide.createIcons({ root: btn });

  try {
    const aiSentences = await generateSentencesWithOpenRouter(g, key);
    state.practice.activeSentences = aiSentences;
    state.practice.hasUnsavedAI = true;
    updatePracticeSaveAIButton();
    renderPracticeSentences();
    showToast(`AI đã tạo bộ ${aiSentences.length} câu luyện dịch mới!`, 'success');
  } catch (err) {
    showToast(`Lỗi OpenRouter API: ${err.message || 'Không thể tạo câu mới'}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalHtml;
    if (window.lucide) window.lucide.createIcons({ root: btn });
  }
}

export function handleSavePracticeAISentences() {
  const g = state.grammar.find(item => item.id === state.practice.currentGrammarId);
  if (!g || !Array.isArray(state.practice.activeSentences) || state.practice.activeSentences.length === 0) return;

  g.sentences = state.practice.activeSentences.map(s => ({
    vi: String(s.vi || '').trim(),
    zh: String(s.zh || '').trim()
  })).filter(s => s.vi);

  state.practice.hasUnsavedAI = false;
  saveGrammar();
  updatePracticeSaveAIButton();
  renderGrammarList();
  showToast(`Đã lưu ${g.sentences.length} câu mới vào cấu trúc "${g.name}"!`, 'success');
}

export async function handlePracticeCheck() {
  const g = state.grammar.find(item => item.id === state.practice.currentGrammarId);
  if (!g) return;

  const userFormula = document.getElementById('practice-formula-input').value.trim();
  const formulaFb = document.getElementById('practice-formula-feedback');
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

  const inputs = Array.from(document.querySelectorAll('.practice-sent-input'));
  const filledItems = [];
  inputs.forEach((inp, idx) => {
    const answer = inp.value.trim();
    const ref = state.practice.activeSentences[idx];
    const fbEl = document.getElementById(`practice-sent-fb-${idx}`);
    if (!fbEl || !ref) return;
    if (!answer) {
      fbEl.classList.remove('hidden');
      fbEl.className = 'rounded-xl p-3 text-xs sm:text-sm bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
      fbEl.innerHTML = `<em>Bạn chưa nhập câu này.</em> ${ref.zh ? `<span class="inline-flex items-center gap-1.5 flex-wrap">Đáp án tham khảo: <strong class="font-hanzi text-slate-900 dark:text-white">${escapeHtml(ref.zh)}</strong><button type="button" data-speak-text="${escapeHtml(ref.zh)}" title="Nghe phát âm" class="p-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"><i data-lucide="volume-2" class="w-4 h-4"></i></button></span>` : ''}`;
    } else {
      filledItems.push({ index: idx, vi: ref.vi, userZh: answer, refZh: ref.zh || '' });
    }
  });

  const sentListEl = document.getElementById('practice-sentences-list');
  if (window.lucide && sentListEl) window.lucide.createIcons({ root: sentListEl });
  if (filledItems.length === 0) return;

  const key = getApiKey();
  if (!key) {
    showToast('Bạn chưa nhập OpenRouter API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để AI chấm bài.', 'error');
    return;
  }

  const btn = document.getElementById('btn-practice-check');
  const originalHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>AI đang chấm bài...</span>`;
  if (window.lucide) window.lucide.createIcons({ root: btn });

  try {
    const prompt = `Hãy chấm điểm các câu dịch Việt -> Trung của học viên cho cấu trúc ngữ pháp: "${g.name}" (${g.formula}).
Kiểm tra: ngữ pháp đúng, có sử dụng đúng cấu trúc mục tiêu, diễn đạt tự nhiên.
Danh sách câu cần chấm:
${JSON.stringify(filledItems, null, 2)}

Chỉ trả về duy nhất mảng JSON đúng theo index của từng câu, với mỗi phần tử gồm:
- index: số thứ tự (integer)
- passed: true nếu câu đúng và tự nhiên, false nếu cần sửa (boolean)
- correctedZh: câu tiếng Trung chuẩn nhất (giữ nguyên nếu học viên đã dịch đúng)
- pinyin: phiên âm Pinyin có dấu thanh của correctedZh
- feedbackVi: giải thích chi tiết bằng tiếng Việt về lỗi ngữ pháp/từ vựng (nếu có) và cách sửa.
Không thêm markdown \`\`\`json hay văn bản ngoài lề.`;

    const grades = await callOpenRouterFreeJSON(
      'Bạn là giáo viên tiếng Trung tận tâm, chấm bài dịch chính xác và giải thích rõ ràng bằng tiếng Việt. Luôn trả về JSON hợp lệ.',
      prompt,
      key,
      15000
    );

    if (!Array.isArray(grades)) {
      throw new Error('Dữ liệu chấm bài từ AI không hợp lệ.');
    }

    let passedCount = 0;
    grades.forEach(item => {
      if (item.passed) passedCount++;
      const fbEl = document.getElementById(`practice-sent-fb-${item.index}`);
      if (!fbEl) return;
      fbEl.classList.remove('hidden');
      if (item.passed) {
        fbEl.className = 'rounded-xl p-3 text-xs sm:text-sm bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 space-y-1';
        fbEl.innerHTML = `
          <div class="font-semibold flex items-center gap-1.5"><i data-lucide="check-circle" class="w-4 h-4 text-emerald-600"></i><span>Đạt • Dịch rất tốt!</span></div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-hanzi font-semibold text-base">${escapeHtml(item.correctedZh || '')}</span>
            <button type="button" data-speak-text="${escapeHtml(item.correctedZh || '')}" title="Nghe phát âm" class="p-1 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition"><i data-lucide="volume-2" class="w-4 h-4"></i></button>
            <span class="text-xs opacity-80">(${escapeHtml(item.pinyin || '')})</span>
          </div>
          <div class="text-xs opacity-90">${escapeHtml(item.feedbackVi || '')}</div>
        `;
      } else {
        fbEl.className = 'rounded-xl p-3 text-xs sm:text-sm bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 space-y-1';
        fbEl.innerHTML = `
          <div class="font-semibold flex items-center gap-1.5"><i data-lucide="alert-triangle" class="w-4 h-4 text-rose-600"></i><span>Cần chỉnh sửa</span></div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <span>Gợi ý chuẩn:</span>
            <span class="font-hanzi font-semibold text-base">${escapeHtml(item.correctedZh || '')}</span>
            <button type="button" data-speak-text="${escapeHtml(item.correctedZh || '')}" title="Nghe phát âm" class="p-1 rounded-lg text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition"><i data-lucide="volume-2" class="w-4 h-4"></i></button>
            <span class="text-xs opacity-80">(${escapeHtml(item.pinyin || '')})</span>
          </div>
          <div class="text-xs opacity-90">${escapeHtml(item.feedbackVi || '')}</div>
        `;
      }
    });

    // Lưu lịch sử luyện tập & tự động đánh dấu Đã học khi đạt >= 4/5 câu
    g.practiceCount = (Number(g.practiceCount) || 0) + 1;
    g.lastPracticedAt = Date.now();
    if (passedCount >= 4 && !g.learned) {
      g.learned = true;
      updatePracticeLearnedBtn(g);
      showToast(`Tuyệt vời (${passedCount}/${filledItems.length})! Đã tự động đánh dấu "${g.name}" là Đã học.`, 'success');
    }
    saveGrammar();
    renderGrammarList();
    if (window.lucide && sentListEl) window.lucide.createIcons({ root: sentListEl });
  } catch (err) {
    showToast(`Lỗi OpenRouter API: ${err.message || 'Không thể chấm bài bằng AI'}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalHtml;
    if (window.lucide) window.lucide.createIcons({ root: btn });
  }
}
