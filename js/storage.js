// =========================================================================
// 1. CONSTANTS, STARTER DATA & APPLICATION STATE
// =========================================================================
export const STORAGE_KEY_VOCAB = 'hanzi_studio_vocab_v1';
export const STORAGE_KEY_GRAMMAR = 'hanzi_studio_grammar_v1';
export const STORAGE_KEY_TOPICS = 'hanzi_studio_topics_v1';
export const STORAGE_KEY_THEME = 'hanzi_studio_theme_v1';
export const STORAGE_KEY_API_KEY = 'hanzi_studio_openrouter_api_key_v1';
export const STORAGE_KEY_AUTO_LEARNED = 'hanzi_studio_auto_learned_v1';
export const STORAGE_KEY_AUTO_SPEAK = 'hanzi_studio_auto_speak_v1';
export const STORAGE_KEY_LAST_BACKUP = 'hanzi_studio_last_backup_v1';
export const STORAGE_KEY_UNBACKED_COUNT = 'hanzi_studio_unbacked_count_v1';
export const OPENROUTER_MODELS_CACHE_KEY = 'hanzi_studio_openrouter_free_models_v1';

export const DEFAULT_TOPICS = ['Màu sắc', 'Thể thao', 'Trái cây', 'Gia đình', 'Đồ ăn'];
export const POS_OPTIONS = ['Danh từ', 'Động từ', 'Tính từ', 'Trạng từ', 'Đại từ', 'Lượng từ', 'Cụm từ'];

export const STARTER_VOCAB = [
  { id: 'v1', hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị', note: 'Thường dùng: 准备考试 (chuẩn bị thi)' },
  { id: 'v2', hanzi: '影响', pinyin: 'yǐngxiǎng', meaning: 'ảnh hưởng', note: 'Có thể là danh từ hoặc động từ' },
  { id: 'v3', hanzi: '环境', pinyin: 'huánjìng', meaning: 'môi trường', note: '保护环境 (bảo vệ môi trường)' },
  { id: 'v4', hanzi: '决定', pinyin: 'juédìng', meaning: 'quyết định', note: 'Bộ băng 冫 + 定' },
  { id: 'v5', hanzi: '担心', pinyin: 'dānxīn', meaning: 'lo lắng', note: '别担心 (đừng lo lắng)' },
  { id: 'v6', hanzi: '比较', pinyin: 'bǐjiào', meaning: 'khá, tương đối; so sánh', note: '比较难 (khá khó)' },
  { id: 'v7', hanzi: '容易', pinyin: 'róngyì', meaning: 'dễ dàng', note: 'Trái nghĩa với 难' },
  { id: 'v8', hanzi: '习惯', pinyin: 'xíguàn', meaning: 'thói quen, quen với', note: '好习惯 (thói quen tốt)' },
  { id: 'v9', hanzi: '发现', pinyin: 'fāxiàn', meaning: 'phát hiện', note: '发现问题 (phát hiện vấn đề)' },
  { id: 'v10', hanzi: '需要', pinyin: 'xūyào', meaning: 'cần, cần thiết', note: '需要帮助 (cần giúp đỡ)' },
  { id: 'v11', hanzi: '清楚', pinyin: 'qīngchu', meaning: 'rõ ràng', note: '听清楚 (nghe rõ)' },
  { id: 'v12', hanzi: '认真', pinyin: 'rènzhēn', meaning: 'chăm chỉ, nghiêm túc', note: '认真学习 (học tập chăm chỉ)' }
];

export const STARTER_GRAMMAR = [
  {
    id: 'g1',
    name: 'Tuy... nhưng...',
    formula: '虽然...但是...',
    note: 'Dùng để biểu thị quan hệ chuyển ngoặt giữa hai vế câu.',
    sentences: [
      { vi: 'Tuy tiếng Trung hơi khó, nhưng tôi rất thích học.', zh: '虽然中文有点儿难，但是我很喜欢学。' },
      { vi: 'Tuy hôm nay trời mưa, nhưng anh ấy vẫn đi làm.', zh: '虽然今天下雨了，但是他还是去上班。' },
      { vi: 'Tuy cái áo này hơi đắt, nhưng chất lượng rất tốt.', zh: '虽然这件衣服有点儿贵，但是质量很好。' },
      { vi: 'Tuy tôi rất bận, nhưng mỗi ngày đều ôn Hán tự.', zh: '虽然我很忙，但是我每天都复习汉字。' },
      { vi: 'Tuy nhà hàng đó nhỏ, nhưng đồ ăn rất ngon.', zh: '虽然那家饭馆很小，但是菜很好吃。' }
    ]
  },
  {
    id: 'g2',
    name: 'Càng... càng...',
    formula: '越 A 越 B',
    note: 'Biểu thị mức độ của B thay đổi theo mức độ của A (A và B thường là động từ hoặc tính từ).',
    sentences: [
      { vi: 'Trời càng mưa càng to.', zh: '雨越下越大。' },
      { vi: 'Cô ấy càng nói càng vui.', zh: '她越说越高兴。' },
      { vi: 'Hán tự càng viết càng đẹp.', zh: '汉字越写越好看。' },
      { vi: 'Tôi càng học tiếng Trung càng thấy thú vị.', zh: '我越学中文越觉得有意思。' },
      { vi: 'Gần đây thời tiết càng ngày càng lạnh.', zh: '最近天气越来越冷了。' }
    ]
  },
  {
    id: 'g3',
    name: 'Vừa... vừa...',
    formula: '一边...一边...',
    note: 'Diễn tả hai hành động xảy ra đồng thời.',
    sentences: [
      { vi: 'Tôi thích vừa nghe nhạc vừa học tiếng Trung.', zh: '我喜欢一边听音乐一边学中文。' },
      { vi: 'Anh ấy vừa ăn cơm vừa xem tivi.', zh: '他一边吃饭一边看电视。' },
      { vi: 'Chúng tôi vừa đi dạo vừa nói chuyện.', zh: '我们一边散步一边聊天。' },
      { vi: 'Mẹ vừa nấu ăn vừa nghe điện thoại.', zh: '妈妈一边做饭一边打电话。' },
      { vi: 'Đừng vừa lái xe vừa xem điện thoại.', zh: '别一边开车一边看手机。' }
    ]
  }
];

export const state = {
  activeTab: 'vocab',
  vocab: [],
  grammar: [],
  topics: [],
  selectedVocabIds: new Set(),
  showPinyinInList: true,
  pinyinQuizMode: 'after', // 'hidden' | 'after' | 'always'
  vocabFilter: 'all', // 'all' | 'unlearned' | 'learned'
  vocabListFilter: 'all', // 'all' | 'unlearned' | 'learned' | 'wrong'
  quizFormat: 'choice', // 'choice' | 'typing' | 'flashcard' | 'handwriting'
  quizDirection: 'zh-vi', // 'zh-vi' | 'vi-zh' | 'audio-zh'
  hwSubMode: 'quiz', // 'quiz' | 'free'
  autoMarkLearned: false,
  autoSpeak: false,
  grammarFilter: 'all', // 'all' | 'unlearned' | 'learned'
  expandedGrammarExampleIds: new Set(),
  quizPosFilter: 'all',
  quizTopicFilter: 'all',
  quizHskFilter: 'all',
  quizLessonFilter: 'all',
  quiz: {
    active: false,
    mode: 'quick10', // 'quick10' | 'all' | 'missed' | 'wrong' | 'srs'
    questions: [],
    currentIndex: 0,
    score: 0,
    missed: [],
    answered: false,
    options: []
  },
  practice: {
    currentGrammarId: null,
    activeSentences: [], // Array of { vi, zh }
    hasUnsavedAI: false
  },
  revealedGrammarIds: new Set()
};

// =========================================================================
// 2. NORMALIZATION & UTILITIES
// =========================================================================
export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizePosLabel(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  const map = {
    'chủ ngữ': 'Danh từ',
    'đối tượng': 'Danh từ',
    'vị ngữ': 'Động từ',
    'tính từ': 'Tính từ',
    'trạng ngữ': 'Trạng từ',
    'trạng từ': 'Trạng từ',
    'đại từ': 'Đại từ',
    'lượng từ': 'Lượng từ',
    'cụm từ': 'Cụm từ',
    'danh từ': 'Danh từ',
    'động từ': 'Động từ'
  };
  return map[val.toLowerCase()] || val;
}

export function normalizeHskValue(raw) {
  const val = String(raw || '').trim().toUpperCase();
  if (!val) return '';
  const m = val.match(/^HSK\s*([1-6])$/);
  return m ? `HSK ${m[1]}` : String(raw || '').trim();
}

export function normalizeLessonValue(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  return val.replace(/^bài\s*/i, '').trim();
}

export function normalizeVocabItem(item) {
  let pos = normalizePosLabel(item?.pos || item?.slot || '');
  let topic = String(item?.topic || '').trim();
  if (topic.toLowerCase() === 'địa điểm') {
    topic = '';
    if (!pos) pos = 'Danh từ';
  }
  return {
    ...item,
    id: item?.id || generateId('v'),
    hanzi: String(item?.hanzi || '').trim(),
    pinyin: String(item?.pinyin || '').trim(),
    meaning: String(item?.meaning || '').trim(),
    hanViet: String(item?.hanViet || '').trim(),
    example: String(item?.example || '').trim(),
    pos,
    slot: pos,
    topic,
    hsk: normalizeHskValue(item?.hsk || ''),
    lesson: normalizeLessonValue(item?.lesson || ''),
    note: String(item?.note || '').trim(),
    learned: Boolean(item?.learned),
    correctStreak: Number(item?.correctStreak) || 0,
    wrongCount: Math.max(0, Number(item?.wrongCount) || 0),
    interval: Math.max(0, Number(item?.interval) || 0),
    repetition: Math.max(0, Number(item?.repetition) || 0),
    easeFactor: Number(item?.easeFactor) > 0 ? Number(item.easeFactor) : 2.5,
    nextReview: Number(item?.nextReview) || 0
  };
}

export function normalizeGrammarItem(g) {
  const sentences = Array.isArray(g?.sentences)
    ? g.sentences.map(s => {
        if (typeof s === 'string') return { vi: s, zh: '' };
        return { vi: s?.vi || '', zh: s?.zh || '' };
      }).filter(s => s.vi.trim() !== '')
    : [];
  return {
    ...g,
    id: g?.id || generateId('g'),
    name: g?.name || g?.title || 'Cấu trúc chưa đặt tên',
    formula: g?.formula || g?.pattern || '',
    note: g?.note || '',
    learned: Boolean(g?.learned),
    practiceCount: Math.max(0, Number(g?.practiceCount) || 0),
    lastPracticedAt: Number(g?.lastPracticedAt) || 0,
    sentences
  };
}

export function convertNumberedPinyinToToneMarks(input) {
  if (!input) return '';
  const toneMap = {
    a: ['ā', 'á', 'ǎ', 'à'],
    e: ['ē', 'é', 'ě', 'è'],
    i: ['ī', 'í', 'ǐ', 'ì'],
    o: ['ō', 'ó', 'ǒ', 'ò'],
    u: ['ū', 'ú', 'ǔ', 'ù'],
    ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ']
  };
  return String(input).replace(/([a-zA-ZüÜvV]+)([1-5])/g, (match, rawSyl, toneDigit) => {
    const tone = parseInt(toneDigit, 10);
    const syl = rawSyl.replace(/v/g, 'ü').replace(/V/g, 'Ü');
    if (tone === 5) return syl;
    const lower = syl.toLowerCase();
    let targetIdx = -1;
    if (lower.includes('a')) targetIdx = lower.indexOf('a');
    else if (lower.includes('e')) targetIdx = lower.indexOf('e');
    else if (lower.includes('ou')) targetIdx = lower.indexOf('o');
    else {
      for (let i = lower.length - 1; i >= 0; i--) {
        if ('aeiouü'.includes(lower[i])) {
          targetIdx = i;
          break;
        }
      }
    }
    if (targetIdx === -1) return match;
    const ch = lower[targetIdx];
    const marked = toneMap[ch]?.[tone - 1];
    if (!marked) return match;
    const isUpper = syl[targetIdx] !== lower[targetIdx];
    const finalChar = isUpper ? marked.toUpperCase() : marked;
    return syl.slice(0, targetIdx) + finalChar + syl.slice(targetIdx + 1);
  });
}

export function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeChinese(str) {
  if (!str) return '';
  return str
    .trim()
    .toLowerCase()
    .replace(/[\uFF01-\uFF5E]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
    .replace(/[\s，。！？、；：“”‘’（）()\[\]{}.,!?;:'"…~～\-_+]/g, '');
}

export function normalizeSearchText(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// =========================================================================
// 3. LOCALSTORAGE PERSISTENCE & BACKUP REMINDER
// =========================================================================
export function updateBadges() {
  const bv = document.getElementById('badge-vocab');
  const bg = document.getElementById('badge-grammar');
  if (bv) bv.textContent = state.vocab.length;
  if (bg) bg.textContent = state.grammar.length;
}

export function updateBackupReminderUI() {
  const dot = document.getElementById('export-reminder-dot');
  if (!dot) return;
  const count = Number(localStorage.getItem(STORAGE_KEY_UNBACKED_COUNT) || '0') || 0;
  dot.classList.toggle('hidden', count < 20);
}

export function incrementUnbackedChanges(step = 1) {
  const cur = Number(localStorage.getItem(STORAGE_KEY_UNBACKED_COUNT) || '0') || 0;
  localStorage.setItem(STORAGE_KEY_UNBACKED_COUNT, String(cur + step));
  updateBackupReminderUI();
}

export function resetBackupReminder() {
  localStorage.setItem(STORAGE_KEY_LAST_BACKUP, String(Date.now()));
  localStorage.setItem(STORAGE_KEY_UNBACKED_COUNT, '0');
  updateBackupReminderUI();
}

export function saveTopics() {
  localStorage.setItem(STORAGE_KEY_TOPICS, JSON.stringify(state.topics));
}

export function saveVocab() {
  localStorage.setItem(STORAGE_KEY_VOCAB, JSON.stringify(state.vocab));
  updateBadges();
}

export function saveGrammar() {
  localStorage.setItem(STORAGE_KEY_GRAMMAR, JSON.stringify(state.grammar));
  updateBadges();
}

export function loadData() {
  try {
    const rawVocab = localStorage.getItem(STORAGE_KEY_VOCAB);
    const rawGrammar = localStorage.getItem(STORAGE_KEY_GRAMMAR);
    const rawTopics = localStorage.getItem(STORAGE_KEY_TOPICS);

    const parsedVocab = rawVocab ? JSON.parse(rawVocab) : [...STARTER_VOCAB];
    state.vocab = Array.isArray(parsedVocab) ? parsedVocab.map(normalizeVocabItem) : [...STARTER_VOCAB];

    const parsedGrammar = rawGrammar ? JSON.parse(rawGrammar) : JSON.parse(JSON.stringify(STARTER_GRAMMAR));
    state.grammar = Array.isArray(parsedGrammar) ? parsedGrammar.map(normalizeGrammarItem) : JSON.parse(JSON.stringify(STARTER_GRAMMAR));

    const parsedTopics = rawTopics ? JSON.parse(rawTopics) : [...DEFAULT_TOPICS];
    state.topics = (Array.isArray(parsedTopics) ? parsedTopics : [...DEFAULT_TOPICS])
      .map(t => String(t || '').trim())
      .filter(t => t && t.toLowerCase() !== 'địa điểm');

    state.vocab.forEach(v => {
      if (v.topic && v.topic.toLowerCase() !== 'địa điểm' && !state.topics.includes(v.topic)) {
        state.topics.push(v.topic);
      }
    });

    saveVocab();
    saveTopics();
    if (!rawGrammar) saveGrammar();
    if (!localStorage.getItem(STORAGE_KEY_LAST_BACKUP)) {
      localStorage.setItem(STORAGE_KEY_LAST_BACKUP, String(Date.now()));
    }
    updateBackupReminderUI();
  } catch (_) {
    state.vocab = STARTER_VOCAB.map(normalizeVocabItem);
    state.grammar = STARTER_GRAMMAR.map(normalizeGrammarItem);
    state.topics = [...DEFAULT_TOPICS];
  }
}

// =========================================================================
// 4. UI FEEDBACK, THEME & CHINESE TTS
// =========================================================================
let toastTimeout = null;
export function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  const icon = document.getElementById('toast-icon');
  const msg = document.getElementById('toast-message');
  if (!toast || !icon || !msg) return;

  const styles = {
    success: 'bg-emerald-600 text-white',
    error: 'bg-rose-600 text-white',
    info: 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
  };
  const icons = {
    success: 'check-circle-2',
    error: 'alert-circle',
    info: 'info'
  };

  toast.className = `fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm font-medium transition-all duration-300 ${styles[type] || styles.info}`;
  icon.setAttribute('data-lucide', icons[type] || 'info');
  msg.textContent = message;
  toast.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons({ root: toast });

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, type === 'error' ? 5500 : 3000);
}

export function openConfirm(title, message, onConfirm) {
  const modal = document.getElementById('confirm-modal');
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-message').textContent = message;
  modal.classList.remove('hidden');

  const btnOk = document.getElementById('confirm-ok');
  const btnCancel = document.getElementById('confirm-cancel');

  const cleanup = () => {
    modal.classList.add('hidden');
    btnOk.onclick = null;
    btnCancel.onclick = null;
  };

  btnCancel.onclick = cleanup;
  btnOk.onclick = () => {
    cleanup();
    onConfirm();
  };
}

export function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY_THEME);
  if (saved === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

export function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem(STORAGE_KEY_THEME, isDark ? 'dark' : 'light');
}

let preferredChineseVoice = null;

function selectBestChineseVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;
  const zhVoices = voices.filter(v => String(v.lang || '').toLowerCase().startsWith('zh'));
  if (zhVoices.length === 0) return null;

  const priorityKeywords = ['xiaoxiao', 'yunxi', 'google 普通话', 'tingting'];
  for (const kw of priorityKeywords) {
    const found = zhVoices.find(v => String(v.name || '').toLowerCase().includes(kw));
    if (found) {
      preferredChineseVoice = found;
      return found;
    }
  }
  const zhCN = zhVoices.find(v => String(v.lang || '').toLowerCase().includes('zh-cn'));
  preferredChineseVoice = zhCN || zhVoices[0];
  return preferredChineseVoice;
}

if ('speechSynthesis' in window) {
  selectBestChineseVoice();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', selectBestChineseVoice);
  } else {
    window.speechSynthesis.onvoiceschanged = selectBestChineseVoice;
  }
}

export function speakChinese(text) {
  const clean = String(text || '').trim();
  if (!clean) return;
  if (!('speechSynthesis' in window)) {
    showToast('Trình duyệt của bạn không hỗ trợ phát âm Web Speech API.', 'info');
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean);
  const voice = preferredChineseVoice || selectBestChineseVoice();
  if (voice) {
    utter.voice = voice;
    utter.lang = voice.lang || 'zh-CN';
  } else {
    utter.lang = 'zh-CN';
  }
  utter.rate = 0.9;
  window.speechSynthesis.speak(utter);
}

window.speakChinese = speakChinese;
