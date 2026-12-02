import {
  state,
  generateId,
  normalizePosLabel,
  normalizeHskValue,
  normalizeLessonValue,
  normalizeVocabItem,
  normalizeGrammarItem,
  normalizeChinese,
  normalizeSearchText,
  escapeHtml,
  saveTopics,
  saveVocab,
  saveGrammar,
  incrementUnbackedChanges,
  resetBackupReminder,
  showToast,
  openConfirm,
  speakChinese
} from './storage.js';
import { getApiKey, callOpenRouterFreeJSON } from './ai.js';
import {
  updateQuizDeckInfoUI,
  updateWrongQuizButtonUI,
  updateSrsDueButtonUI,
  toggleVocabLearned
} from './quiz.js';

let renderGrammarListHandler = null;
let renderPracticeSelectorHandler = null;
export function registerGrammarRenderers(renderListFn, renderPracticeFn) {
  renderGrammarListHandler = renderListFn;
  renderPracticeSelectorHandler = renderPracticeFn;
}

export function renderTopicSelects() {
  const formSelect = document.getElementById('vocab-topic');
  const bulkSelect = document.getElementById('bulk-assign-topic-select');
  const quizSelect = document.getElementById('quiz-filter-topic');

  if (formSelect) {
    const prev = formSelect.value;
    formSelect.innerHTML = `<option value="">-- Không chọn --</option>` +
      state.topics.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
    if (prev && state.topics.includes(prev)) formSelect.value = prev;
  }

  if (bulkSelect) {
    bulkSelect.innerHTML = `<option value="">-- Bỏ chủ đề --</option>` +
      state.topics.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
  }

  if (quizSelect) {
    const prevQuiz = state.quizTopicFilter;
    quizSelect.innerHTML = `<option value="all">Tất cả</option>` +
      state.topics.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
    if (prevQuiz === 'all' || state.topics.includes(prevQuiz)) {
      quizSelect.value = prevQuiz;
    } else {
      quizSelect.value = 'all';
      state.quizTopicFilter = 'all';
    }
  }
}

export function renderLessonSelects() {
  const vocabHsk = document.getElementById('vocab-filter-hsk')?.value || 'all';
  const vocabLessonEl = document.getElementById('vocab-filter-lesson');
  if (vocabLessonEl) {
    const prev = vocabLessonEl.value || 'all';
    const lessons = Array.from(new Set(
      state.vocab
        .filter(v => vocabHsk === 'all' || (v.hsk || '') === vocabHsk)
        .map(v => normalizeLessonValue(v.lesson || ''))
        .filter(Boolean)
    )).sort((a, b) => {
      const na = Number(a);
      const nb = Number(b);
      if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
      return a.localeCompare(b, 'vi');
    });
    vocabLessonEl.innerHTML = `<option value="all">Tất cả Bài</option>` +
      lessons.map(l => `<option value="${escapeHtml(l)}">Bài ${escapeHtml(l)}</option>`).join('');
    vocabLessonEl.value = (prev === 'all' || lessons.includes(prev)) ? prev : 'all';
  }

  const quizHsk = state.quizHskFilter || 'all';
  const quizLessonEl = document.getElementById('quiz-filter-lesson');
  if (quizLessonEl) {
    const prevQ = state.quizLessonFilter || 'all';
    const lessons = Array.from(new Set(
      state.vocab
        .filter(v => quizHsk === 'all' || (v.hsk || '') === quizHsk)
        .map(v => normalizeLessonValue(v.lesson || ''))
        .filter(Boolean)
    )).sort((a, b) => {
      const na = Number(a);
      const nb = Number(b);
      if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
      return a.localeCompare(b, 'vi');
    });
    quizLessonEl.innerHTML = `<option value="all">Tất cả</option>` +
      lessons.map(l => `<option value="${escapeHtml(l)}">Bài ${escapeHtml(l)}</option>`).join('');
    if (prevQ === 'all' || lessons.includes(prevQ)) {
      quizLessonEl.value = prevQ;
    } else {
      quizLessonEl.value = 'all';
      state.quizLessonFilter = 'all';
    }
  }
}

export function ensureTopicExists(topicName) {
  const clean = String(topicName || '').trim();
  if (!clean) return;
  if (!state.topics.some(t => t.toLowerCase() === clean.toLowerCase())) {
    state.topics.push(clean);
    saveTopics();
    renderTopicSelects();
  }
}

export function renderTopicModalList() {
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
  if (window.lucide) window.lucide.createIcons({ root: container });
}

export function openTopicModal() {
  renderTopicModalList();
  document.getElementById('topic-modal')?.classList.remove('hidden');
  setTimeout(() => document.getElementById('new-topic-input')?.focus(), 50);
}

export function closeTopicModal() {
  document.getElementById('topic-modal')?.classList.add('hidden');
}

export function addTopic() {
  const input = document.getElementById('new-topic-input');
  const name = input.value.trim();
  if (!name) return;
  if (state.topics.some(t => t.toLowerCase() === name.toLowerCase())) {
    showToast(`Chủ đề "${name}" đã tồn tại.`, 'info');
    return;
  }
  state.topics.push(name);
  saveTopics();
  renderTopicSelects();
  renderTopicModalList();
  input.value = '';
  input.focus();
  showToast(`Đã thêm chủ đề "${name}".`, 'success');
}

export function deleteTopic(topicName) {
  openConfirm('Xóa chủ đề', `Xóa chủ đề "${topicName}"? Các từ thuộc chủ đề này sẽ chuyển về chưa phân loại.`, () => {
    state.topics = state.topics.filter(t => t !== topicName);
    state.vocab.forEach(v => {
      if (v.topic === topicName) v.topic = '';
    });
    saveTopics();
    saveVocab();
    renderTopicSelects();
    renderTopicModalList();
    renderVocabList();
    updateQuizDeckInfoUI();
    showToast(`Đã xóa chủ đề "${topicName}".`, 'info');
  });
}

export function updateVocabProgressStats() {
  const textEl = document.getElementById('vocab-progress-text');
  const fillEl = document.getElementById('vocab-progress-fill');
  const hskEl = document.getElementById('vocab-hsk-stats');
  if (!textEl || !fillEl || !hskEl) return;

  const total = state.vocab.length;
  const learnedCount = state.vocab.filter(v => Boolean(v.learned)).length;
  const percent = total > 0 ? Math.round((learnedCount / total) * 100) : 0;

  textEl.textContent = `Đã thuộc: ${learnedCount} / ${total} từ (${percent}%)`;
  fillEl.style.width = `${percent}%`;

  const hskCounts = {};
  ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6'].forEach(lvl => {
    hskCounts[lvl] = { total: 0, learned: 0 };
  });
  state.vocab.forEach(v => {
    const hsk = normalizeHskValue(v.hsk || '');
    if (hskCounts[hsk]) {
      hskCounts[hsk].total++;
      if (v.learned) hskCounts[hsk].learned++;
    }
  });

  const badges = Object.entries(hskCounts)
    .filter(([, data]) => data.total > 0)
    .map(([lvl, data]) => {
      const done = data.learned === data.total;
      return `<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold border ${done ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'}">${lvl}: ${data.learned}/${data.total}</span>`;
    });

  hskEl.innerHTML = badges.join('');
}

export function updateVocabListFilterUI() {
  document.querySelectorAll('.vocab-list-filter-btn').forEach(btn => {
    const active = btn.dataset.vocabListFilter === state.vocabListFilter;
    btn.className = active
      ? 'vocab-list-filter-btn px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
      : 'vocab-list-filter-btn px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
}

export function updateBulkTopicBar() {
  const bar = document.getElementById('bulk-topic-bar');
  const countEl = document.getElementById('bulk-selected-count');
  if (!bar || !countEl) return;
  const count = state.selectedVocabIds.size;
  countEl.textContent = count;
  bar.classList.toggle('hidden', count === 0);
}

export function getFilteredVocabList() {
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
      normalizeSearchText(item.hanViet || '').includes(normQuery) ||
      normalizeSearchText(item.meaning).includes(normQuery) ||
      normalizeSearchText(itemPos).includes(normQuery) ||
      normalizeSearchText(item.topic || '').includes(normQuery) ||
      normalizeSearchText(item.hsk || '').includes(normQuery) ||
      (item.lesson ? normalizeSearchText(`bài ${item.lesson}`).includes(normQuery) : false) ||
      normalizeSearchText(item.note || '').includes(normQuery)
    );
  });
}

export function renderVocabList() {
  const container = document.getElementById('vocab-list');
  if (!container) return;
  const filtered = getFilteredVocabList();

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500 dark:text-slate-400">
        ${state.vocab.length === 0 ? 'Chưa có Hán tự nào. Hãy thêm từ đầu tiên ở phía trên!' : 'Không tìm thấy Hán tự nào khớp với bộ lọc hiện tại.'}
      </div>`;
    updateBulkTopicBar();
    updateVocabProgressStats();
    return;
  }

  container.innerHTML = filtered.map(item => {
    const posLabel = normalizePosLabel(item.pos || item.slot || '');
    const isChecked = state.selectedVocabIds.has(item.id);
    return `
      <div class="bg-white dark:bg-slate-900 rounded-2xl border ${isChecked ? 'border-indigo-400 dark:border-indigo-600 ring-1 ring-indigo-300 dark:ring-indigo-700' : 'border-slate-200 dark:border-slate-800'} p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-3">
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-start gap-2.5">
            <input type="checkbox" data-action="select" data-id="${escapeHtml(item.id)}" ${isChecked ? 'checked' : ''} title="Chọn để gán chủ đề" class="mt-1.5 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" />
            <div>
              <div class="flex items-center gap-2">
                <button type="button" data-action="inspect" data-id="${escapeHtml(item.id)}" title="Soi chữ, thứ tự nét & Hán Việt" class="font-hanzi text-3xl font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 leading-tight text-left transition cursor-pointer">${escapeHtml(item.hanzi)}</button>
                <button type="button" data-action="speak" data-id="${escapeHtml(item.id)}" title="Nghe phát âm" class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition">
                  <i data-lucide="volume-2" class="w-4 h-4"></i>
                </button>
              </div>
              ${state.showPinyinInList && item.pinyin ? `<div class="text-sm font-medium text-blue-600 dark:text-blue-400 mt-0.5">${escapeHtml(item.pinyin)}</div>` : ''}
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-action="inspect" data-id="${escapeHtml(item.id)}" title="Soi chữ & thứ tự nét" class="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition">
              <i data-lucide="eye" class="w-4 h-4"></i>
            </button>
            <button type="button" data-action="edit" data-id="${escapeHtml(item.id)}" title="Sửa" class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition">
              <i data-lucide="pencil" class="w-4 h-4"></i>
            </button>
            <button type="button" data-action="delete" data-id="${escapeHtml(item.id)}" title="Xóa" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
        <div class="space-y-1.5">
          <div class="text-sm font-semibold text-slate-800 dark:text-slate-100">${escapeHtml(item.meaning)}</div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <button type="button" data-action="toggle-learned" data-id="${escapeHtml(item.id)}" title="Đổi trạng thái đã học" class="text-[10px] font-semibold px-2 py-0.5 rounded-full border transition cursor-pointer ${item.learned ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'}">
              ${item.learned ? 'Đã học' : 'Chưa học'}
            </button>
            ${Number(item.wrongCount) > 0 ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800">Sai ${Number(item.wrongCount)} lần</span>` : ''}
            ${item.hanViet ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">HV: ${escapeHtml(item.hanViet)}</span>` : ''}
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
  if (window.lucide) window.lucide.createIcons({ root: container });
}

export function handleVocabListClick(e) {
  const btn = e.target.closest('[data-action][data-id]');
  if (!btn || btn.tagName === 'INPUT') return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;
  const item = state.vocab.find(v => v.id === id);
  if (!item) return;

  if (action === 'speak') {
    speakChinese(item.hanzi);
  } else if (action === 'inspect') {
    openVocabDetailModal(id);
  } else if (action === 'edit') {
    editVocab(id);
  } else if (action === 'delete') {
    deleteVocab(id);
  } else if (action === 'toggle-learned') {
    toggleVocabLearned(item);
    updateQuizDeckInfoUI();
  }
}

export function handleVocabListChange(e) {
  const chk = e.target.closest('input[type="checkbox"][data-action="select"][data-id]');
  if (!chk) return;
  const id = chk.dataset.id;
  if (state.selectedVocabIds.has(id)) state.selectedVocabIds.delete(id);
  else state.selectedVocabIds.add(id);
  renderVocabList();
}

export function handleVocabSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('vocab-edit-id').value;
  const hanzi = document.getElementById('vocab-hanzi').value.trim();
  const pinyin = document.getElementById('vocab-pinyin').value.trim();
  const meaning = document.getElementById('vocab-meaning').value.trim();
  const hanViet = (document.getElementById('vocab-hanviet')?.value || '').trim();
  const example = (document.getElementById('vocab-example')?.value || '').trim();
  const pos = normalizePosLabel(document.getElementById('vocab-pos').value);
  const topic = document.getElementById('vocab-topic').value.trim();
  const hsk = normalizeHskValue(document.getElementById('vocab-hsk').value);
  const lesson = normalizeLessonValue(document.getElementById('vocab-lesson').value);
  const note = document.getElementById('vocab-note').value.trim();

  if (!hanzi || !meaning) return;
  ensureTopicExists(topic);

  if (id) {
    const idx = state.vocab.findIndex(v => v.id === id);
    if (idx !== -1) {
      state.vocab[idx] = { ...state.vocab[idx], hanzi, pinyin, meaning, hanViet, example, pos, slot: pos, topic, hsk, lesson, note };
      showToast('Đã cập nhật Hán tự.', 'success');
    }
    resetVocabForm();
  } else {
    state.vocab.unshift(normalizeVocabItem({ id: generateId('v'), hanzi, pinyin, meaning, hanViet, example, pos, slot: pos, topic, hsk, lesson, note }));
    showToast(`Đã thêm "${hanzi}" vào kho từ vựng.`, 'success');
    document.getElementById('form-vocab').reset();
    document.getElementById('vocab-hanzi').focus();
  }

  saveVocab();
  incrementUnbackedChanges(1);
  renderLessonSelects();
  renderVocabList();
  updateQuizDeckInfoUI();
}

export function editVocab(id) {
  const item = state.vocab.find(v => v.id === id);
  if (!item) return;
  document.getElementById('vocab-edit-id').value = item.id;
  document.getElementById('vocab-hanzi').value = item.hanzi;
  document.getElementById('vocab-pinyin').value = item.pinyin || '';
  document.getElementById('vocab-meaning').value = item.meaning;
  const hvEl = document.getElementById('vocab-hanviet');
  if (hvEl) hvEl.value = item.hanViet || '';
  const exEl = document.getElementById('vocab-example');
  if (exEl) exEl.value = item.example || '';
  document.getElementById('vocab-pos').value = normalizePosLabel(item.pos || item.slot || '');
  document.getElementById('vocab-topic').value = item.topic || '';
  document.getElementById('vocab-hsk').value = normalizeHskValue(item.hsk || '');
  document.getElementById('vocab-lesson').value = normalizeLessonValue(item.lesson || '');
  document.getElementById('vocab-note').value = item.note || '';
  document.getElementById('vocab-form-title').innerHTML = `<i data-lucide="pencil" class="w-5 h-5 text-amber-500"></i><span>Đang sửa Hán tự</span>`;
  document.getElementById('btn-vocab-submit').innerHTML = `<i data-lucide="check" class="w-4 h-4"></i><span>Cập nhật</span>`;
  document.getElementById('btn-vocab-cancel-edit').classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons({ root: document.getElementById('form-vocab').parentElement });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function resetVocabForm() {
  document.getElementById('form-vocab')?.reset();
  document.getElementById('vocab-edit-id').value = '';
  document.getElementById('vocab-form-title').innerHTML = `<i data-lucide="plus-circle" class="w-5 h-5 text-blue-600 dark:text-blue-400"></i><span>Thêm Hán tự mới</span>`;
  document.getElementById('btn-vocab-submit').innerHTML = `<i data-lucide="save" class="w-4 h-4"></i><span>Lưu từ vựng</span>`;
  document.getElementById('btn-vocab-cancel-edit')?.classList.add('hidden');
  if (window.lucide) window.lucide.createIcons({ root: document.getElementById('form-vocab')?.parentElement });
}

export function deleteVocab(id) {
  const item = state.vocab.find(v => v.id === id);
  if (!item) return;
  openConfirm('Xóa Hán tự', `Bạn có chắc muốn xóa "${item.hanzi}" khỏi kho từ vựng?`, () => {
    state.vocab = state.vocab.filter(v => v.id !== id);
    state.selectedVocabIds.delete(id);
    saveVocab();
    incrementUnbackedChanges(1);
    renderLessonSelects();
    renderVocabList();
    updateQuizDeckInfoUI();
    showToast(`Đã xóa "${item.hanzi}".`, 'info');
  });
}

export async function handleVocabAIFill() {
  const hanziInput = document.getElementById('vocab-hanzi');
  const hanzi = hanziInput?.value.trim() || '';
  if (!hanzi) {
    showToast('Vui lòng nhập Hán tự trước khi dùng AI điền nhanh.', 'info');
    hanziInput?.focus();
    return;
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    showToast('Bạn chưa nhập OpenRouter API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để cài đặt Key.', 'error');
    return;
  }

  const btn = document.getElementById('btn-vocab-ai-fill');
  const originalHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<i data-lucide="loader-2" class="w-3 h-3 animate-spin"></i><span>Đang điền...</span>`;
  if (window.lucide) window.lucide.createIcons({ root: btn });

  try {
    const systemPrompt = 'Bạn là trợ lý từ điển tiếng Trung. Chỉ trả về đúng 1 JSON object hợp lệ, không giải thích thêm, không markdown.';
    const userPrompt = `Phân tích từ/cụm từ tiếng Trung "${hanzi}" và trả về JSON với đúng các trường:
{
  "pinyin": "pinyin có dấu thanh đầy đủ",
  "hanViet": "âm Hán Việt (viết hoa chữ cái đầu mỗi âm tiết, VD: Chuẩn Bị)",
  "meaning": "nghĩa tiếng Việt ngắn gọn, tự nhiên",
  "pos": "chọn đúng 1 trong: Danh từ, Động từ, Tính từ, Trạng từ, Đại từ, Lượng từ, Cụm từ",
  "hsk": "chọn từ HSK 1 đến HSK 6 (nếu không thuộc HSK 1-6 thì để chuỗi rỗng)",
  "example": "1 câu ví dụ tiếng Trung ngắn gọn kèm dịch nghĩa tiếng Việt (VD: 我正在准备考试。(Tôi đang chuẩn bị thi.))",
  "note": "mẹo nhớ chiết tự bộ thủ ngắn gọn bằng tiếng Việt"
}`;

    const res = await callOpenRouterFreeJSON(systemPrompt, userPrompt, apiKey);
    if (res?.pinyin) document.getElementById('vocab-pinyin').value = String(res.pinyin).trim();
    if (res?.meaning) document.getElementById('vocab-meaning').value = String(res.meaning).trim();
    const hvEl = document.getElementById('vocab-hanviet');
    if (hvEl && res?.hanViet) hvEl.value = String(res.hanViet).trim();
    const exEl = document.getElementById('vocab-example');
    if (exEl && res?.example) exEl.value = String(res.example).trim();

    const normalizedPos = normalizePosLabel(res?.pos || '');
    const validPos = ['Danh từ', 'Động từ', 'Tính từ', 'Trạng từ', 'Đại từ', 'Lượng từ', 'Cụm từ'];
    if (validPos.includes(normalizedPos)) {
      document.getElementById('vocab-pos').value = normalizedPos;
    }

    const normalizedHsk = normalizeHskValue(res?.hsk || '');
    if (normalizedHsk) {
      document.getElementById('vocab-hsk').value = normalizedHsk;
    }

    if (res?.note) document.getElementById('vocab-note').value = String(res.note).trim();
    showToast(`AI đã điền thông tin cho "${hanzi}". Hãy kiểm tra lại trước khi lưu!`, 'success');
  } catch (err) {
    showToast(`Lỗi AI điền nhanh: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalHtml;
    if (window.lucide) window.lucide.createIcons({ root: btn });
  }
}

// =========================================================================
// MODAL SOI CHỮ & THỨ TỰ NÉT (HanziWriter + Hán Việt + Bộ thủ + Ví dụ)
// =========================================================================
let detailWriters = [];
let detailCurrentVocabId = null;

export async function replayDetailStrokeOrder() {
  for (const writer of detailWriters) {
    if (!writer || typeof writer.animateCharacter !== 'function') continue;
    await new Promise(resolve => {
      writer.animateCharacter({ onComplete: resolve });
    });
  }
}

export function openVocabDetailModal(id) {
  const item = state.vocab.find(v => v.id === id);
  if (!item) return;
  detailCurrentVocabId = id;

  document.getElementById('detail-hanzi').textContent = item.hanzi || '';
  document.getElementById('detail-pinyin').textContent = item.pinyin || 'Chưa có Pinyin';
  document.getElementById('detail-meaning').textContent = item.meaning || '';

  const hvBox = document.getElementById('detail-hanviet-box');
  const hvText = document.getElementById('detail-hanviet-text');
  if (hvBox && hvText) {
    hvText.textContent = item.hanViet || 'Chưa có (bấm Phân tích AI hoặc Sửa từ để bổ sung)';
    hvBox.classList.add('hidden');
  }

  const exBox = document.getElementById('detail-example-box');
  if (exBox) {
    if (item.example) {
      exBox.textContent = `Ví dụ: ${item.example}`;
      exBox.classList.remove('hidden');
    } else {
      exBox.textContent = '';
      exBox.classList.add('hidden');
    }
  }

  const radBox = document.getElementById('detail-radical-box');
  if (radBox) {
    radBox.innerHTML = '';
    radBox.classList.add('hidden');
  }

  const noteEl = document.getElementById('detail-note');
  if (noteEl) {
    if (item.note) {
      noteEl.textContent = `Ghi chú: ${item.note}`;
      noteEl.classList.remove('hidden');
    } else {
      noteEl.classList.add('hidden');
    }
  }

  const posLabel = normalizePosLabel(item.pos || item.slot || '');
  const badges = [
    `<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${item.learned ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'}">${item.learned ? 'Đã học' : 'Chưa học'}</span>`
  ];
  if (posLabel) badges.push(`<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">${escapeHtml(posLabel)}</span>`);
  if (item.topic) badges.push(`<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">${escapeHtml(item.topic)}</span>`);
  if (item.hsk) badges.push(`<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">${escapeHtml(item.hsk)}</span>`);
  if (item.lesson) badges.push(`<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">Bài ${escapeHtml(item.lesson)}</span>`);
  document.getElementById('detail-badges').innerHTML = badges.join('');

  detailWriters = [];
  const writerRow = document.getElementById('detail-writer-row');
  const replayBtn = document.getElementById('btn-detail-replay');
  const chars = Array.from(String(item.hanzi || '').trim()).filter(ch => /[\u4e00-\u9fff]/.test(ch));

  if (typeof window.HanziWriter !== 'undefined' && chars.length > 0) {
    const size = chars.length === 1 ? 120 : chars.length === 2 ? 96 : chars.length === 3 ? 78 : 64;
    const isDark = document.documentElement.classList.contains('dark');
    const strokeColor = isDark ? '#f8fafc' : '#0f172a';
    const outlineColor = isDark ? '#334155' : '#cbd5e1';

    writerRow.innerHTML = chars.map((_, i) => `<div id="detail-writer-char-${i}" class="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"></div>`).join('');
    chars.forEach((ch, i) => {
      const el = document.getElementById(`detail-writer-char-${i}`);
      if (!el) return;
      detailWriters.push(window.HanziWriter.create(el, ch, {
        width: size,
        height: size,
        padding: 4,
        showOutline: true,
        strokeAnimationSpeed: 1.2,
        delayBetweenStrokes: 150,
        strokeColor,
        outlineColor,
        radicalColor: '#4f46e5'
      }));
    });
    replayBtn?.classList.remove('hidden');
    replayDetailStrokeOrder();
  } else {
    writerRow.innerHTML = `<span class="text-xs text-slate-400">Không có dữ liệu nét viết cho từ này.</span>`;
    replayBtn?.classList.add('hidden');
  }

  const modal = document.getElementById('vocab-detail-modal');
  modal?.classList.remove('hidden');
  if (window.lucide && modal) window.lucide.createIcons({ root: modal });
}

export function closeVocabDetailModal() {
  document.getElementById('vocab-detail-modal')?.classList.add('hidden');
  detailWriters = [];
}

export function speakDetailVocab() {
  const item = state.vocab.find(v => v.id === detailCurrentVocabId);
  if (item?.hanzi) speakChinese(item.hanzi);
}

export function toggleDetailHanViet() {
  document.getElementById('detail-hanviet-box')?.classList.toggle('hidden');
}

export async function analyzeDetailRadicalsAI() {
  const item = state.vocab.find(v => v.id === detailCurrentVocabId);
  if (!item) return;
  const key = getApiKey();
  if (!key) {
    showToast('Vui lòng nhập OpenRouter API Key để phân tích bộ thủ bằng AI.', 'error');
    return;
  }

  const btn = document.getElementById('btn-detail-radical-ai');
  const box = document.getElementById('detail-radical-box');
  const orig = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Đang phân tích...</span>`;
  if (window.lucide) window.lucide.createIcons({ root: btn });

  try {
    const res = await callOpenRouterFreeJSON(
      'Bạn là chuyên gia chiết tự Hán tự. Chỉ trả về 1 JSON object hợp lệ, không markdown.',
      `Phân tích chữ Hán "${item.hanzi}" (nghĩa: "${item.meaning}"):
{
  "hanViet": "âm Hán Việt",
  "radicals": "phân tích bộ thủ và cấu tạo từng chữ ngắn gọn bằng tiếng Việt",
  "example": "1 câu ví dụ tiếng Trung ngắn + dịch tiếng Việt"
}`,
      key,
      15000
    );

    if (res?.hanViet && !item.hanViet) {
      item.hanViet = String(res.hanViet).trim();
      document.getElementById('detail-hanviet-text').textContent = item.hanViet;
      document.getElementById('detail-hanviet-box')?.classList.remove('hidden');
    }
    if (res?.example && !item.example) {
      item.example = String(res.example).trim();
      const exBox = document.getElementById('detail-example-box');
      if (exBox) {
        exBox.textContent = `Ví dụ: ${item.example}`;
        exBox.classList.remove('hidden');
      }
    }
    saveVocab();
    renderVocabList();

    if (box) {
      box.classList.remove('hidden');
      box.innerHTML = `
        <div class="space-y-1">
          ${res?.hanViet ? `<div><strong>Hán Việt:</strong> ${escapeHtml(res.hanViet)}</div>` : ''}
          ${res?.radicals ? `<div><strong>Bộ thủ & Chiết tự:</strong> ${escapeHtml(res.radicals)}</div>` : ''}
          ${res?.example ? `<div><strong>Ví dụ:</strong> ${escapeHtml(res.example)}</div>` : ''}
        </div>
      `;
    }
  } catch (err) {
    showToast(`Lỗi AI phân tích bộ thủ: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = orig;
    if (window.lucide) window.lucide.createIcons({ root: btn });
  }
}

// =========================================================================
// AI TẠO BÀI ĐỌC NGẮN TỪ KHO TỪ ĐANG LỌC
// =========================================================================
let aiReadingData = null;

export function openAIReadingModal() {
  const filtered = getFilteredVocabList();
  if (filtered.length === 0) {
    showToast('Không có từ vựng nào trong bộ lọc hiện tại để tạo bài đọc.', 'info');
    return;
  }
  const modal = document.getElementById('ai-reading-modal');
  modal?.classList.remove('hidden');
  if (window.lucide && modal) window.lucide.createIcons({ root: modal });
  generateAIReadingPassage();
}

export function closeAIReadingModal() {
  document.getElementById('ai-reading-modal')?.classList.add('hidden');
}

export async function generateAIReadingPassage() {
  const key = getApiKey();
  if (!key) {
    showToast('Bạn chưa nhập OpenRouter API Key! Hãy cài đặt API Key trước.', 'error');
    closeAIReadingModal();
    return;
  }

  const words = getFilteredVocabList().slice(0, 10);
  const wordListStr = words.map(w => `${w.hanzi} (${w.meaning})`).join(', ');
  const bodyEl = document.getElementById('ai-reading-body');
  const btnGen = document.getElementById('btn-ai-reading-regen');
  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="py-10 text-center text-sm text-slate-500 dark:text-slate-400 flex flex-col items-center gap-2">
        <i data-lucide="loader-2" class="w-6 h-6 animate-spin text-indigo-500"></i>
        <span>AI đang sáng tác đoạn văn từ ${words.length} từ vựng đang lọc...</span>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons({ root: bodyEl });
  }
  if (btnGen) btnGen.disabled = true;

  try {
    const res = await callOpenRouterFreeJSON(
      'Bạn là giáo viên tiếng Trung. Chỉ trả về đúng 1 JSON object hợp lệ, không markdown.',
      `Viết 1 đoạn văn hoặc hội thoại ngắn (4-6 câu) bằng tiếng Trung tự nhiên, sử dụng tối đa các từ sau: ${wordListStr}.
Trả về JSON object:
{
  "title": "Tiêu đề ngắn bằng tiếng Trung & Việt",
  "zh": "Toàn bộ đoạn văn tiếng Trung",
  "pinyin": "Phiên âm pinyin đầy đủ của đoạn văn",
  "vi": "Bản dịch tiếng Việt mượt mà"
}`,
      key,
      20000
    );

    if (!res?.zh) throw new Error('AI không trả về đoạn văn hợp lệ.');
    aiReadingData = {
      title: String(res.title || 'Bài đọc ngắn').trim(),
      zh: String(res.zh || '').trim(),
      pinyin: String(res.pinyin || '').trim(),
      vi: String(res.vi || '').trim()
    };

    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="space-y-3">
          <div class="text-sm font-bold text-indigo-600 dark:text-indigo-400">${escapeHtml(aiReadingData.title)}</div>
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 font-hanzi text-lg leading-relaxed text-slate-900 dark:text-white">${escapeHtml(aiReadingData.zh)}</div>
          <div id="ai-reading-pinyin" class="hidden p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-sm text-blue-700 dark:text-blue-300 leading-relaxed">${escapeHtml(aiReadingData.pinyin || 'Chưa có Pinyin')}</div>
          <div id="ai-reading-vi" class="hidden p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-sm text-emerald-800 dark:text-emerald-200 leading-relaxed">${escapeHtml(aiReadingData.vi || '')}</div>
        </div>
      `;
    }
  } catch (err) {
    if (bodyEl) {
      bodyEl.innerHTML = `<div class="p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 text-sm">Lỗi tạo bài đọc AI: ${escapeHtml(err.message || 'Không thể kết nối OpenRouter')}</div>`;
    }
  } finally {
    if (btnGen) btnGen.disabled = false;
  }
}

export function speakAIReadingPassage() {
  if (aiReadingData?.zh) speakChinese(aiReadingData.zh);
}

// =========================================================================
// EXPORT / IMPORT & BULK IMPORT
// =========================================================================
export function handleExportJSON() {
  const payload = {
    app: 'HanziGrammarStudio',
    version: 2,
    exportedAt: new Date().toISOString(),
    topics: state.topics,
    vocab: state.vocab,
    grammar: state.grammar
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hanzi-grammar-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  resetBackupReminder();
  showToast('Đã xuất tệp sao lưu JSON!', 'success');
}

export function handleExportTXT() {
  if (state.vocab.length === 0) {
    showToast('Kho từ vựng đang trống, chưa có từ để xuất TXT.', 'info');
    return;
  }
  const lines = state.vocab.map(v => [
    v.hanzi || '-',
    v.pinyin || '-',
    v.meaning || '-',
    (v.pos || v.slot) || '-',
    v.topic || '-',
    v.hsk || '-',
    v.lesson || '-'
  ].join(' | '));
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tu-vung-tieng-trung-${new Date().toISOString().slice(0, 10)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Đã xuất ${state.vocab.length} từ vựng ra file TXT.`, 'success');
}

export function handleImportJSON(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      const incomingTopics = Array.isArray(data?.topics) ? data.topics : null;
      const incomingVocab = Array.isArray(data?.vocab)
        ? data.vocab
        : (Array.isArray(data?.vocabulary) ? data.vocabulary : null);
      const incomingGrammar = Array.isArray(data?.grammar) ? data.grammar : null;

      if (!incomingVocab && !incomingGrammar && !incomingTopics) {
        throw new Error('Invalid format');
      }

      if (incomingTopics) {
        incomingTopics.forEach(t => {
          const name = String(t || '').trim();
          if (name && !state.topics.includes(name)) state.topics.push(name);
        });
        saveTopics();
      }

      let vocabAdded = 0;
      let vocabUpdated = 0;
      if (incomingVocab) {
        incomingVocab.forEach(item => {
          if (!item || !item.hanzi) return;
          const normalizedVocab = normalizeVocabItem(item);
          if (normalizedVocab.topic && !state.topics.includes(normalizedVocab.topic)) {
            state.topics.push(normalizedVocab.topic);
          }
          const hanziTrim = normalizedVocab.hanzi;
          const existingIdx = state.vocab.findIndex(v => (item.id && v.id === item.id) || v.hanzi.trim() === hanziTrim);
          if (existingIdx !== -1) {
            state.vocab[existingIdx] = {
              ...state.vocab[existingIdx],
              ...normalizedVocab,
              id: state.vocab[existingIdx].id,
              learned: item.learned !== undefined ? Boolean(item.learned) : Boolean(state.vocab[existingIdx].learned)
            };
            vocabUpdated++;
          } else {
            state.vocab.push(normalizedVocab);
            vocabAdded++;
          }
        });
        saveTopics();
        saveVocab();
        renderTopicSelects();
        renderLessonSelects();
        renderVocabList();
        updateQuizDeckInfoUI();
      } else if (incomingTopics) {
        renderTopicSelects();
      }

      let grammarAdded = 0;
      let grammarUpdated = 0;
      if (incomingGrammar) {
        incomingGrammar.forEach(item => {
          if (!item || (!item.name && !item.title && !item.formula && !item.pattern)) return;
          const normalizedGrammar = normalizeGrammarItem(item);
          const existingIdx = state.grammar.findIndex(g =>
            (item.id && g.id === item.id) ||
            (normalizeChinese(g.formula) === normalizeChinese(normalizedGrammar.formula) &&
             g.name.trim().toLowerCase() === normalizedGrammar.name.toLowerCase())
          );
          if (existingIdx !== -1) {
            state.grammar[existingIdx] = {
              ...state.grammar[existingIdx],
              ...normalizedGrammar,
              id: state.grammar[existingIdx].id,
              learned: item.learned !== undefined ? Boolean(item.learned) : Boolean(state.grammar[existingIdx].learned)
            };
            grammarUpdated++;
          } else {
            state.grammar.push(normalizedGrammar);
            grammarAdded++;
          }
        });
        saveGrammar();
        if (typeof renderGrammarListHandler === 'function') renderGrammarListHandler();
        if (state.activeTab === 'practice' && typeof renderPracticeSelectorHandler === 'function') renderPracticeSelectorHandler();
      }

      const parts = [];
      if (incomingVocab) parts.push(`Từ vựng (+${vocabAdded}, cập nhật ${vocabUpdated})`);
      if (incomingGrammar) parts.push(`Ngữ pháp (+${grammarAdded}, cập nhật ${grammarUpdated})`);
      showToast(`Đã gộp dữ liệu: ${parts.join(' • ')}!`, 'success');
    } catch (_) {
      showToast('Tệp JSON không hợp lệ.', 'error');
    } finally {
      e.target.value = '';
    }
  };
  reader.readAsText(file);
}

let pendingBulkItems = [];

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
    if (lesson) lesson = lesson.replace(/^bài\s*/i, '').trim();

    if (!hanzi || !meaning) {
      invalid.push({ lineNumber: index + 1, text: trimmed });
      return;
    }

    valid.push(normalizeVocabItem({ hanzi, pinyin, meaning, pos, topic, hsk, lesson }));
  });

  return { valid, invalid };
}

export function openBulkImportModal() {
  const modal = document.getElementById('bulk-import-modal');
  const textarea = document.getElementById('bulk-import-textarea');
  const previewEl = document.getElementById('bulk-import-preview');
  const saveBtn = document.getElementById('btn-bulk-save');
  pendingBulkItems = [];
  if (textarea) textarea.value = '';
  if (previewEl) {
    previewEl.innerHTML = '';
    previewEl.classList.add('hidden');
  }
  if (saveBtn) saveBtn.disabled = true;
  modal?.classList.remove('hidden');
  setTimeout(() => textarea?.focus(), 50);
}

export function closeBulkImportModal() {
  document.getElementById('bulk-import-modal')?.classList.add('hidden');
}

export function previewBulkImport() {
  const rawText = document.getElementById('bulk-import-textarea')?.value || '';
  const previewEl = document.getElementById('bulk-import-preview');
  const saveBtn = document.getElementById('btn-bulk-save');
  const { valid, invalid } = parseBulkImportLines(rawText);
  pendingBulkItems = valid;

  if (!previewEl || !saveBtn) return;
  previewEl.classList.remove('hidden');

  if (valid.length === 0 && invalid.length === 0) {
    previewEl.innerHTML = `<p class="text-xs text-slate-500">Chưa có dữ liệu nào để xem trước.</p>`;
    saveBtn.disabled = true;
    return;
  }

  let html = `<div class="text-xs font-medium text-emerald-700 dark:text-emerald-300">Hợp lệ: <strong>${valid.length}</strong> từ${invalid.length > 0 ? ` • <span class="text-rose-600 dark:text-rose-400">Lỗi định dạng: ${invalid.length} dòng</span>` : ''}</div>`;
  if (valid.length > 0) {
    html += `<div class="max-h-40 overflow-y-auto space-y-1 mt-2">${valid.slice(0, 30).map(v => `
      <div class="text-xs px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span><strong class="font-hanzi text-sm">${escapeHtml(v.hanzi)}</strong> ${v.pinyin ? `<span class="text-blue-600 dark:text-blue-400">(${escapeHtml(v.pinyin)})</span>` : ''} — ${escapeHtml(v.meaning)}</span>
        <span class="text-[11px] text-slate-400">${[v.pos, v.topic, v.hsk, v.lesson ? `Bài ${v.lesson}` : ''].filter(Boolean).join(' • ')}</span>
      </div>`).join('')}</div>`;
  }
  previewEl.innerHTML = html;
  saveBtn.disabled = valid.length === 0;
}

export function saveBulkImport() {
  if (pendingBulkItems.length === 0) return;
  let added = 0;
  let updated = 0;
  pendingBulkItems.forEach(item => {
    ensureTopicExists(item.topic);
    const existingIdx = state.vocab.findIndex(v => v.hanzi.trim() === item.hanzi.trim());
    if (existingIdx !== -1) {
      state.vocab[existingIdx] = { ...state.vocab[existingIdx], ...item, id: state.vocab[existingIdx].id };
      updated++;
    } else {
      state.vocab.unshift(item);
      added++;
    }
  });
  saveVocab();
  incrementUnbackedChanges(added + updated);
  renderLessonSelects();
  renderVocabList();
  updateQuizDeckInfoUI();
  closeBulkImportModal();
  showToast(`Nhập hàng loạt thành công: +${added} từ mới, cập nhật ${updated} từ!`, 'success');
}
