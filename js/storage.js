// ==================== MODULE: STORAGE, STATE, SYNC & SPEECH ====================
    // =========================================================================
    // 1. CONSTANTS & STARTER DATA
    // =========================================================================
    const STORAGE_KEY_VOCAB = 'hanzi_studio_vocab_v1';
    const STORAGE_KEY_GRAMMAR = 'hanzi_studio_grammar_v1';
    const STORAGE_KEY_TOPICS = 'hanzi_studio_topics_v1';
    const STORAGE_KEY_THEME = 'hanzi_studio_theme_v1';
    const STORAGE_KEY_API_KEY = 'hanzi_studio_openrouter_api_key_v1';
    const STORAGE_KEY_AUTO_LEARNED = 'hanzi_studio_auto_learned_v1';
    const STORAGE_KEY_AUTO_SPEAK = 'hanzi_studio_auto_speak_v1';
    const STORAGE_KEY_AUTO_NEXT = 'hanzi_studio_auto_next_v1';
    const STORAGE_KEY_SPEECH_RATE = 'hanzi_studio_speech_rate_v1';
    const STORAGE_KEY_LAST_BACKUP = 'hanzi_studio_last_backup_v1';
    const STORAGE_KEY_UNBACKED_COUNT = 'hanzi_studio_unbacked_count_v1';
    const STORAGE_KEY_DAILY_STATS = 'hanzi_studio_daily_stats_v1';
    const STORAGE_KEY_GIST_TOKEN = 'hanzi_studio_gist_token_v1';
    const STORAGE_KEY_GIST_ID = 'hanzi_studio_gist_id_v1';
    const OPENROUTER_MODELS_CACHE_KEY = 'hanzi_studio_openrouter_free_models_v1';
    const VOCAB_PAGE_SIZE = 30;
    let vocabVisibleLimit = VOCAB_PAGE_SIZE;
    const DEFAULT_TOPICS = ['Màu sắc', 'Thể thao', 'Trái cây', 'Gia đình', 'Đồ ăn'];
    const POS_OPTIONS = ['Danh từ', 'Động từ', 'Tính từ', 'Trạng từ', 'Đại từ', 'Lượng từ', 'Cụm từ'];

    const STARTER_VOCAB = [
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

    const STARTER_GRAMMAR = [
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
      }
    ];

    // =========================================================================
    // 2. APPLICATION STATE
    // =========================================================================
    const state = {
      activeTab: 'vocab',
      vocab: [],
      grammar: [],
      topics: [],
      selectedVocabIds: new Set(),
      showPinyinInList: true,
      pinyinQuizMode: 'after', // 'hidden' | 'after' | 'always'
      vocabFilter: 'all', // 'all' | 'unlearned' | 'learned'
      vocabListFilter: 'all', // 'all' | 'unlearned' | 'learned' | 'wrong'
      quizFormat: 'choice', // 'choice' | 'typing' | 'handwriting'
      quizDirection: 'zh-vi', // 'zh-vi' | 'vi-zh'
      autoMarkLearned: false,
      autoSpeak: false,
      autoNext: false,
      speechRate: 1.0,
      timeLimitSeconds: 0, // 0 | 5 | 7
      hwSubMode: 'free', // 'free' | 'quiz'
      grammarFilter: 'all', // 'all' | 'unlearned' | 'learned'
      expandedGrammarExampleIds: new Set(),
      quizPosFilter: 'all',
      quizTopicFilter: 'all',
      quizHskFilter: 'all',
      quizLessonFilter: 'all',
      quiz: {
        active: false,
        mode: 'quick10', // 'quick10' | 'all' | 'missed'
        questions: [],
        currentIndex: 0,
        score: 0,
        missed: [],
        answered: false,
        options: [],
        customSourceList: null,
        startedAt: 0
      },
      practice: {
        currentGrammarId: null,
        activeSentences: [], // Array of { vi, zh }
        hasUnsavedAI: false,
        isMixed: false,
        mixedItems: [],
        practiceMode: 'typing', // 'typing' | 'scramble'
        scrambleStates: []
      },
      revealedGrammarIds: new Set()
    };

    // =========================================================================
    // 3. UTILITIES (Storage, Shuffle, Normalize, Toast, Confirm, Gemini API)
    // =========================================================================
    function generateId(prefix = 'id') {
      return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    }

    function sanitizeId(rawId, prefix = 'id') {
      const s = String(rawId || '').trim();
      return /^[\w-]+$/.test(s) ? s : generateId(prefix);
    }

    function safeSetStorage(key, value) {
      try {
        localStorage.setItem(key, value);
        return true;
      } catch (err) {
        if (typeof showToast === 'function') {
          showToast('Không thể lưu vào bộ nhớ trình duyệt (có thể đã đầy dung lượng). Hãy sao lưu JSON ngay!', 'error');
        }
        return false;
      }
    }

    function normalizeGrammarItem(item) {
      const meaning = String(item?.meaning || '').trim();
      const name = String(item?.name || item?.title || meaning || '').trim();
      const formula = String(item?.formula || item?.pattern || '').trim();
      return {
        ...item,
        id: sanitizeId(item?.id, 'g'),
        name: name || formula,
        meaning: meaning || name || formula,
        formula: formula || name,
        note: String(item?.note || item?.description || '').trim(),
        sentences: Array.isArray(item?.sentences) ? item.sentences : []
      };
    }

    function normalizePosLabel(raw) {
      const val = String(raw || '').trim();
      if (!val) return '';
      if (val.toLowerCase() === 'địa điểm') return 'Danh từ';
      const map = {
        N: 'Danh từ',
        V: 'Động từ',
        ADJ: 'Tính từ',
        ADV: 'Trạng từ',
        S: 'Đại từ',
        LOC: 'Danh từ'
      };
      return map[val.toUpperCase()] || val;
    }

    function normalizeHskValue(raw) {
      const val = String(raw || '').trim().toUpperCase();
      if (!val) return '';
      const m = val.match(/([1-6])/);
      return m ? `HSK ${m[1]}` : String(raw || '').trim();
    }

    function normalizeLessonValue(raw) {
      const val = String(raw || '').trim();
      if (!val) return '';
      const cleaned = val.replace(/^bài\s*/i, '').trim();
      return cleaned;
    }

    function normalizeVocabItem(item) {
      let pos = normalizePosLabel(item?.pos || item?.slot || '');
      let topic = String(item?.topic || '').trim();
      if (topic.toLowerCase() === 'địa điểm') {
        topic = '';
        if (!pos) pos = 'Danh từ';
      }
      return {
        ...item,
        id: sanitizeId(item?.id, 'v'),
        hanzi: String(item?.hanzi || '').trim(),
        pinyin: String(item?.pinyin || '').trim(),
        meaning: String(item?.meaning || '').trim(),
        pos,
        slot: pos,
        topic,
        hsk: normalizeHskValue(item?.hsk || ''),
        lesson: normalizeLessonValue(item?.lesson || ''),
        note: String(item?.note || '').trim(),
        correctStreak: Number(item?.correctStreak) || 0,
        wrongCount: Math.max(0, Number(item?.wrongCount) || 0),
        srsLevel: Math.max(0, Number(item?.srsLevel) || 0),
        nextReview: item?.nextReview ? Number(item.nextReview) : 0
      };
    }

    function loadData() {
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

        // Also ensure any topic already present on vocab items is included
        state.vocab.forEach(v => {
          if (v.topic && v.topic.toLowerCase() !== 'địa điểm' && !state.topics.includes(v.topic)) {
            state.topics.push(v.topic);
          }
        });

        saveVocab();
        saveTopics();
        if (!rawGrammar) saveGrammar();
      } catch (err) {
        try {
          const ts = Date.now();
          const corruptDump = {
            vocab: localStorage.getItem(STORAGE_KEY_VOCAB),
            grammar: localStorage.getItem(STORAGE_KEY_GRAMMAR),
            topics: localStorage.getItem(STORAGE_KEY_TOPICS)
          };
          localStorage.setItem(`hanzi_studio_corrupt_backup_${ts}`, JSON.stringify(corruptDump));
        } catch (_) {}
        state.vocab = [...STARTER_VOCAB];
        state.grammar = JSON.parse(JSON.stringify(STARTER_GRAMMAR));
        state.topics = [...DEFAULT_TOPICS];
        setTimeout(() => {
          if (typeof showToast === 'function') {
            showToast('Phát hiện dữ liệu localStorage bị lỗi JSON. Đã sao lưu chuỗi gốc vào khóa dự phòng trước khi khởi tạo lại.', 'error');
          }
        }, 300);
      }
    }

    function saveTopics() {
      safeSetStorage(STORAGE_KEY_TOPICS, JSON.stringify(state.topics));
    }

    function saveVocab() {
      safeSetStorage(STORAGE_KEY_VOCAB, JSON.stringify(state.vocab));
      updateBadges();
    }

    function saveGrammar() {
      safeSetStorage(STORAGE_KEY_GRAMMAR, JSON.stringify(state.grammar));
      updateBadges();
      if (typeof updateGrammarDueBadge === 'function') updateGrammarDueBadge();
    }

    function getDueGrammarList() {
      const now = Date.now();
      return state.grammar
        .filter(g => (g.learned || (Number(g.srsLevel) || 0) > 0) && (Number(g.nextReviewAt) || 0) <= now)
        .sort((a, b) => (Number(a.nextReviewAt) || 0) - (Number(b.nextReviewAt) || 0));
    }

    function updateGrammarSRS(grammarId, rating) {
      const g = state.grammar.find(item => item.id === grammarId);
      if (!g) return 1;
      const now = Date.now();
      const DAY_MS = 24 * 60 * 60 * 1000;
      const prevLevel = Number(g.srsLevel) || 0;
      const prevInterval = Number(g.intervalDays) || 0;
      let nextLevel = prevLevel;
      let nextInterval = 1;

      if (rating === 'again') {
        nextLevel = 0;
        nextInterval = 1;
      } else if (rating === 'hard') {
        nextLevel = Math.max(1, prevLevel);
        nextInterval = 1;
      } else if (rating === 'easy') {
        nextLevel = prevLevel + 2;
        nextInterval = Math.max(7, Math.round((prevInterval || 2) * 2.5));
      } else {
        nextLevel = prevLevel + 1;
        nextInterval = prevInterval <= 0 ? 3 : Math.max(3, Math.round(prevInterval * 2));
      }

      g.srsLevel = nextLevel;
      g.intervalDays = nextInterval;
      g.lastReviewedAt = now;
      g.nextReviewAt = now + nextInterval * DAY_MS;
      if (rating !== 'again') {
        g.learned = true;
      }
      saveGrammar();
      return nextInterval;
    }

    // Fisher-Yates strict shuffle
    function shuffleArray(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    // Normalize Chinese text / formula for fair comparison
    function normalizeChinese(str) {
      if (!str) return '';
      return str
        .trim()
        .toLowerCase()
        // Convert full-width ASCII to half-width
        .replace(/[\uFF01-\uFF5E]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
        // Remove all whitespace and common punctuation/ellipsis/dots
        .replace(/[\s，。！？、；：“”‘’（）()\[\]{}.,!?;:'"…~～\-_+]/g, '');
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function stripPinyinTones(str) {
      if (!str) return '';
      const map = {
        'ā': 'a', 'á': 'a', 'ǎ': 'a', 'à': 'a',
        'ē': 'e', 'é': 'e', 'ě': 'e', 'è': 'e',
        'ī': 'i', 'í': 'i', 'ǐ': 'i', 'ì': 'i',
        'ō': 'o', 'ó': 'o', 'ǒ': 'o', 'ò': 'o',
        'ū': 'u', 'ú': 'u', 'ǔ': 'u', 'ù': 'u',
        'ǖ': 'u', 'ǘ': 'u', 'ǚ': 'u', 'ǜ': 'u', 'ü': 'u', 'v': 'u'
      };
      return String(str).toLowerCase().replace(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüv]/g, ch => map[ch] || ch);
    }

    function getPinyinSyllableToneClass(syllable) {
      if (/[āēīōūǖĀĒĪŌŪǕ]/.test(syllable)) return 'text-rose-500';
      if (/[áéíóúǘÁÉÍÓÚǗ]/.test(syllable)) return 'text-emerald-500';
      if (/[ǎěǐǒǔǚǍĚǏǑǓǙ]/.test(syllable)) return 'text-blue-500';
      if (/[àèìòùǜÀÈÌÒÙǛ]/.test(syllable)) return 'text-purple-500';
      return 'text-slate-400';
    }

    function renderColoredPinyin(pinyinStr) {
      const raw = String(pinyinStr || '').trim();
      if (!raw) return '';
      const tokens = raw.split(/(\s+|[,;!?()（）·/'’"-]+)/);
      const syllableRegex = /(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(?:[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+(?:ng(?![aeiouāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|n(?![aeiouāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|r(?![aeiouāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]))?)/gi;

      return tokens.map(tok => {
        if (!tok) return '';
        if (/^\s+$|^[,;!?()（）·/'’"-]+$/.test(tok)) return escapeHtml(tok);
        const parts = [];
        let lastIdx = 0;
        syllableRegex.lastIndex = 0;
        let match;
        while ((match = syllableRegex.exec(tok)) !== null) {
          if (!match[0]) {
            syllableRegex.lastIndex++;
            continue;
          }
          if (match.index > lastIdx) {
            parts.push(`<span class="text-slate-400">${escapeHtml(tok.slice(lastIdx, match.index))}</span>`);
          }
          const syl = match[0];
          parts.push(`<span class="${getPinyinSyllableToneClass(syl)}">${escapeHtml(syl)}</span>`);
          lastIdx = match.index + syl.length;
        }
        if (lastIdx < tok.length) {
          parts.push(`<span class="text-slate-400">${escapeHtml(tok.slice(lastIdx))}</span>`);
        }
        return parts.length > 0 ? parts.join('') : `<span class="text-slate-400">${escapeHtml(tok)}</span>`;
      }).join('');
    }

    function showToast(message, type = 'info') {
      const container = document.getElementById('toast-container');
      const colors = {
        success: 'bg-emerald-600 text-white',
        error: 'bg-rose-600 text-white',
        info: 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
      };
      const toast = document.createElement('div');
      toast.className = `pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center justify-between gap-3 animate-fade-in ${colors[type] || colors.info}`;
      toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
      container.appendChild(toast);
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.25s ease';
        setTimeout(() => toast.remove(), 250);
      }, type === 'error' ? 5500 : 3000);
    }

    function openConfirm(title, message, onConfirm) {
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

    function getApiKey() {
      return (localStorage.getItem(STORAGE_KEY_API_KEY) || '').trim();
    }

    function updateApiKeyStatusUI() {
      const key = getApiKey();
      const indicator = document.getElementById('api-key-indicator');
      const modalStatus = document.getElementById('api-key-modal-status');
      const deleteBtn = document.getElementById('btn-api-key-delete');

      if (indicator) {
        indicator.className = key
          ? 'w-2 h-2 rounded-full bg-emerald-500'
          : 'w-2 h-2 rounded-full bg-rose-500';
      }
      if (modalStatus) {
        if (key) {
          const masked = key.length > 8 ? `${key.slice(0, 4)}••••${key.slice(-4)}` : '••••••••';
          modalStatus.className = 'px-3 py-2 rounded-xl text-xs font-medium bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 flex items-center gap-2';
          modalStatus.innerHTML = `<i data-lucide="check-circle-2" class="w-4 h-4 shrink-0"></i><span>Trạng thái: Đã lưu API Key (${escapeHtml(masked)})</span>`;
        } else {
          modalStatus.className = 'px-3 py-2 rounded-xl text-xs font-medium bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 flex items-center gap-2';
          modalStatus.innerHTML = `<i data-lucide="alert-circle" class="w-4 h-4 shrink-0"></i><span>Trạng thái: Chưa cài đặt API Key</span>`;
        }
      }
      if (deleteBtn) {
        deleteBtn.disabled = !key;
        deleteBtn.classList.toggle('opacity-50', !key);
        deleteBtn.classList.toggle('cursor-not-allowed', !key);
      }
      window.lucide?.createIcons({ root: document.getElementById('api-key-modal') });
    }

    function openApiKeyModal() {
      const modal = document.getElementById('api-key-modal');
      const input = document.getElementById('api-key-input');
      input.type = 'password';
      input.value = getApiKey();
      updateApiKeyStatusUI();
      modal.classList.remove('hidden');
      setTimeout(() => input.focus(), 50);
    }

    function closeApiKeyModal() {
      document.getElementById('api-key-modal').classList.add('hidden');
    }

    // =========================================================================
    // 2B. GITHUB GIST CLOUD SYNC
    // =========================================================================
    const GIST_BACKUP_FILENAME = 'hanzi-studio-backup.json';

    function getGistConfig() {
      return {
        token: (localStorage.getItem(STORAGE_KEY_GIST_TOKEN) || '').trim(),
        gistId: (localStorage.getItem(STORAGE_KEY_GIST_ID) || '').trim()
      };
    }

    function updateGistSyncStatusUI() {
      const { token, gistId } = getGistConfig();
      const indicator = document.getElementById('gist-sync-indicator');
      const statusBox = document.getElementById('gist-sync-status');
      const clearBtn = document.getElementById('btn-gist-clear-config');

      if (indicator) {
        indicator.className = `w-2 h-2 rounded-full ${token && gistId ? 'bg-emerald-500' : token ? 'bg-amber-400' : 'bg-slate-300 dark:bg-slate-600'}`;
      }
      if (statusBox) {
        if (token && gistId) {
          statusBox.textContent = `Đã cấu hình Token & Gist ID (${gistId.slice(0, 8)}...). Sẵn sàng đồng bộ 2 chiều.`;
          statusBox.className = 'px-3 py-2 rounded-xl text-xs font-medium bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800';
        } else if (token) {
          statusBox.textContent = 'Đã có Token. Khi bấm "Đẩy dữ liệu lên Gist", hệ thống sẽ tự tạo Gist mới.';
          statusBox.className = 'px-3 py-2 rounded-xl text-xs font-medium bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800';
        } else {
          statusBox.textContent = 'Chưa cấu hình GitHub Token. Hãy tạo Personal Access Token có quyền "gist".';
          statusBox.className = 'px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
        }
      }
      if (clearBtn) {
        clearBtn.classList.toggle('hidden', !token && !gistId);
      }
    }

    function openGistSyncModal() {
      const { token, gistId } = getGistConfig();
      const tokenInput = document.getElementById('gist-token-input');
      const gistIdInput = document.getElementById('gist-id-input');
      if (tokenInput) {
        tokenInput.value = token;
        tokenInput.type = 'password';
      }
      if (gistIdInput) gistIdInput.value = gistId;
      updateGistSyncStatusUI();
      document.getElementById('gist-sync-modal')?.classList.remove('hidden');
      window.lucide?.createIcons({ root: document.getElementById('gist-sync-modal') });
    }

    function closeGistSyncModal() {
      document.getElementById('gist-sync-modal')?.classList.add('hidden');
    }

    function saveGistConfigFromInputs(silent = false) {
      const token = (document.getElementById('gist-token-input')?.value || '').trim();
      const gistId = (document.getElementById('gist-id-input')?.value || '').trim();
      if (token) localStorage.setItem(STORAGE_KEY_GIST_TOKEN, token);
      else localStorage.removeItem(STORAGE_KEY_GIST_TOKEN);
      if (gistId) localStorage.setItem(STORAGE_KEY_GIST_ID, gistId);
      else localStorage.removeItem(STORAGE_KEY_GIST_ID);
      updateGistSyncStatusUI();
      if (!silent) showToast('Đã lưu cấu hình đồng bộ GitHub Gist.', 'success');
      return { token, gistId };
    }

    async function pushDataToGist(skipConflictCheck = false) {
      const { token, gistId } = saveGistConfigFromInputs(true);
      if (!token) {
        showToast('Vui lòng nhập GitHub Personal Access Token (quyền gist).', 'error');
        return;
      }

      const btn = document.getElementById('btn-gist-push');
      const origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Đang đẩy...</span>`;
      window.lucide?.createIcons({ root: btn });

      try {
        if (gistId && !skipConflictCheck) {
          const checkRes = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github+json' }
          });
          if (checkRes.ok) {
            const remoteData = await checkRes.json();
            const remoteFile = remoteData?.files?.[GIST_BACKUP_FILENAME];
            if (remoteFile?.content) {
              const remoteParsed = JSON.parse(remoteFile.content);
              const remoteTs = remoteParsed?.exportedAt ? Date.parse(remoteParsed.exportedAt) : 0;
              const localLastTs = Number(localStorage.getItem(STORAGE_KEY_LAST_BACKUP) || '0') || 0;
              if (remoteTs > localLastTs + 5000) {
                btn.disabled = false;
                btn.innerHTML = origHtml;
                window.lucide?.createIcons({ root: btn });
                openConfirm(
                  'Cảnh báo dữ liệu mới hơn trên Gist',
                  `Gist hiện có bản sao lưu mới hơn (${new Date(remoteTs).toLocaleString('vi-VN')}). Bạn vẫn muốn đẩy đè dữ liệu từ máy này lên không? (Nên kéo về gộp thông minh trước).`,
                  () => pushDataToGist(true)
                );
                return;
              }
            }
          }
        }

        const payload = {
          description: 'Hán Tự & Ngữ Pháp Studio - Backup Data',
          public: false,
          files: {
            [GIST_BACKUP_FILENAME]: {
              content: JSON.stringify({
                version: 1,
                exportedAt: new Date().toISOString(),
                vocab: state.vocab,
                grammar: state.grammar,
                topics: state.topics,
                dailyStats: typeof getDailyStats === 'function' ? getDailyStats() : null
              }, null, 2)
            }
          }
        };

        const url = gistId
          ? `https://api.github.com/gists/${encodeURIComponent(gistId)}`
          : 'https://api.github.com/gists';
        const method = gistId ? 'PATCH' : 'POST';

        const res = await fetch(url, {
          method,
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github+json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.message || `HTTP ${res.status}`);
        }

        const data = await res.json();
        if (data?.id) {
          localStorage.setItem(STORAGE_KEY_GIST_ID, data.id);
          const gistIdInput = document.getElementById('gist-id-input');
          if (gistIdInput) gistIdInput.value = data.id;
        }
        updateGistSyncStatusUI();
        localStorage.setItem(STORAGE_KEY_LAST_BACKUP, String(Date.now()));
        localStorage.setItem(STORAGE_KEY_UNBACKED_COUNT, '0');
        updateBackupReminderUI();
        showToast(`Đã đẩy dữ liệu lên Gist thành công (${state.vocab.length} từ, ${state.grammar.length} ngữ pháp)!`, 'success');
      } catch (err) {
        showToast(`Lỗi đẩy dữ liệu lên Gist: ${err.message || 'Không thể kết nối GitHub'}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = origHtml;
        window.lucide?.createIcons({ root: btn });
      }
    }

    async function pullDataFromGist() {
      const { token, gistId } = saveGistConfigFromInputs(true);
      if (!gistId) {
        showToast('Vui lòng nhập Gist ID để kéo dữ liệu về máy.', 'error');
        return;
      }

      const btn = document.getElementById('btn-gist-pull');
      const origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>Đang kéo...</span>`;
      window.lucide?.createIcons({ root: btn });

      try {
        const headers = { 'Accept': 'application/vnd.github+json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, { headers });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.message || `HTTP ${res.status}`);
        }

        const data = await res.json();
        const fileObj = data?.files?.[GIST_BACKUP_FILENAME] || Object.values(data?.files || {})[0];
        if (!fileObj || !fileObj.content) {
          throw new Error('Không tìm thấy file dữ liệu hợp lệ trong Gist này.');
        }

        const parsed = JSON.parse(fileObj.content);
        if (!parsed || !Array.isArray(parsed.vocab) || !Array.isArray(parsed.grammar)) {
          throw new Error('Dữ liệu trong Gist không đúng định dạng.');
        }
        if (parsed.vocab.length === 0 && parsed.grammar.length === 0) {
          throw new Error('Gist đang trống (0 từ vựng, 0 ngữ pháp). Đã hủy thao tác để tránh mất dữ liệu.');
        }

        const pullMode = document.getElementById('gist-pull-mode')?.value === 'overwrite' ? 'overwrite' : 'merge';
        const modeDesc = pullMode === 'merge'
          ? 'Gộp thông minh với dữ liệu hiện tại (giữ tiến độ SRS/đã học cao hơn)?'
          : 'Ghi đè toàn bộ dữ liệu hiện tại trên máy? (Hệ thống sẽ tự lưu 1 bản dự phòng cục bộ trước khi ghi đè)';

        openConfirm(
          'Kéo dữ liệu từ GitHub Gist',
          `Tìm thấy ${parsed.vocab.length} từ vựng và ${parsed.grammar.length} cấu trúc ngữ pháp trên Gist. ${modeDesc}`,
          () => {
            if (pullMode === 'overwrite') {
              safeSetStorage('hanzi_studio_pre_overwrite_backup_v1', JSON.stringify({
                savedAt: new Date().toISOString(),
                vocab: state.vocab,
                grammar: state.grammar,
                topics: state.topics,
                dailyStats: typeof getDailyStats === 'function' ? getDailyStats() : null
              }));
              state.vocab = parsed.vocab.filter(v => v && v.hanzi).map(normalizeVocabItem);
              state.grammar = parsed.grammar
                .filter(g => g && (g.name || g.title || g.formula || g.pattern))
                .map(normalizeGrammarItem);
              if (Array.isArray(parsed.topics)) {
                state.topics = Array.from(new Set(parsed.topics.map(t => String(t).trim()).filter(Boolean)));
              } else {
                const extracted = state.vocab.map(v => v.topic).filter(Boolean);
                state.topics = Array.from(new Set([...DEFAULT_TOPICS, ...extracted]));
              }
            } else {
              // Smart merge: keep higher SRS/learned progress
              if (Array.isArray(parsed.topics)) {
                parsed.topics.forEach(t => {
                  const name = String(t || '').trim();
                  if (name && !state.topics.includes(name)) state.topics.push(name);
                });
              }
              parsed.vocab.forEach(rawItem => {
                if (!rawItem || !rawItem.hanzi) return;
                const norm = normalizeVocabItem(rawItem);
                if (norm.topic && !state.topics.includes(norm.topic)) state.topics.push(norm.topic);
                const existingIdx = state.vocab.findIndex(v =>
                  (rawItem.id && v.id === rawItem.id) || v.hanzi.trim() === norm.hanzi
                );
                if (existingIdx !== -1) {
                  const ex = state.vocab[existingIdx];
                  state.vocab[existingIdx] = {
                    ...ex,
                    pinyin: norm.pinyin || ex.pinyin,
                    meaning: norm.meaning || ex.meaning,
                    note: norm.note || ex.note,
                    pos: norm.pos || ex.pos,
                    topic: norm.topic || ex.topic,
                    hsk: norm.hsk || ex.hsk,
                    lesson: norm.lesson || ex.lesson,
                    learned: Boolean(ex.learned) || Boolean(norm.learned),
                    srsLevel: Math.max(Number(ex.srsLevel) || 0, Number(norm.srsLevel) || 0),
                    correctStreak: Math.max(Number(ex.correctStreak) || 0, Number(norm.correctStreak) || 0),
                    nextReview: Math.max(Number(ex.nextReview) || 0, Number(norm.nextReview) || 0),
                    wrongCount: Math.max(Number(ex.wrongCount) || 0, Number(norm.wrongCount) || 0)
                  };
                } else {
                  state.vocab.push(norm);
                }
              });
              parsed.grammar.forEach(rawG => {
                if (!rawG || (!rawG.name && !rawG.title && !rawG.formula && !rawG.pattern)) return;
                const normG = normalizeGrammarItem(rawG);
                const existingIdx = state.grammar.findIndex(g =>
                  (rawG.id && g.id === rawG.id) ||
                  (normalizeChinese(g.formula) === normalizeChinese(normG.formula) &&
                   g.name.trim().toLowerCase() === normG.name.toLowerCase())
                );
                if (existingIdx !== -1) {
                  const exG = state.grammar[existingIdx];
                  state.grammar[existingIdx] = {
                    ...exG,
                    ...normG,
                    id: exG.id,
                    note: normG.note || exG.note,
                    learned: Boolean(exG.learned) || Boolean(normG.learned),
                    srsLevel: Math.max(Number(exG.srsLevel) || 0, Number(normG.srsLevel) || 0),
                    nextReviewAt: Math.max(Number(exG.nextReviewAt) || 0, Number(normG.nextReviewAt) || 0),
                    intervalDays: Math.max(Number(exG.intervalDays) || 0, Number(normG.intervalDays) || 0),
                    lastReviewedAt: Math.max(Number(exG.lastReviewedAt) || 0, Number(normG.lastReviewedAt) || 0),
                    sentences: normG.sentences.length > 0 ? normG.sentences : (exG.sentences || [])
                  };
                } else {
                  state.grammar.push(normG);
                }
              });
            }
            saveVocab();
            saveGrammar();
            saveTopics();
            if (parsed.dailyStats) {
              mergeDailyStats(parsed.dailyStats, pullMode === 'overwrite');
            }
            renderTopicSelects();
            renderLessonSelects();
            renderVocabList();
            renderGrammarList();
            updateBadges();
            updateSrsDueButtonUI();
            updateBackupReminderUI();
            updateGistSyncStatusUI();
            closeGistSyncModal();
            showToast(
              pullMode === 'merge'
                ? `Đã gộp thông minh dữ liệu từ Gist (tổng ${state.vocab.length} từ, ${state.grammar.length} ngữ pháp)!`
                : `Đã khôi phục ${state.vocab.length} từ vựng & ${state.grammar.length} ngữ pháp từ Gist!`,
              'success'
            );
          }
        );
      } catch (err) {
        showToast(`Lỗi kéo dữ liệu từ Gist: ${err.message || 'Không thể đọc Gist'}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = origHtml;
        window.lucide?.createIcons({ root: btn });
      }
    }

    // =========================================================================
    // 3A. HYBRID OPENROUTER AI HELPER (10s TIMEOUT + FREE MODEL DISCOVERY)
    // =========================================================================
    function initTheme() {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      const isDark = saved === 'dark';
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.classList.toggle('light', !isDark);
    }

    function toggleTheme() {
      const isDark = document.documentElement.classList.toggle('dark');
      document.documentElement.classList.toggle('light', !isDark);
      localStorage.setItem(STORAGE_KEY_THEME, isDark ? 'dark' : 'light');
    }

    function updateVocabProgressStats() {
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
        hskCounts[lvl] = 0;
      });
      state.vocab.forEach(v => {
        if (v.hsk && Object.prototype.hasOwnProperty.call(hskCounts, v.hsk)) {
          hskCounts[v.hsk]++;
        }
      });

      const badges = Object.entries(hskCounts)
        .filter(([, count]) => count > 0)
        .map(([lvl, count]) => `<span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">${escapeHtml(lvl)}: ${count}</span>`);

      hskEl.innerHTML = badges.join('');
    }

    function updateGrammarProgressStats() {
      const textEl = document.getElementById('grammar-progress-text');
      const fillEl = document.getElementById('grammar-progress-fill');
      if (!textEl || !fillEl) return;

      const total = state.grammar.length;
      const learnedCount = state.grammar.filter(g => Boolean(g.learned)).length;
      const percent = total > 0 ? Math.round((learnedCount / total) * 100) : 0;

      textEl.textContent = `Đã thuộc: ${learnedCount} / ${total} cấu trúc (${percent}%)`;
      fillEl.style.width = `${percent}%`;
    }

    function updateBadges() {
      document.getElementById('badge-vocab-count').textContent = state.vocab.length;
      document.getElementById('badge-grammar-count').textContent = state.grammar.length;
      updateVocabProgressStats();
      updateGrammarProgressStats();
    }

    // =========================================================================
    // 5. TAB 1: KHO TỪ VỰNG & QUẢN LÝ CHỦ ĐỀ
    // =========================================================================
    function markVocabAddedForBackup(count = 1) {
      if (count <= 0) return;
      const current = Number(localStorage.getItem(STORAGE_KEY_UNBACKED_COUNT) || '0') || 0;
      localStorage.setItem(STORAGE_KEY_UNBACKED_COUNT, String(current + count));
      if (!localStorage.getItem(STORAGE_KEY_LAST_BACKUP)) {
        localStorage.setItem(STORAGE_KEY_LAST_BACKUP, String(Date.now()));
      }
      updateBackupReminderUI();
    }

    function updateBackupReminderUI() {
      const btn = document.getElementById('btn-export');
      const dot = document.getElementById('export-reminder-dot');
      if (!btn || !dot) return;

      const lastBackupTs = Number(localStorage.getItem(STORAGE_KEY_LAST_BACKUP) || '0') || 0;
      const unbackedCount = Number(localStorage.getItem(STORAGE_KEY_UNBACKED_COUNT) || '0') || 0;
      const daysSince = lastBackupTs > 0 ? Math.floor((Date.now() - lastBackupTs) / (24 * 60 * 60 * 1000)) : 0;

      const needBackup = state.vocab.length > 0 && (unbackedCount >= 20 || (lastBackupTs > 0 && daysSince >= 7));
      dot.classList.toggle('hidden', !needBackup);
      if (needBackup) {
        const reasons = [];
        if (unbackedCount >= 20) reasons.push(`${unbackedCount} từ mới chưa sao lưu`);
        if (daysSince >= 7) reasons.push(`${daysSince} ngày chưa sao lưu`);
        btn.title = `Nhắc nhở sao lưu JSON (${reasons.join(', ')})`;
      } else {
        btn.title = 'Xuất dữ liệu JSON';
      }
    }

    function mergeDailyStats(incoming, overwrite = false) {
      if (!incoming || typeof incoming !== 'object') return;
      const d = new Date();
      const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const cutoffTs = Date.now() - 35 * 24 * 60 * 60 * 1000;
      const pruneHistory = (histObj) => {
        const out = {};
        if (!histObj || typeof histObj !== 'object') return out;
        Object.entries(histObj).forEach(([k, v]) => {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
          const ts = new Date(k + 'T00:00:00').getTime();
          if (!Number.isNaN(ts) && ts >= cutoffTs) {
            out[k] = Math.max(0, Number(v) || 0);
          }
        });
        return out;
      };

      const incHistory = pruneHistory(incoming.history);
      if (incoming.date && /^\d{4}-\d{2}-\d{2}$/.test(incoming.date)) {
        incHistory[incoming.date] = Math.max(incHistory[incoming.date] || 0, Math.max(0, Number(incoming.count) || 0));
      }

      if (overwrite) {
        const nextStats = {
          date: today,
          count: incHistory[today] || (incoming.date === today ? Math.max(0, Number(incoming.count) || 0) : 0),
          goal: Math.max(1, Number(incoming.goal) || 20),
          streak: Math.max(0, Number(incoming.streak) || 0),
          lastActiveDate: incoming.lastActiveDate || '',
          history: incHistory
        };
        safeSetStorage(STORAGE_KEY_DAILY_STATS, JSON.stringify(nextStats));
      } else {
        let cur = { date: today, count: 0, goal: 20, streak: 0, lastActiveDate: '', history: {} };
        try {
          const raw = localStorage.getItem(STORAGE_KEY_DAILY_STATS);
          if (raw) {
            const p = JSON.parse(raw);
            cur = {
              date: p.date || today,
              count: Math.max(0, Number(p.count) || 0),
              goal: Math.max(1, Number(p.goal) || 20),
              streak: Math.max(0, Number(p.streak) || 0),
              lastActiveDate: p.lastActiveDate || '',
              history: pruneHistory(p.history)
            };
          }
        } catch (_) {}
        if (cur.date && /^\d{4}-\d{2}-\d{2}$/.test(cur.date)) {
          cur.history[cur.date] = Math.max(cur.history[cur.date] || 0, cur.count);
        }
        const mergedHistory = { ...cur.history };
        Object.entries(incHistory).forEach(([k, v]) => {
          mergedHistory[k] = Math.max(mergedHistory[k] || 0, v);
        });
        const nextLastActive = (cur.lastActiveDate || '') >= (incoming.lastActiveDate || '')
          ? (cur.lastActiveDate || '')
          : (incoming.lastActiveDate || '');
        const nextStats = {
          date: today,
          count: mergedHistory[today] || 0,
          goal: Math.max(1, cur.goal || Number(incoming.goal) || 20),
          streak: Math.max(cur.streak || 0, Number(incoming.streak) || 0),
          lastActiveDate: nextLastActive,
          history: mergedHistory
        };
        safeSetStorage(STORAGE_KEY_DAILY_STATS, JSON.stringify(nextStats));
      }
      if (typeof updateDailyStatsUI === 'function') updateDailyStatsUI();
    }

    function handleExportJSON() {
      const payload = {
        app: 'HanziGrammarStudio',
        version: 2,
        exportedAt: new Date().toISOString(),
        topics: state.topics,
        vocab: state.vocab,
        grammar: state.grammar,
        dailyStats: typeof getDailyStats === 'function' ? getDailyStats() : null
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hanzi-grammar-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      safeSetStorage(STORAGE_KEY_LAST_BACKUP, String(Date.now()));
      safeSetStorage(STORAGE_KEY_UNBACKED_COUNT, '0');
      updateBackupReminderUI();
      showToast('Đã xuất tệp sao lưu JSON!', 'success');
    }

    function handleExportTXT() {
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
      a.download = `hanzi-vocab-${new Date().toISOString().slice(0, 10)}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Đã xuất ${lines.length} từ vựng ra tệp TXT!`, 'success');
    }

    function handleImportJSON(e) {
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

              const existingIdx = state.vocab.findIndex(v =>
                (item.id && v.id === item.id) || v.hanzi.trim() === hanziTrim
              );

              if (existingIdx !== -1) {
                const ex = state.vocab[existingIdx];
                state.vocab[existingIdx] = {
                  ...ex,
                  pinyin: normalizedVocab.pinyin || ex.pinyin,
                  meaning: normalizedVocab.meaning || ex.meaning,
                  note: normalizedVocab.note || ex.note,
                  pos: normalizedVocab.pos || ex.pos,
                  slot: normalizedVocab.slot || ex.slot,
                  topic: normalizedVocab.topic || ex.topic,
                  hsk: normalizedVocab.hsk || ex.hsk,
                  lesson: normalizedVocab.lesson || ex.lesson,
                  id: ex.id,
                  learned: Boolean(ex.learned) || Boolean(normalizedVocab.learned),
                  srsLevel: Math.max(Number(ex.srsLevel) || 0, Number(normalizedVocab.srsLevel) || 0),
                  correctStreak: Math.max(Number(ex.correctStreak) || 0, Number(normalizedVocab.correctStreak) || 0),
                  nextReview: Math.max(Number(ex.nextReview) || 0, Number(normalizedVocab.nextReview) || 0),
                  wrongCount: Math.max(Number(ex.wrongCount) || 0, Number(normalizedVocab.wrongCount) || 0)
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
            renderVocabList();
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
                const exG = state.grammar[existingIdx];
                state.grammar[existingIdx] = {
                  ...exG,
                  ...normalizedGrammar,
                  id: exG.id,
                  note: normalizedGrammar.note || exG.note,
                  learned: Boolean(exG.learned) || Boolean(normalizedGrammar.learned),
                  srsLevel: Math.max(Number(exG.srsLevel) || 0, Number(normalizedGrammar.srsLevel) || 0),
                  nextReviewAt: Math.max(Number(exG.nextReviewAt) || 0, Number(normalizedGrammar.nextReviewAt) || 0),
                  sentences: normalizedGrammar.sentences.length > 0 ? normalizedGrammar.sentences : (exG.sentences || [])
                };
                grammarUpdated++;
              } else {
                state.grammar.push(normalizedGrammar);
                grammarAdded++;
              }
            });
            saveGrammar();
            renderGrammarList();
            if (state.activeTab === 'practice') renderPracticeSelector();
          }

          if (data?.dailyStats) {
            mergeDailyStats(data.dailyStats, false);
          }

          const parts = [];
          if (incomingVocab) parts.push(`Từ vựng (+${vocabAdded}, cập nhật ${vocabUpdated})`);
          if (incomingGrammar) parts.push(`Ngữ pháp (+${grammarAdded}, cập nhật ${grammarUpdated})`);
          if (data?.dailyStats) parts.push('Chuỗi ngày học & lịch sử');
          showToast(`Đã gộp dữ liệu: ${parts.join(' • ')}!`, 'success');
        } catch (err) {
          showToast('Tệp JSON không hợp lệ.', 'error');
        } finally {
          e.target.value = '';
        }
      };
      reader.readAsText(file);
    }

    function computeChineseLCSLength(aChars, bChars) {
      const m = aChars.length;
      const n = bChars.length;
      if (m === 0 || n === 0) return 0;
      let prev = new Array(n + 1).fill(0);
      let curr = new Array(n + 1).fill(0);
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          if (aChars[i - 1] === bChars[j - 1]) {
            curr[j] = prev[j - 1] + 1;
          } else {
            curr[j] = prev[j] > curr[j - 1] ? prev[j] : curr[j - 1];
          }
        }
        const tmp = prev;
        prev = curr;
        curr = tmp;
        curr.fill(0);
      }
      return prev[n];
    }

    function calcChineseMatchScore(spokenStr, targetStr) {
      const s = normalizeChinese(spokenStr);
      const t = normalizeChinese(targetStr);
      if (!t) return null;
      if (!s) return 0;
      if (s === t) return 100;
      const tChars = Array.from(t);
      const sChars = Array.from(s);
      const lcsLen = computeChineseLCSLength(sChars, tChars);
      return Math.round((lcsLen / Math.max(tChars.length, sChars.length)) * 100);
    }

    function startChineseSpeechRecognition({ targetHanzi, resultEl, buttonEl }) {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRec) {
        showToast('Trình duyệt của bạn chưa hỗ trợ nhận diện giọng nói (SpeechRecognition). Hãy thử Google Chrome hoặc Edge.', 'info');
        return;
      }

      if (activeSpeechRec) {
        try { activeSpeechRec.abort(); } catch (_) {}
        activeSpeechRec = null;
      }

      const rec = new SpeechRec();
      activeSpeechRec = rec;
      rec.lang = 'zh-CN';
      rec.interimResults = false;
      rec.maxAlternatives = 3;

      const origHtml = buttonEl ? buttonEl.innerHTML : '';
      if (buttonEl) {
        buttonEl.disabled = true;
        buttonEl.classList.add('ring-2', 'ring-rose-400', 'animate-pulse');
      }
      if (resultEl) {
        resultEl.classList.remove('hidden');
        resultEl.className = 'text-xs rounded-xl px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
        resultEl.textContent = 'Đang nghe tiếng Trung (zh-CN)... Hãy đọc rõ ràng.';
      }

      const cleanup = () => {
        if (activeSpeechRec === rec) activeSpeechRec = null;
        if (buttonEl) {
          buttonEl.disabled = false;
          buttonEl.classList.remove('ring-2', 'ring-rose-400', 'animate-pulse');
          if (origHtml) buttonEl.innerHTML = origHtml;
        }
      };

      rec.onresult = (event) => {
        const alts = Array.from(event.results[0] || []).map(r => String(r.transcript || '').trim()).filter(Boolean);
        let bestText = alts[0] || '';
        let bestScore = targetHanzi ? calcChineseMatchScore(bestText, targetHanzi) : null;

        if (targetHanzi && alts.length > 1) {
          for (const alt of alts) {
            const sc = calcChineseMatchScore(alt, targetHanzi);
            if (sc !== null && (bestScore === null || sc > bestScore)) {
              bestScore = sc;
              bestText = alt;
            }
          }
        }

        if (resultEl) {
          resultEl.classList.remove('hidden');
          if (!targetHanzi) {
            resultEl.className = 'text-xs rounded-xl px-3 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300';
            resultEl.innerHTML = `Bạn vừa nói: <strong class="font-hanzi text-sm">${escapeHtml(bestText || '—')}</strong>`;
          } else if (bestScore === 100) {
            resultEl.className = 'text-xs rounded-xl px-3 py-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300';
            resultEl.innerHTML = `Chuẩn xác (Khớp 100%)! Bạn nói: <strong class="font-hanzi text-sm">${escapeHtml(bestText)}</strong>`;
          } else if (bestScore >= 60) {
            resultEl.className = 'text-xs rounded-xl px-3 py-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300';
            resultEl.innerHTML = `Gần đúng (Khớp ${bestScore}%). Bạn nói: <strong class="font-hanzi text-sm">${escapeHtml(bestText)}</strong> • Mẫu: <strong class="font-hanzi">${escapeHtml(targetHanzi)}</strong>`;
          } else {
            resultEl.className = 'text-xs rounded-xl px-3 py-2 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300';
            resultEl.innerHTML = `Chưa khớp (${bestScore}%). Bạn nói: <strong class="font-hanzi text-sm">${escapeHtml(bestText || '—')}</strong> • Mẫu: <strong class="font-hanzi">${escapeHtml(targetHanzi)}</strong>`;
          }
        }
        cleanup();
      };

      rec.onerror = (event) => {
        const errCode = event?.error || '';
        const msg = errCode === 'not-allowed'
          ? 'Bạn chưa cấp quyền Micro cho trình duyệt.'
          : errCode === 'no-speech'
            ? 'Không nghe thấy giọng nói. Hãy thử đọc lại gần micro hơn.'
            : `Lỗi nhận diện giọng nói: ${errCode || 'không xác định'}.`;
        if (resultEl) {
          resultEl.classList.remove('hidden');
          resultEl.className = 'text-xs rounded-xl px-3 py-2 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300';
          resultEl.textContent = msg;
        } else {
          showToast(msg, 'info');
        }
        cleanup();
      };

      rec.onend = cleanup;

      try {
        rec.start();
      } catch (err) {
        cleanup();
        showToast('Không thể khởi động Micro. Vui lòng thử lại.', 'error');
      }
    }

    const HSK_STARTER_PACKS = [
      {
        id: 'hsk12_core',
        type: 'vocab',
        title: 'HSK 1–2 Nền tảng cốt lõi',
        badge: 'HSK 1–2 • 12 từ',
        description: 'Các động từ, tính từ và cụm từ thiết yếu kèm câu ví dụ thực tế (thích hợp luyện Cloze).',
        items: [
          { hanzi: '喜欢', pinyin: 'xǐhuan', meaning: 'thích', pos: 'Động từ', hsk: 'HSK 1', topic: 'Giao tiếp', lesson: '1', examples: [{ zh: '我很喜欢学中文。', pinyin: 'Wǒ hěn xǐhuan xué Zhōngwén.', vi: 'Tôi rất thích học tiếng Trung.' }] },
          { hanzi: '认识', pinyin: 'rènshi', meaning: 'quen biết', pos: 'Động từ', hsk: 'HSK 1', topic: 'Giao tiếp', lesson: '1', examples: [{ zh: '很高兴认识你。', pinyin: 'Hěn gāoxìng rènshi nǐ.', vi: 'Rất vui được làm quen với bạn.' }] },
          { hanzi: '朋友', pinyin: 'péngyou', meaning: 'bạn bè', pos: 'Danh từ', hsk: 'HSK 1', topic: 'Giao tiếp', lesson: '1', examples: [{ zh: '他是我的好朋友。', pinyin: 'Tā shì wǒ de hǎo péngyou.', vi: 'Anh ấy là bạn tốt của tôi.' }] },
          { hanzi: '工作', pinyin: 'gōngzuò', meaning: 'làm việc, công việc', pos: 'Động từ', hsk: 'HSK 1', topic: 'Công việc', lesson: '2', examples: [{ zh: '你在哪儿工作？', pinyin: 'Nǐ zài nǎr gōngzuò?', vi: 'Bạn làm việc ở đâu?' }] },
          { hanzi: '学习', pinyin: 'xuéxí', meaning: 'học tập', pos: 'Động từ', hsk: 'HSK 1', topic: 'Học tập', lesson: '2', examples: [{ zh: '我每天学习汉语。', pinyin: 'Wǒ měitiān xuéxí Hànyǔ.', vi: 'Tôi học tiếng Hán mỗi ngày.' }] },
          { hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị', pos: 'Động từ', hsk: 'HSK 2', topic: 'Sinh hoạt', lesson: '3', examples: [{ zh: '我已经准备好了。', pinyin: 'Wǒ yǐjīng zhǔnbèi hǎo le.', vi: 'Tôi đã chuẩn bị xong rồi.' }] },
          { hanzi: '帮助', pinyin: 'bāngzhù', meaning: 'giúp đỡ', pos: 'Động từ', hsk: 'HSK 2', topic: 'Giao tiếp', lesson: '3', examples: [{ zh: '谢谢你的帮助。', pinyin: 'Xièxie nǐ de bāngzhù.', vi: 'Cảm ơn sự giúp đỡ của bạn.' }] },
          { hanzi: '觉得', pinyin: 'juéde', meaning: 'cảm thấy, cho rằng', pos: 'Động từ', hsk: 'HSK 2', topic: 'Giao tiếp', lesson: '4', examples: [{ zh: '我觉得今天很冷。', pinyin: 'Wǒ juéde jīntiān hěn lěng.', vi: 'Tôi cảm thấy hôm nay rất lạnh.' }] },
          { hanzi: '希望', pinyin: 'xīwàng', meaning: 'hy vọng', pos: 'Động từ', hsk: 'HSK 2', topic: 'Giao tiếp', lesson: '4', examples: [{ zh: '我希望明天不下雨。', pinyin: 'Wǒ xīwàng míngtiān bú xiàyǔ.', vi: 'Tôi hy vọng ngày mai không mưa.' }] },
          { hanzi: '介绍', pinyin: 'jièshào', meaning: 'giới thiệu', pos: 'Động từ', hsk: 'HSK 2', topic: 'Giao tiếp', lesson: '5', examples: [{ zh: '请让我介绍一下。', pinyin: 'Qǐng ràng wǒ jièshào yíxià.', vi: 'Xin hãy để tôi giới thiệu một chút.' }] },
          { hanzi: '便宜', pinyin: 'piányi', meaning: 'rẻ', pos: 'Tính từ', hsk: 'HSK 2', topic: 'Mua sắm', lesson: '5', examples: [{ zh: '这件衣服很便宜。', pinyin: 'Zhè jiàn yīfu hěn piányi.', vi: 'Bộ quần áo này rất rẻ.' }] },
          { hanzi: '运动', pinyin: 'yùndòng', meaning: 'vận động, thể thao', pos: 'Động từ', hsk: 'HSK 2', topic: 'Sức khỏe', lesson: '6', examples: [{ zh: '我喜欢早上运动。', pinyin: 'Wǒ xǐhuan zǎoshang yùndòng.', vi: 'Tôi thích tập thể dục buổi sáng.' }] }
        ]
      },
      {
        id: 'hsk3_daily',
        type: 'vocab',
        title: 'HSK 3 Giao tiếp & Đời sống',
        badge: 'HSK 3 • 12 từ',
        description: 'Từ vựng HSK 3 hay gặp trong hội thoại công việc, du lịch và diễn đạt cảm xúc.',
        items: [
          { hanzi: '决定', pinyin: 'juédìng', meaning: 'quyết định', pos: 'Động từ', hsk: 'HSK 3', topic: 'Công việc', lesson: '1', examples: [{ zh: '我决定去北京学习。', pinyin: 'Wǒ juédìng qù Běijīng xuéxí.', vi: 'Tôi quyết định đi Bắc Kinh học.' }] },
          { hanzi: '影响', pinyin: 'yǐngxiǎng', meaning: 'ảnh hưởng', pos: 'Động từ', hsk: 'HSK 3', topic: 'Công việc', lesson: '2', examples: [{ zh: '天气会影响我们的计划。', pinyin: 'Tiānqì huì yǐngxiǎng wǒmen de jìhuà.', vi: 'Thời tiết sẽ ảnh hưởng đến kế hoạch của chúng ta.' }] },
          { hanzi: '解决', pinyin: 'jiějué', meaning: 'giải quyết', pos: 'Động từ', hsk: 'HSK 3', topic: 'Công việc', lesson: '2', examples: [{ zh: '这个问题很容易解决。', pinyin: 'Zhège wèntí hěn róngyì jiějué.', vi: 'Vấn đề này rất dễ giải quyết.' }] },
          { hanzi: '关心', pinyin: 'guānxīn', meaning: 'quan tâm', pos: 'Động từ', hsk: 'HSK 3', topic: 'Gia đình', lesson: '3', examples: [{ zh: '妈妈很关心我的身体。', pinyin: 'Māma hěn guānxīn wǒ de shēntǐ.', vi: 'Mẹ rất quan tâm đến sức khỏe của tôi.' }] },
          { hanzi: '安静', pinyin: 'ānjìng', meaning: 'yên tĩnh', pos: 'Tính từ', hsk: 'HSK 3', topic: 'Sinh hoạt', lesson: '3', examples: [{ zh: '图书馆里非常安静。', pinyin: 'Túshūguǎn lǐ fēicháng ānjìng.', vi: 'Trong thư viện vô cùng yên tĩnh.' }] },
          { hanzi: '变化', pinyin: 'biànhuà', meaning: 'thay đổi, biến hóa', pos: 'Danh từ', hsk: 'HSK 3', topic: 'Sinh hoạt', lesson: '4', examples: [{ zh: '这里的变化真大。', pinyin: 'Zhèlǐ de biànhuà zhēn dà.', vi: 'Sự thay đổi ở đây thật lớn.' }] },
          { hanzi: '清楚', pinyin: 'qīngchu', meaning: 'rõ ràng', pos: 'Tính từ', hsk: 'HSK 3', topic: 'Học tập', lesson: '4', examples: [{ zh: '老师讲得很清楚。', pinyin: 'Lǎoshī jiǎng de hěn qīngchu.', vi: 'Giáo viên giảng rất rõ ràng.' }] },
          { hanzi: '方便', pinyin: 'fāngbiàn', meaning: 'thuận tiện', pos: 'Tính từ', hsk: 'HSK 3', topic: 'Du lịch', lesson: '5', examples: [{ zh: '坐地铁去机场很方便。', pinyin: 'Zuò dìtiě qù jīchǎng hěn fāngbiàn.', vi: 'Đi tàu điện ngầm ra sân bay rất tiện.' }] },
          { hanzi: '满意', pinyin: 'mǎnyì', meaning: 'hài lòng', pos: 'Tính từ', hsk: 'HSK 3', topic: 'Mua sắm', lesson: '5', examples: [{ zh: '我对这个结果很满意。', pinyin: 'Wǒ duì zhège jiéguǒ hěn mǎnyì.', vi: 'Tôi rất hài lòng với kết quả này.' }] },
          { hanzi: '记得', pinyin: 'jìde', meaning: 'nhớ (không quên)', pos: 'Động từ', hsk: 'HSK 3', topic: 'Học tập', lesson: '6', examples: [{ zh: '你还记得他的名字吗？', pinyin: 'Nǐ hái jìde tā de míngzi ma?', vi: 'Bạn còn nhớ tên anh ấy không?' }] },
          { hanzi: '选择', pinyin: 'xuǎnzé', meaning: 'lựa chọn', pos: 'Động từ', hsk: 'HSK 3', topic: 'Công việc', lesson: '6', examples: [{ zh: '这是一个很好的选择。', pinyin: 'Zhè shì yí gè hěn hǎo de xuǎnzé.', vi: 'Đây là một lựa chọn rất tốt.' }] },
          { hanzi: '努力', pinyin: 'nǔlì', meaning: 'nỗ lực, cố gắng', pos: 'Tính từ', hsk: 'HSK 3', topic: 'Học tập', lesson: '7', examples: [{ zh: '他学习一直很努力。', pinyin: 'Tā xuéxí yìzhí hěn nǔlì.', vi: 'Anh ấy học tập luôn rất nỗ lực.' }] }
        ]
      },
      {
        id: 'hsk3_grammar',
        type: 'grammar',
        title: 'HSK 3 Ngữ pháp trọng tâm',
        badge: 'HSK 3 • 5 cấu trúc',
        description: '5 mẫu câu kinh điển của HSK 3 kèm sẵn câu luyện dịch để ôn tập & trộn hỗn hợp ngay.',
        items: [
          {
            name: 'Vì... nên...',
            formula: '因为...所以...',
            note: 'Biểu thị quan hệ nhân quả. Có thể dùng cả cặp hoặc lược bỏ một vế.',
            sentences: [
              { vi: 'Vì hôm nay trời mưa, nên tôi ở nhà đọc sách.', zh: '因为今天下雨，所以我在家看书。' },
              { vi: 'Vì anh ấy rất bận, nên không thể đến tham gia.', zh: '因为他很忙，所以不能来参加。' },
              { vi: 'Vì tiếng Trung rất thú vị, nên tôi học mỗi ngày.', zh: '因为中文很有意思，所以我每天都学。' }
            ]
          },
          {
            name: 'Ngày càng...',
            formula: '越来越...',
            note: 'Biểu thị mức độ tăng dần theo thời gian (越来越 + Tính từ / Động từ tâm lý).',
            sentences: [
              { vi: 'Tiếng Trung của bạn nói ngày càng tốt.', zh: '你的中文说得越来越好。' },
              { vi: 'Thời tiết ngày càng lạnh rồi.', zh: '天气越来越冷了。' },
              { vi: 'Tôi ngày càng thích thành phố này.', zh: '我越来越喜欢这个城市了。' }
            ]
          },
          {
            name: 'Ngoài... ra, còn...',
            formula: '除了...以外，还...',
            note: 'Bổ sung thêm nội dung cùng loại phía sau.',
            sentences: [
              { vi: 'Ngoài tiếng Trung ra, tôi còn biết nói tiếng Anh.', zh: '除了中文以外，我还会说英文。' },
              { vi: 'Ngoài táo ra, cô ấy còn mua một ít chuối.', zh: '除了苹果以外，她还买了一些香蕉。' },
              { vi: 'Ngoài cuối tuần ra, ngày nào tôi cũng đi làm.', zh: '除了周末以外，我每天都去上班。' }
            ]
          },
          {
            name: 'Vừa... vừa...',
            formula: '一边...一边...',
            note: 'Hai hành động diễn ra đồng thời cùng một lúc.',
            sentences: [
              { vi: 'Anh ấy thích vừa nghe nhạc vừa làm bài tập.', zh: '他喜欢一边听音乐一边做作业。' },
              { vi: 'Chúng ta vừa ăn cơm vừa nói chuyện nhé.', zh: '我们一边吃饭一边聊天吧。' },
              { vi: 'Tôi vừa uống cà phê vừa đọc báo.', zh: '我一边喝咖啡一边看报纸。' }
            ]
          },
          {
            name: 'Càng... càng...',
            formula: '越...越...',
            note: 'Biểu thị sự biến đổi của vế sau phụ thuộc vào mức độ của vế trước.',
            sentences: [
              { vi: 'Mưa càng rơi càng lớn.', zh: '雨越下越大。' },
              { vi: 'Bạn càng luyện viết nhiều, chữ Hán càng đẹp.', zh: '你越练习写，汉字越好看。' },
              { vi: 'Cuốn sách này càng đọc càng thấy hay.', zh: '这本书越看越有意思。' }
            ]
          }
        ]
      }
    ];

    function renderStarterPacksModal() {
      const listEl = document.getElementById('starter-packs-list');
      if (!listEl) return;

      const existingHanzi = new Set(state.vocab.map(v => String(v.hanzi || '').trim()));
      const existingFormulas = new Set(state.grammar.map(g => normalizeChinese(g.formula)));

      listEl.innerHTML = HSK_STARTER_PACKS.map(pack => {
        const newCount = pack.type === 'vocab'
          ? pack.items.filter(it => !existingHanzi.has(String(it.hanzi || '').trim())).length
          : pack.items.filter(it => !existingFormulas.has(normalizeChinese(it.formula))).length;
        const total = pack.items.length;
        return `
          <div class="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="font-semibold text-sm text-slate-900 dark:text-white">${escapeHtml(pack.title)}</h4>
                <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">${escapeHtml(pack.badge)}</span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(pack.description)}</p>
              <div class="text-[11px] font-medium ${newCount > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}">
                ${newCount > 0 ? `Có thể nạp thêm ${newCount}/${total} mục mới` : 'Bạn đã có toàn bộ các mục trong gói này'}
              </div>
            </div>
            <button type="button" data-import-pack="${pack.id}" ${newCount === 0 ? 'disabled' : ''}
              class="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition shrink-0 ${newCount > 0
                ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'}">
              ${newCount > 0 ? `Nạp +${newCount} mục` : 'Đã nạp đủ'}
            </button>
          </div>
        `;
      }).join('');

      listEl.querySelectorAll('[data-import-pack]').forEach(btn => {
        btn.addEventListener('click', () => {
          importStarterPack(btn.dataset.importPack);
        });
      });
    }

    function importStarterPack(packId) {
      const pack = HSK_STARTER_PACKS.find(p => p.id === packId);
      if (!pack) return;
      let added = 0;

      if (pack.type === 'vocab') {
        const existing = new Set(state.vocab.map(v => String(v.hanzi || '').trim()));
        pack.items.forEach(it => {
          const h = String(it.hanzi || '').trim();
          if (!h || existing.has(h)) return;
          existing.add(h);
          state.vocab.unshift({
            id: generateId('v'),
            hanzi: h,
            pinyin: it.pinyin || '',
            meaning: it.meaning || '',
            pos: it.pos || '',
            topic: it.topic || '',
            hsk: it.hsk || '',
            lesson: it.lesson || '',
            note: '',
            examples: Array.isArray(it.examples) ? it.examples : [],
            learned: false,
            correctCount: 0,
            wrongCount: 0,
            srsLevel: 0,
            intervalDays: 0,
            nextReview: 0,
            createdAt: Date.now()
          });
          if (it.topic && !state.topics.includes(it.topic)) {
            state.topics.push(it.topic);
          }
          added++;
        });
        if (added > 0) {
          saveTopics();
          saveVocab();
          if (typeof renderTopicSelects === 'function') renderTopicSelects();
          if (typeof renderLessonSelects === 'function') renderLessonSelects();
          if (typeof renderVocabList === 'function') renderVocabList();
        }
      } else if (pack.type === 'grammar') {
        const existing = new Set(state.grammar.map(g => normalizeChinese(g.formula)));
        pack.items.forEach(it => {
          const norm = normalizeChinese(it.formula);
          if (!norm || existing.has(norm)) return;
          existing.add(norm);
          state.grammar.unshift({
            id: generateId('g'),
            name: it.name,
            formula: it.formula,
            note: it.note || '',
            sentences: Array.isArray(it.sentences) ? it.sentences : [],
            learned: false,
            srsLevel: 0,
            intervalDays: 0,
            nextReviewAt: 0,
            lastReviewedAt: 0,
            createdAt: Date.now()
          });
          added++;
        });
        if (added > 0) {
          saveGrammar();
          if (typeof renderGrammarList === 'function') renderGrammarList();
          if (typeof renderPracticeSelector === 'function') renderPracticeSelector();
        }
      }

      renderStarterPacksModal();
      if (added > 0) {
        showToast(`Đã nạp ${added} mục từ "${pack.title}" vào kho học!`, 'success');
      } else {
        showToast('Tất cả mục trong gói này đã có sẵn trong kho của bạn.', 'info');
      }
    }

