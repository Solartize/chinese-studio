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
    const OPENROUTER_MODELS_CACHE_KEY = 'hanzi_studio_openrouter_free_models_v1';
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
      quizFormat: 'choice', // 'choice' | 'typing' | 'flashcard' | 'handwriting'
      quizDirection: 'zh-vi', // 'zh-vi' | 'vi-zh'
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
        mode: 'quick10', // 'quick10' | 'all' | 'missed'
        questions: [],
        currentIndex: 0,
        score: 0,
        missed: [],
        answered: false,
        options: []
      },
      practice: {
        currentGrammarId: null,
        activeSentences: [] // Array of { vi, zh }
      },
      revealedGrammarIds: new Set()
    };

    // =========================================================================
    // 3. UTILITIES (Storage, Shuffle, Normalize, Toast, Confirm, Gemini API)
    // =========================================================================
    function generateId(prefix = 'id') {
      return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    }

    function normalizeGrammarItem(item) {
      const meaning = String(item?.meaning || '').trim();
      const name = String(item?.name || item?.title || meaning || '').trim();
      const formula = String(item?.formula || item?.pattern || '').trim();
      return {
        ...item,
        id: item?.id || generateId('g'),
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
        id: item?.id || generateId('v'),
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
        interval: Math.max(0, Number(item?.interval) || 0),
        repetition: Math.max(0, Number(item?.repetition) || 0),
        easeFactor: Number(item?.easeFactor) > 0 ? Number(item.easeFactor) : 2.5,
        nextReview: Number(item?.nextReview) || 0
      };
    }

    function convertNumberedPinyinToToneMarks(input) {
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
        let syl = rawSyl.replace(/v/g, 'ü').replace(/V/g, 'Ü');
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
        state.vocab = [...STARTER_VOCAB];
        state.grammar = JSON.parse(JSON.stringify(STARTER_GRAMMAR));
        state.topics = [...DEFAULT_TOPICS];
      }
    }

    function saveTopics() {
      localStorage.setItem(STORAGE_KEY_TOPICS, JSON.stringify(state.topics));
    }

    function saveVocab() {
      localStorage.setItem(STORAGE_KEY_VOCAB, JSON.stringify(state.vocab));
      updateBadges();
    }

    function saveGrammar() {
      localStorage.setItem(STORAGE_KEY_GRAMMAR, JSON.stringify(state.grammar));
      updateBadges();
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
      lucide.createIcons();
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
    // 3A. HYBRID OPENROUTER AI HELPER (10s TIMEOUT + FREE MODEL DISCOVERY)
    // =========================================================================
    function extractJSONFromText(rawText) {
      const cleaned = String(rawText || '').trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '')
        .trim();
      try {
        return JSON.parse(cleaned);
      } catch (_) {
        const startArr = cleaned.indexOf('[');
        const startObj = cleaned.indexOf('{');
        const start = (startArr !== -1 && (startObj === -1 || startArr < startObj)) ? startArr : startObj;
        const end = start === startArr ? cleaned.lastIndexOf(']') : cleaned.lastIndexOf('}');
        if (start !== -1 && end > start) {
          return JSON.parse(cleaned.slice(start, end + 1));
        }
        throw new Error('Invalid JSON');
      }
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

    window.speakChinese = function(text) {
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
    };

    async function fetchOpenRouterFreeModels() {
      const priorityOrder = ['qwen', 'deepseek', 'gemma', 'llama', 'mistral'];
      const excludedKeywords = ['toolcall', 'guard', 'moderation', 'embed', 'rerank', 'whisper', 'tts', 'image', 'vl'];
      const ONE_HOUR_MS = 3600 * 1000;

      try {
        const cachedRaw = sessionStorage.getItem(OPENROUTER_MODELS_CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (cached && Array.isArray(cached.models) && cached.models.length > 0 && (Date.now() - cached.timestamp) < ONE_HOUR_MS) {
            return cached.models;
          }
        }
      } catch (_) {}

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      try {
        const res = await fetch('https://openrouter.ai/api/v1/models', { signal: controller.signal });
        if (!res.ok) throw new Error(`Không thể tải danh sách model (HTTP ${res.status})`);
        const json = await res.json();
        const list = Array.isArray(json?.data) ? json.data : [];

        const freeModels = list
          .filter(m => {
            if (m?.pricing?.prompt !== "0" || m?.pricing?.completion !== "0" || !m?.id) return false;
            const idLower = m.id.toLowerCase();
            return !excludedKeywords.some(kw => idLower.includes(kw));
          })
          .sort((a, b) => {
            const idA = a.id.toLowerCase();
            const idB = b.id.toLowerCase();
            const rankA = priorityOrder.findIndex(k => idA.includes(k));
            const rankB = priorityOrder.findIndex(k => idB.includes(k));
            const normA = rankA === -1 ? 99 : rankA;
            const normB = rankB === -1 ? 99 : rankB;
            return normA - normB;
          })
          .slice(0, 5)
          .map(m => m.id);

        if (freeModels.length === 0) {
          throw new Error('Không tìm thấy model chat miễn phí phù hợp trên OpenRouter.');
        }
        try {
          sessionStorage.setItem(OPENROUTER_MODELS_CACHE_KEY, JSON.stringify({
            timestamp: Date.now(),
            models: freeModels
          }));
        } catch (_) {}
        return freeModels;
      } finally {
        clearTimeout(timeoutId);
      }
    }

    async function callOpenRouterFreeJSON(systemInstruction, prompt, apiKey, timeoutMs = 15000) {
      const models = await fetchOpenRouterFreeModels();
      let lastErr = null;

      for (const model of models.slice(0, 5)) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

        try {
          const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey}`,
              'HTTP-Referer': window.location.origin && window.location.origin !== 'null' ? window.location.origin : 'https://localhost',
              'X-Title': 'Hanzi & Grammar Studio'
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: prompt }
              ],
              temperature: 0.5
            }),
            signal: controller.signal
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            const errMsg = errData?.error?.message || `HTTP ${res.status} ${res.statusText || ''}`.trim();
            throw new Error(`${model}: ${errMsg}`);
          }

          const data = await res.json();
          const content = data?.choices?.[0]?.message?.content;
          if (!content) throw new Error(`${model}: API không trả về nội dung hợp lệ.`);
          return extractJSONFromText(content);
        } catch (err) {
          lastErr = (err && err.name === 'AbortError')
            ? new Error(`${model}: Quá thời gian chờ (${Math.round(timeoutMs / 1000)}s)`)
            : err;
        } finally {
          clearTimeout(timeoutId);
        }
      }

      throw lastErr || new Error('Cả 5 model miễn phí trên OpenRouter đều thất bại.');
    }

    async function generateSentencesWithOpenRouter(grammar, apiKey) {
      const title = String(grammar.title || grammar.name || '').trim();
      const meaning = String(grammar.meaning || title).trim();
      const formula = String(grammar.formula || grammar.pattern || '').trim();
      const note = String(grammar.note || '').trim();

      const prompt = `Hãy tạo đúng 5 câu tiếng Việt tự nhiên và 5 đáp án dịch tiếng Trung giản thể chuẩn xác cho cấu trúc ngữ pháp sau:
- Tên cấu trúc (title): ${title}
- Nghĩa / khuôn câu (meaning): ${meaning}
- Công thức tiếng Trung (formula): ${formula}
${note ? `- Ghi chú: ${note}` : ''}

Chỉ trả về duy nhất mảng JSON gồm 5 phần tử theo định dạng:
[{"vi": "...", "zh": "..."}]
Không thêm markdown \`\`\`json hay giải thích ngoài lề.`;

      const parsed = await callOpenRouterFreeJSON(
        'Bạn là giáo viên dạy tiếng Trung chuyên nghiệp cho người Việt. Luôn trả về JSON hợp lệ.',
        prompt,
        apiKey,
        15000
      );

      const valid = Array.isArray(parsed)
        ? parsed.filter(item => item && typeof item.vi === 'string' && typeof item.zh === 'string' && item.vi.trim() && item.zh.trim())
        : [];
      if (valid.length === 0) {
        throw new Error('AI không trả về danh sách câu hợp lệ.');
      }
      return valid.slice(0, 5).map(item => ({ vi: item.vi.trim(), zh: item.zh.trim() }));
    }

    // =========================================================================
    // 4. THEME & NAVIGATION
    // =========================================================================
    function initTheme() {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      if (saved === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }

    function toggleTheme() {
      const isDark = document.documentElement.classList.toggle('dark');
      localStorage.setItem(STORAGE_KEY_THEME, isDark ? 'dark' : 'light');
    }

    function switchTab(tabName) {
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

      if (tabName === 'quiz') {
        updateQuizDeckInfoUI();
        updateSrsDueButtonUI();
        if (state.vocab.length === 0) {
          document.getElementById('quiz-empty').classList.remove('hidden');
          document.getElementById('quiz-stage').classList.add('hidden');
          document.getElementById('quiz-summary').classList.add('hidden');
          document.getElementById('flashcard-area')?.classList.add('hidden');
          document.getElementById('hw-mode-area')?.classList.add('hidden');
        } else {
          document.getElementById('quiz-empty').classList.add('hidden');
        }
      } else if (tabName === 'practice') {
        renderPracticeSelector();
      }
      lucide.createIcons();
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

    function updateBadges() {
      document.getElementById('badge-vocab-count').textContent = state.vocab.length;
      document.getElementById('badge-grammar-count').textContent = state.grammar.length;
      updateVocabProgressStats();
    }

    // =========================================================================
    // 5. TAB 1: KHO TỪ VỰNG & QUẢN LÝ CHỦ ĐỀ
    // =========================================================================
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
            <button type="button" onclick="deleteTopic('${escapeHtml(t).replace(/'/g, "\\'")}')" title="Xóa chủ đề" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition shrink-0">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        `;
      }).join('');
      lucide.createIcons();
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

    function updateBulkTopicBar() {
      const bar = document.getElementById('vocab-bulk-topic-bar');
      const countEl = document.getElementById('vocab-selected-count');
      if (!bar || !countEl) return;
      const count = state.selectedVocabIds.size;
      countEl.textContent = count;
      bar.classList.toggle('hidden', count === 0);
    }

    function updateVocabListFilterUI() {
      document.querySelectorAll('.vocab-list-filter-btn').forEach(btn => {
        const active = btn.dataset.vocabListFilter === state.vocabListFilter;
        btn.className = active
          ? 'vocab-list-filter-btn px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
          : 'vocab-list-filter-btn px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
    }

    function renderVocabList() {
      const container = document.getElementById('vocab-list');
      const rawQuery = (document.getElementById('vocab-search').value || '').trim();
      const normQuery = normalizeSearchText(rawQuery);
      const posFilter = (document.getElementById('vocab-filter-pos')?.value || 'all');
      const rawTopicFilter = (document.getElementById('vocab-filter-topic')?.value || '').trim();
      const normTopicFilter = normalizeSearchText(rawTopicFilter);
      const hskFilter = (document.getElementById('vocab-filter-hsk')?.value || 'all');
      const lessonFilter = (document.getElementById('vocab-filter-lesson')?.value || 'all');

      const filtered = state.vocab.filter(item => {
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
          normalizeSearchText(item.meaning).includes(normQuery) ||
          normalizeSearchText(itemPos).includes(normQuery) ||
          normalizeSearchText(item.topic || '').includes(normQuery) ||
          normalizeSearchText(item.hsk || '').includes(normQuery) ||
          (item.lesson ? normalizeSearchText(`bài ${item.lesson}`).includes(normQuery) : false) ||
          normalizeSearchText(item.note || '').includes(normQuery)
        );
      });

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500 dark:text-slate-400">
            ${state.vocab.length === 0 ? 'Chưa có Hán tự nào. Hãy thêm từ đầu tiên ở phía trên!' : 'Không tìm thấy Hán tự nào khớp với bộ lọc hiện tại.'}
          </div>`;
        updateBulkTopicBar();
        return;
      }

      container.innerHTML = filtered.map(item => {
        const posLabel = normalizePosLabel(item.pos || item.slot || '');
        const isChecked = state.selectedVocabIds.has(item.id);
        return `
          <div class="bg-white dark:bg-slate-900 rounded-2xl border ${isChecked ? 'border-indigo-400 dark:border-indigo-600 ring-1 ring-indigo-300 dark:ring-indigo-700' : 'border-slate-200 dark:border-slate-800'} p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-3">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-start gap-2.5">
                <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleSelectVocab('${item.id}')" title="Chọn để gán chủ đề" class="mt-1.5 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" />
                <div>
                  <div class="flex items-center gap-2">
                    <div class="font-hanzi text-3xl font-bold text-slate-900 dark:text-white leading-tight">${escapeHtml(item.hanzi)}</div>
                    <button type="button" onclick="speakChinese('${escapeHtml(item.hanzi).replace(/'/g, "\\'")}')" title="Nghe phát âm" class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition">
                      <i data-lucide="volume-2" class="w-4 h-4"></i>
                    </button>
                  </div>
                  ${state.showPinyinInList && item.pinyin ? `<div class="text-sm font-medium text-blue-600 dark:text-blue-400 mt-0.5">${escapeHtml(item.pinyin)}</div>` : ''}
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button onclick="editVocab('${item.id}')" title="Sửa" class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition">
                  <i data-lucide="pencil" class="w-4 h-4"></i>
                </button>
                <button onclick="deleteVocab('${item.id}')" title="Xóa" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition">
                  <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
            <div class="space-y-1.5">
              <div class="text-sm font-semibold text-slate-800 dark:text-slate-100">${escapeHtml(item.meaning)}</div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <button type="button" onclick="toggleVocabLearnedById('${item.id}')" title="Đổi trạng thái đã học" class="text-[10px] font-semibold px-2 py-0.5 rounded-full border transition cursor-pointer ${item.learned ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'}">
                  ${item.learned ? 'Đã học' : 'Chưa học'}
                </button>
                ${Number(item.wrongCount) > 0 ? `<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800">Sai ${Number(item.wrongCount)} lần</span>` : ''}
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
      lucide.createIcons();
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

      ensureTopicExists(topic);

      if (id) {
        const idx = state.vocab.findIndex(v => v.id === id);
        if (idx !== -1) {
          state.vocab[idx] = { ...state.vocab[idx], hanzi, pinyin, meaning, pos, slot: pos, topic, hsk, lesson, note };
          showToast('Đã cập nhật Hán tự.', 'success');
        }
        resetVocabForm();
      } else {
        state.vocab.unshift(normalizeVocabItem({ id: generateId('v'), hanzi, pinyin, meaning, pos, slot: pos, topic, hsk, lesson, note }));
        showToast(`Đã thêm "${hanzi}" vào kho từ vựng.`, 'success');
        document.getElementById('form-vocab').reset();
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
      document.getElementById('vocab-pos').value = normalizePosLabel(item.pos || item.slot || '');
      document.getElementById('vocab-topic').value = item.topic || '';
      document.getElementById('vocab-hsk').value = normalizeHskValue(item.hsk || '');
      document.getElementById('vocab-lesson').value = normalizeLessonValue(item.lesson || '');
      document.getElementById('vocab-note').value = item.note || '';
      document.getElementById('vocab-form-title').innerHTML = `<i data-lucide="pencil" class="w-5 h-5 text-amber-500"></i><span>Đang sửa Hán tự</span>`;
      document.getElementById('btn-vocab-submit').innerHTML = `<i data-lucide="check" class="w-4 h-4"></i><span>Cập nhật</span>`;
      document.getElementById('btn-vocab-cancel-edit').classList.remove('hidden');
      lucide.createIcons();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    function resetVocabForm() {
      document.getElementById('form-vocab').reset();
      document.getElementById('vocab-edit-id').value = '';
      document.getElementById('vocab-form-title').innerHTML = `<i data-lucide="plus-circle" class="w-5 h-5 text-blue-600 dark:text-blue-400"></i><span>Thêm Hán tự khó nhớ</span>`;
      document.getElementById('btn-vocab-submit').innerHTML = `<i data-lucide="save" class="w-4 h-4"></i><span>Lưu vào kho từ</span>`;
      document.getElementById('btn-vocab-cancel-edit').classList.add('hidden');
      lucide.createIcons();
    }

    async function handleVocabAIFill() {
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
      lucide.createIcons();

      try {
        const systemPrompt = 'Bạn là trợ lý từ điển tiếng Trung. Chỉ trả về đúng 1 JSON object hợp lệ, không giải thích thêm, không markdown.';
        const userPrompt = `Phân tích từ/cụm từ tiếng Trung "${hanzi}" và trả về JSON với đúng các trường:
{
  "pinyin": "pinyin có dấu thanh đầy đủ",
  "meaning": "nghĩa tiếng Việt ngắn gọn, tự nhiên",
  "pos": "chọn đúng 1 trong: Danh từ, Động từ, Tính từ, Trạng từ, Đại từ, Lượng từ, Cụm từ",
  "hsk": "chọn từ HSK 1 đến HSK 6 (nếu không thuộc HSK 1-6 thì để chuỗi rỗng)",
  "note": "mẹo nhớ chiết tự bộ thủ ngắn gọn bằng tiếng Việt"
}`;

        const res = await callOpenRouterFreeJSON(systemPrompt, userPrompt, apiKey);
        if (res?.pinyin) document.getElementById('vocab-pinyin').value = String(res.pinyin).trim();
        if (res?.meaning) document.getElementById('vocab-meaning').value = String(res.meaning).trim();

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
        lucide.createIcons();
      }
    }

    window.deleteVocab = function(id) {
      const item = state.vocab.find(v => v.id === id);
      if (!item) return;
      openConfirm('Xóa Hán tự', `Bạn có chắc muốn xóa "${item.hanzi}" khỏi kho từ vựng?`, () => {
        state.vocab = state.vocab.filter(v => v.id !== id);
        state.selectedVocabIds.delete(id);
        saveVocab();
        renderLessonSelects();
        renderVocabList();
        updateQuizDeckInfoUI();
        showToast(`Đã xóa "${item.hanzi}".`, 'info');
      });
    };

    // =========================================================================
    // 6. TAB 2: ÔN TẬP HÁN TỰ (HANZI QUIZ)
    // =========================================================================
    function updatePinyinModeUI() {
      document.querySelectorAll('.pinyin-mode-btn').forEach(btn => {
        const active = btn.dataset.pinyinMode === state.pinyinQuizMode;
        btn.className = active
          ? 'pinyin-mode-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
          : 'pinyin-mode-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
      if (state.quiz.active) {
        renderCurrentQuizPinyin();
      }
      const hwArea = document.getElementById('hw-mode-area');
      if (hwArea && !hwArea.classList.contains('hidden')) {
        updateHwPinyinDisplay();
      }
    }

    function updateVocabFilterUI() {
      document.querySelectorAll('.vocab-filter-btn').forEach(btn => {
        const active = btn.dataset.vocabFilter === state.vocabFilter;
        btn.className = active
          ? 'vocab-filter-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
          : 'vocab-filter-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
    }

    function getFilteredVocab() {
      return state.vocab.filter(v => {
        if (state.vocabFilter === 'unlearned' && v.learned) return false;
        if (state.vocabFilter === 'learned' && !v.learned) return false;
        const vPos = normalizePosLabel(v.pos || v.slot || '');
        if (state.quizPosFilter && state.quizPosFilter !== 'all' && vPos !== state.quizPosFilter) return false;
        if (state.quizTopicFilter === '__none__' && v.topic) return false;
        if (state.quizTopicFilter && state.quizTopicFilter !== 'all' && state.quizTopicFilter !== '__none__' && v.topic !== state.quizTopicFilter) return false;
        if (state.quizHskFilter && state.quizHskFilter !== 'all' && (v.hsk || '') !== state.quizHskFilter) return false;
        if (state.quizLessonFilter && state.quizLessonFilter !== 'all' && (v.lesson || '') !== state.quizLessonFilter) return false;
        return true;
      });
    }

    function updateQuizDeckInfoUI() {
      const el = document.getElementById('quiz-deck-info');
      if (!el) return;
      const count = getFilteredVocab().length;
      const parts = [`Đang ôn: ${count} thẻ`];
      if (state.quizPosFilter && state.quizPosFilter !== 'all') {
        parts.push(`Loại: ${state.quizPosFilter}`);
      }
      if (state.quizTopicFilter === '__none__') {
        parts.push('Chủ đề: Chưa phân loại');
      } else if (state.quizTopicFilter && state.quizTopicFilter !== 'all') {
        parts.push(`Chủ đề: ${state.quizTopicFilter}`);
      }
      if (state.quizHskFilter && state.quizHskFilter !== 'all') {
        parts.push(state.quizHskFilter);
      }
      if (state.quizLessonFilter && state.quizLessonFilter !== 'all') {
        parts.push(`Bài ${state.quizLessonFilter}`);
      }
      el.textContent = parts.join(' - ');
      updateWrongQuizButtonUI();
      updateSrsDueButtonUI();
    }

    function updateWrongQuizButtonUI() {
      const countEl = document.getElementById('quiz-wrong-count');
      if (!countEl) return;
      const wrongTotal = state.vocab.filter(v => (Number(v.wrongCount) || 0) > 0).length;
      countEl.textContent = String(wrongTotal);
    }

    function getSrsDueVocabList() {
      const now = Date.now();
      return getFilteredVocab().filter(v => {
        const hasHistory = Boolean(v.learned) || (Number(v.repetition) || 0) > 0 || (Number(v.nextReview) || 0) > 0;
        return hasHistory && (Number(v.nextReview) || 0) <= now;
      });
    }

    function updateSrsDueButtonUI() {
      const countEl = document.getElementById('quiz-srs-due-count');
      if (!countEl) return;
      countEl.textContent = String(getSrsDueVocabList().length);
    }

    window.toggleVocabLearnedById = function(id) {
      const target = state.vocab.find(v => v.id === id);
      if (!target) return;
      toggleVocabLearned(target);
      updateQuizDeckInfoUI();
    };

    function updateLearnedToggleButton(btn, isLearned) {
      if (!btn) return;
      if (isLearned) {
        btn.className = 'px-2.5 py-1 rounded-full text-xs font-semibold border transition flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50';
        btn.innerHTML = `<i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i><span>Đã học</span>`;
      } else {
        btn.className = 'px-2.5 py-1 rounded-full text-xs font-medium border transition flex items-center gap-1 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700';
        btn.innerHTML = `<i data-lucide="circle" class="w-3.5 h-3.5"></i><span>Chưa học</span>`;
      }
      lucide.createIcons();
    }

    function toggleVocabLearned(vocabItem) {
      if (!vocabItem) return;
      const target = state.vocab.find(v => v.id === vocabItem.id) || state.vocab.find(v => v.hanzi === vocabItem.hanzi);
      if (!target) return;
      target.learned = !target.learned;
      vocabItem.learned = target.learned;
      if (target.learned) {
        target.wrongCount = 0;
        vocabItem.wrongCount = 0;
      }
      saveVocab();
      renderVocabList();
      updateVocabProgressStats();
      updateWrongQuizButtonUI();
      return target.learned;
    }

    function updateQuizLearnedBtn() {
      const q = state.quiz.questions[state.quiz.currentIndex];
      const btn = document.getElementById('btn-quiz-toggle-learned');
      if (!q || !btn) return;
      const actual = state.vocab.find(v => v.id === q.id) || q;
      updateLearnedToggleButton(btn, Boolean(actual.learned));
    }

    function updateQuizFormatUI() {
      document.querySelectorAll('.quiz-format-btn').forEach(btn => {
        const active = btn.dataset.quizFormat === state.quizFormat;
        btn.className = active
          ? 'quiz-format-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
          : 'quiz-format-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
    }

    function updateQuizDirectionUI() {
      document.querySelectorAll('.quiz-dir-btn').forEach(btn => {
        const active = btn.dataset.quizDir === state.quizDirection;
        btn.className = active
          ? 'quiz-dir-btn px-3 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
          : 'quiz-dir-btn px-3 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
    }

    const SRS_STEPS_DAYS = [1, 3, 7, 15];

    function recordVocabAnswerResult(vocabItem, isCorrect) {
      if (!vocabItem) return;
      const target = state.vocab.find(v => v.id === vocabItem.id) || state.vocab.find(v => v.hanzi === vocabItem.hanzi);
      if (!target) return;

      let ease = Number(target.easeFactor) > 0 ? Number(target.easeFactor) : 2.5;
      let rep = Math.max(0, Number(target.repetition) || 0);
      let interval = Math.max(0, Number(target.interval) || 0);

      if (isCorrect) {
        target.correctStreak = (Number(target.correctStreak) || 0) + 1;
        rep += 1;
        if (rep <= SRS_STEPS_DAYS.length) {
          interval = SRS_STEPS_DAYS[rep - 1];
        } else {
          interval = Math.max(15, Math.round(interval * ease));
        }
        ease = Math.min(3.0, +(ease + 0.05).toFixed(2));
        target.nextReview = Date.now() + interval * 24 * 60 * 60 * 1000;

        if ((Number(target.wrongCount) || 0) > 0) {
          target.wrongCount = Math.max(0, (Number(target.wrongCount) || 0) - 1);
        }
        if (state.autoMarkLearned && target.correctStreak >= 2 && !target.learned) {
          target.learned = true;
          target.wrongCount = 0;
          showToast(`Đã tự động đánh dấu "${target.hanzi}" là Đã học!`, 'success');
        }
      } else {
        target.correctStreak = 0;
        rep = 0;
        interval = 0;
        ease = Math.max(1.3, +(ease - 0.2).toFixed(2));
        target.nextReview = Date.now();
        target.wrongCount = (Number(target.wrongCount) || 0) + 1;
      }

      target.repetition = rep;
      target.interval = interval;
      target.easeFactor = ease;

      vocabItem.correctStreak = target.correctStreak;
      vocabItem.wrongCount = target.wrongCount;
      vocabItem.learned = target.learned;
      vocabItem.repetition = rep;
      vocabItem.interval = interval;
      vocabItem.easeFactor = ease;
      vocabItem.nextReview = target.nextReview;

      saveVocab();
      renderVocabList();
      updateVocabProgressStats();
      updateWrongQuizButtonUI();
      updateSrsDueButtonUI();
    }

    function pickUniqueMeaningDistractors(targetItem, count = 3) {
      const targetMeaning = String(targetItem.meaning || '').trim().toLowerCase();
      const targetPos = normalizePosLabel(targetItem.pos || targetItem.slot || '');
      const usedMeanings = new Set([targetMeaning]);
      const usedHanzi = new Set([String(targetItem.hanzi || '').trim()]);
      const picked = [];
      const pickedIds = new Set([targetItem.id]);

      const allCandidates = shuffleArray(state.vocab.filter(v => v.id !== targetItem.id));
      const samePosCandidates = targetPos
        ? allCandidates.filter(v => normalizePosLabel(v.pos || v.slot || '') === targetPos)
        : [];
      const otherPosCandidates = targetPos
        ? allCandidates.filter(v => normalizePosLabel(v.pos || v.slot || '') !== targetPos)
        : allCandidates;

      const tryPickUnique = (list) => {
        for (const cand of list) {
          if (picked.length >= count) break;
          if (pickedIds.has(cand.id)) continue;
          const m = String(cand.meaning || '').trim().toLowerCase();
          const h = String(cand.hanzi || '').trim();
          if (!usedMeanings.has(m) && !usedHanzi.has(h)) {
            usedMeanings.add(m);
            usedHanzi.add(h);
            picked.push(cand);
            pickedIds.add(cand.id);
          }
        }
      };

      // Ưu tiên đáp án nhiễu cùng loại từ trước, sau đó mới lấy khác loại từ
      tryPickUnique(samePosCandidates);
      if (picked.length < count) tryPickUnique(otherPosCandidates);

      // Fallback chỉ khi kho từ có ít hơn 4 nghĩa khác nhau
      if (picked.length < count) {
        for (const cand of allCandidates) {
          if (picked.length >= count) break;
          if (!pickedIds.has(cand.id)) {
            picked.push(cand);
            pickedIds.add(cand.id);
          }
        }
      }
      return picked;
    }

    function startQuiz(mode, customList = null) {
      if (state.vocab.length === 0) {
        document.getElementById('quiz-empty').classList.remove('hidden');
        showToast('Kho từ vựng đang trống!', 'error');
        return;
      }

      const sourceList = customList || getFilteredVocab();
      if (sourceList.length === 0) {
        showToast('Không có từ nào phù hợp với bộ lọc hiện tại!', 'info');
        return;
      }

      const preserveOrder = mode === 'wrong';
      let pool = preserveOrder ? [...sourceList] : shuffleArray(sourceList);
      if (mode === 'quick10' && !customList) {
        pool = pool.slice(0, Math.min(10, pool.length));
      }

      if (state.quizFormat === 'handwriting') {
        startHandwritingMode(pool, preserveOrder);
        return;
      }
      if (state.quizFormat === 'flashcard') {
        startFlashcardMode(pool, mode);
        return;
      }

      state.quiz = {
        active: true,
        mode: mode,
        questions: pool,
        currentIndex: 0,
        score: 0,
        missed: [],
        answered: false,
        options: []
      };

      document.getElementById('hw-mode-area').classList.add('hidden');
      document.getElementById('flashcard-area')?.classList.add('hidden');
      document.getElementById('quiz-empty').classList.add('hidden');
      document.getElementById('quiz-summary').classList.add('hidden');
      document.getElementById('quiz-stage').classList.remove('hidden');

      renderQuizQuestion();
    }

    function startSrsDueQuiz() {
      const dueList = getSrsDueVocabList().sort((a, b) => (Number(a.nextReview) || 0) - (Number(b.nextReview) || 0));
      if (dueList.length === 0) {
        showToast('Tuyệt vời! Hôm nay không có từ nào đến hạn ôn tập.', 'info');
        return;
      }
      startQuiz('srs', dueList);
    }

    function startWrongVocabQuiz() {
      const wrongList = state.vocab
        .filter(v => (Number(v.wrongCount) || 0) > 0)
        .sort((a, b) => (Number(b.wrongCount) || 0) - (Number(a.wrongCount) || 0));
      if (wrongList.length === 0) {
        showToast('Chưa có từ nào từng trả lời sai!', 'info');
        return;
      }
      startQuiz('wrong', wrongList);
    }

    function renderCurrentQuizPinyin() {
      const q = state.quiz.questions[state.quiz.currentIndex];
      const pinyinEl = document.getElementById('quiz-pinyin');
      const noteEl = document.getElementById('quiz-note');
      if (!q) return;

      // Chiều Việt -> Hán: tuyệt đối không lộ Pinyin trước khi trả lời
      if (state.quizDirection === 'vi-zh' && !state.quiz.answered) {
        pinyinEl.textContent = '';
        noteEl.textContent = '';
        return;
      }

      const showPinyin = state.pinyinQuizMode === 'always' || (state.pinyinQuizMode === 'after' && state.quiz.answered);
      pinyinEl.textContent = showPinyin ? (q.pinyin || '') : '';
      noteEl.textContent = state.quiz.answered && q.note ? `Ghi chú: ${q.note}` : '';
    }

    function renderQuizQuestion() {
      const q = state.quiz.questions[state.quiz.currentIndex];
      const total = state.quiz.questions.length;
      state.quiz.answered = false;

      const modeLabels = {
        quick10: 'Quiz nhanh (10 từ)',
        all: 'Ôn toàn bộ kho từ',
        missed: 'Ôn lại từ sai',
        wrong: 'Ôn từ hay sai'
      };
      document.getElementById('quiz-mode-label').textContent = modeLabels[state.quiz.mode] || 'Ôn tập';
      document.getElementById('quiz-progress-text').textContent = `Câu ${state.quiz.currentIndex + 1} / ${total}`;
      document.getElementById('quiz-progress-bar').style.width = `${((state.quiz.currentIndex + 1) / total) * 100}%`;

      const promptEl = document.getElementById('quiz-hanzi');
      const speakBtn = document.getElementById('btn-quiz-speak');
      const useTyping = state.quizFormat === 'typing' || state.vocab.length < 4;

      if (state.quizDirection === 'vi-zh') {
        promptEl.className = 'text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white';
        promptEl.textContent = q.meaning;
        if (speakBtn) speakBtn.classList.add('hidden');
      } else {
        promptEl.className = 'font-hanzi text-6xl sm:text-7xl font-bold tracking-wide text-slate-900 dark:text-white select-all';
        promptEl.textContent = q.hanzi;
        if (speakBtn) speakBtn.classList.toggle('hidden', useTyping);
        if (state.autoSpeak && !useTyping && q?.hanzi) {
          speakChinese(q.hanzi);
        }
      }

      renderCurrentQuizPinyin();
      updateQuizLearnedBtn();

      const feedbackEl = document.getElementById('quiz-feedback');
      feedbackEl.classList.add('hidden');

      const optionsContainer = document.getElementById('quiz-options');
      const selfCheckContainer = document.getElementById('quiz-selfcheck');

      if (!useTyping) {
        selfCheckContainer.classList.add('hidden');
        optionsContainer.classList.remove('hidden');

        const distractors = pickUniqueMeaningDistractors(q, 3);
        const options = shuffleArray([q, ...distractors]);
        state.quiz.options = options;

        optionsContainer.innerHTML = options.map((opt, idx) => `
          <button type="button" data-opt-idx="${idx}" onclick="selectQuizOption(${idx})"
            class="quiz-opt-btn group text-left p-4 rounded-xl border-2 border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition flex items-center gap-3">
            <span class="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0 group-hover:border-blue-400 group-hover:text-blue-600">${idx + 1}</span>
            ${state.quizDirection === 'vi-zh'
              ? `<span class="font-hanzi text-2xl font-bold text-slate-800 dark:text-slate-100">${escapeHtml(opt.hanzi)}</span>`
              : `<span class="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100">${escapeHtml(opt.meaning)}</span>`}
          </button>
        `).join('');
      } else {
        optionsContainer.classList.add('hidden');
        selfCheckContainer.classList.remove('hidden');
        const input = document.getElementById('quiz-selfcheck-input');
        input.value = '';
        input.disabled = false;
        input.placeholder = state.quizDirection === 'vi-zh'
          ? 'Nhập Hán tự tương ứng...'
          : 'Nhập nghĩa tiếng Việt của từ này...';
        input.focus();
      }
      lucide.createIcons();
    }

    window.selectQuizOption = function(idx) {
      if (!state.quiz.active || state.quiz.answered) return;
      const q = state.quiz.questions[state.quiz.currentIndex];
      const chosen = state.quiz.options[idx];
      if (!chosen) return;

      state.quiz.answered = true;
      const isCorrect = chosen.id === q.id;
      if (isCorrect) {
        state.quiz.score++;
      } else {
        state.quiz.missed.push(q);
      }
      recordVocabAnswerResult(q, isCorrect);
      updateQuizLearnedBtn();

      // Highlight buttons
      document.querySelectorAll('.quiz-opt-btn').forEach((btn, i) => {
        btn.disabled = true;
        const opt = state.quiz.options[i];
        if (opt.id === q.id) {
          btn.className = 'quiz-opt-btn text-left p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 flex items-center gap-3';
        } else if (i === idx && !isCorrect) {
          btn.className = 'quiz-opt-btn text-left p-4 rounded-xl border-2 border-rose-500 bg-rose-50 dark:bg-rose-900/30 flex items-center gap-3';
        } else {
          btn.className = 'quiz-opt-btn text-left p-4 rounded-xl border-2 border-slate-200 dark:border-slate-800 opacity-50 flex items-center gap-3';
        }
      });

      showQuizFeedback(isCorrect, q);
    };

    function handleSelfCheckSubmit() {
      if (!state.quiz.active || state.quiz.answered) return;
      const q = state.quiz.questions[state.quiz.currentIndex];
      const input = document.getElementById('quiz-selfcheck-input');
      const rawVal = input.value.trim();
      if (!rawVal) return;

      state.quiz.answered = true;
      input.disabled = true;

      let isCorrect = false;
      if (state.quizDirection === 'vi-zh') {
        const normInput = normalizeChinese(rawVal);
        const normTarget = normalizeChinese(q.hanzi);
        isCorrect = normInput.length > 0 && normInput === normTarget;
      } else {
        const userNorm = rawVal.toLowerCase().replace(/\s+/g, ' ');
        const meanings = String(q.meaning || '')
          .split(/[,;]/)
          .map(s => s
            .replace(/\([^)]*\)/g, '')
            .replace(/（[^）]*）/g, '')
            .trim()
            .toLowerCase()
            .replace(/\s+/g, ' '))
          .filter(Boolean);
        isCorrect = meanings.some(m => m === userNorm);
      }

      if (isCorrect) state.quiz.score++;
      else state.quiz.missed.push(q);
      recordVocabAnswerResult(q, isCorrect);
      updateQuizLearnedBtn();

      showQuizFeedback(isCorrect, q);
    }

    function handleSelfCheckSkip() {
      if (!state.quiz.active || state.quiz.answered) return;
      const q = state.quiz.questions[state.quiz.currentIndex];
      const input = document.getElementById('quiz-selfcheck-input');
      state.quiz.answered = true;
      if (input) input.disabled = true;

      state.quiz.missed.push(q);
      recordVocabAnswerResult(q, false);
      updateQuizLearnedBtn();
      showQuizFeedback(false, q);
    }

    function showQuizFeedback(isCorrect, q) {
      renderCurrentQuizPinyin();
      const speakBtn = document.getElementById('btn-quiz-speak');
      if (speakBtn) speakBtn.classList.remove('hidden');

      const useTyping = state.quizFormat === 'typing' || state.vocab.length < 4;
      if (state.autoSpeak && q?.hanzi && (state.quizDirection === 'vi-zh' || useTyping)) {
        speakChinese(q.hanzi);
      }

      const feedbackEl = document.getElementById('quiz-feedback');
      const textEl = document.getElementById('quiz-feedback-text');
      const nextBtn = document.getElementById('btn-quiz-next');

      feedbackEl.classList.remove('hidden');
      if (isCorrect) {
        feedbackEl.className = 'rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200';
        textEl.innerHTML = `<strong>Chính xác!</strong> <span class="font-hanzi font-bold">${escapeHtml(q.hanzi)}</span> (${escapeHtml(q.pinyin || '—')}) = ${escapeHtml(q.meaning)}`;
      } else {
        feedbackEl.className = 'rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200';
        textEl.innerHTML = `<strong>Chưa đúng!</strong> Đáp án chuẩn: <strong class="font-hanzi">${escapeHtml(q.hanzi)}</strong> (${escapeHtml(q.pinyin || '—')}) = <strong>${escapeHtml(q.meaning)}</strong>`;
      }

      const isLast = state.quiz.currentIndex >= state.quiz.questions.length - 1;
      nextBtn.innerHTML = isLast
        ? `<span>Xem kết quả</span><i data-lucide="flag" class="w-4 h-4"></i>`
        : `<span>Câu tiếp theo</span><i data-lucide="arrow-right" class="w-4 h-4"></i>`;
      lucide.createIcons();
    }

    function nextQuizQuestion() {
      if (!state.quiz.active || !state.quiz.answered) return;
      if (state.quiz.currentIndex < state.quiz.questions.length - 1) {
        state.quiz.currentIndex++;
        renderQuizQuestion();
      } else {
        finishQuiz();
      }
    }

    function finishQuiz() {
      state.quiz.active = false;
      document.getElementById('quiz-stage').classList.add('hidden');
      document.getElementById('flashcard-area')?.classList.add('hidden');
      document.getElementById('quiz-summary').classList.remove('hidden');

      const total = state.quiz.questions.length;
      const score = state.quiz.score;
      const pct = Math.round((score / total) * 100);

      document.getElementById('quiz-summary-score').textContent = `${score} / ${total} (${pct}%)`;
      document.getElementById('quiz-summary-msg').textContent =
        pct === 100 ? 'Xuất sắc! Bạn đã thuộc toàn bộ các Hán tự trong phiên này.'
        : pct >= 70 ? 'Rất tốt! Hãy ôn lại một vài từ chưa nhớ kỹ nhé.'
        : 'Cố lên! Lặp lại thêm 1–2 lần nữa bạn sẽ nhớ chắc chắn.';

      const missedWrapper = document.getElementById('quiz-missed-wrapper');
      const missedList = document.getElementById('quiz-missed-list');
      const retryMissedBtn = document.getElementById('btn-quiz-retry-missed');

      if (state.quiz.missed.length > 0) {
        missedWrapper.classList.remove('hidden');
        retryMissedBtn.classList.remove('hidden');
        missedList.innerHTML = state.quiz.missed.map(m => `
          <div class="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/60 flex items-center justify-between gap-2">
            <div>
              <span class="font-hanzi text-xl font-bold text-slate-900 dark:text-white mr-2">${escapeHtml(m.hanzi)}</span>
              <span class="text-xs text-blue-600 dark:text-blue-400">${escapeHtml(m.pinyin || '')}</span>
            </div>
            <span class="text-sm font-medium text-slate-700 dark:text-slate-200">${escapeHtml(m.meaning)}</span>
          </div>
        `).join('');
      } else {
        missedWrapper.classList.add('hidden');
        retryMissedBtn.classList.add('hidden');
      }
      lucide.createIcons();
    }

    // =========================================================================
    // 7. TAB 3: KHO NGỮ PHÁP (GRAMMAR BANK)
    // =========================================================================
    function updateGrammarFilterUI() {
      document.querySelectorAll('.grammar-filter-btn').forEach(btn => {
        const active = btn.dataset.grammarFilter === state.grammarFilter;
        btn.className = active
          ? 'grammar-filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm transition'
          : 'grammar-filter-btn px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
      });
    }

    function renderGrammarList() {
      const container = document.getElementById('grammar-list');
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
        return `
          <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-4">
            <div class="space-y-2.5">
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(g.name)}</h3>
                <div class="flex items-center gap-1 shrink-0">
                  <button onclick="editGrammar('${g.id}')" title="Sửa" class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition">
                    <i data-lucide="pencil" class="w-4 h-4"></i>
                  </button>
                  <button onclick="deleteGrammar('${g.id}')" title="Xóa" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>

              <!-- Formula Reveal Box -->
              <div class="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span class="font-hanzi text-base font-semibold ${isRevealed ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 select-none blur-sm'}">
                  ${isRevealed ? escapeHtml(g.formula) : '••••••••••••'}
                </span>
                <button onclick="toggleRevealGrammar('${g.id}')" class="text-xs font-medium text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 shrink-0">
                  <i data-lucide="${isRevealed ? 'eye-off' : 'eye'}" class="w-3.5 h-3.5"></i>
                  <span>${isRevealed ? 'Ẩn' : 'Xem công thức'}</span>
                </button>
              </div>

              ${g.note ? `<p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(g.note)}</p>` : ''}
            </div>

            <div class="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 flex-wrap">
                  <button type="button" onclick="toggleGrammarLearnedById('${g.id}')" title="Đổi trạng thái đã học" class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border transition cursor-pointer ${g.learned ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'}">
                    ${g.learned ? 'Đã học' : 'Chưa học'}
                  </button>
                  ${sentences.length > 0 ? `
                    <button type="button" onclick="toggleGrammarExamples('${g.id}')" class="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 transition cursor-pointer">
                      <span>${sentences.length} câu luyện dịch</span>
                      <i data-lucide="${isExamplesExpanded ? 'chevron-up' : 'chevron-down'}" class="w-3.5 h-3.5"></i>
                    </button>
                  ` : `
                    <span class="text-xs text-slate-500 dark:text-slate-400">0 câu luyện dịch</span>
                  `}
                </div>
                <button onclick="practiceGrammarById('${g.id}')" class="px-3.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-xs font-semibold transition flex items-center gap-1.5 shrink-0">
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
                          <button type="button" onclick="speakChinese('${escapeHtml(s.zh).replace(/'/g, "\\'")}')" title="Nghe phát âm" class="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition shrink-0">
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
      lucide.createIcons();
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

    window.toggleGrammarLearnedById = function(id) {
      const g = state.grammar.find(item => item.id === id);
      if (!g) return;
      g.learned = !g.learned;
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
      renderGrammarList();
    };

    let pendingGrammarAISentences = null;

    async function handleGrammarAIFill() {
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
      lucide.createIcons();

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
        lucide.createIcons();
      }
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

      const aiSentences = Array.isArray(pendingGrammarAISentences) && pendingGrammarAISentences.length > 0
        ? pendingGrammarAISentences
        : null;

      if (id) {
        const idx = state.grammar.findIndex(g => g.id === id);
        if (idx !== -1) {
          state.grammar[idx] = {
            ...state.grammar[idx],
            name,
            meaning: name,
            formula,
            note,
            ...(aiSentences ? { sentences: aiSentences } : {})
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
          sentences: aiSentences || []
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
      pendingGrammarAISentences = null;
      document.getElementById('grammar-edit-id').value = g.id;
      document.getElementById('grammar-name').value = g.name;
      document.getElementById('grammar-formula').value = g.formula;
      document.getElementById('grammar-note').value = g.note || '';

      document.getElementById('grammar-form-title').innerHTML = `<i data-lucide="pencil" class="w-5 h-5 text-amber-500"></i><span>Đang sửa cấu trúc ngữ pháp</span>`;
      document.getElementById('btn-grammar-submit').innerHTML = `<i data-lucide="check" class="w-4 h-4"></i><span>Cập nhật cấu trúc</span>`;
      document.getElementById('btn-grammar-cancel-edit').classList.remove('hidden');
      lucide.createIcons();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    function resetGrammarForm() {
      pendingGrammarAISentences = null;
      document.getElementById('form-grammar').reset();
      document.getElementById('grammar-edit-id').value = '';
      document.getElementById('grammar-form-title').innerHTML = `<i data-lucide="plus-circle" class="w-5 h-5 text-blue-600 dark:text-blue-400"></i><span>Thêm cấu trúc ngữ pháp tiếng Trung</span>`;
      document.getElementById('btn-grammar-submit').innerHTML = `<i data-lucide="save" class="w-4 h-4"></i><span>Lưu cấu trúc ngữ pháp</span>`;
      document.getElementById('btn-grammar-cancel-edit').classList.add('hidden');
      lucide.createIcons();
    }

    window.deleteGrammar = function(id) {
      const g = state.grammar.find(item => item.id === id);
      if (!g) return;
      openConfirm('Xóa ngữ pháp', `Bạn có chắc muốn xóa cấu trúc "${g.name}"?`, () => {
        state.grammar = state.grammar.filter(item => item.id !== id);
        saveGrammar();
        renderGrammarList();
        showToast(`Đã xóa "${g.name}".`, 'info');
      });
    };

    // =========================================================================
    // 8. TAB 4: ÔN TẬP NGỮ PHÁP (GRAMMAR PRACTICE)
    // =========================================================================
    window.practiceGrammarById = function(id) {
      state.practice.currentGrammarId = id;
      switchTab('practice');
    };

    function renderPracticeSelector() {
      const select = document.getElementById('practice-select');
      const workspace = document.getElementById('practice-workspace');
      const empty = document.getElementById('practice-empty');

      if (state.grammar.length === 0) {
        workspace.classList.add('hidden');
        empty.classList.remove('hidden');
        select.innerHTML = '<option value="">Chưa có ngữ pháp</option>';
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
      loadPracticeSession(state.practice.currentGrammarId);
    }

    function updatePracticeLearnedBtn(g) {
      const btn = document.getElementById('btn-practice-toggle-learned');
      if (!btn || !g) return;
      if (g.learned) {
        btn.className = 'px-3.5 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-sm font-semibold transition flex items-center justify-center gap-1.5 shrink-0';
        btn.innerHTML = `<i data-lucide="check-circle-2" class="w-4 h-4"></i><span>Đã học</span>`;
      } else {
        btn.className = 'px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium transition flex items-center justify-center gap-1.5 shrink-0';
        btn.innerHTML = `<i data-lucide="circle" class="w-4 h-4"></i><span>Chưa học</span>`;
      }
      lucide.createIcons();
    }

    function updatePracticeSaveAIButton() {
      const btn = document.getElementById('btn-practice-save-ai');
      if (!btn) return;
      btn.classList.toggle('hidden', !state.practice.hasUnsavedAI);
    }

    function loadPracticeSession(grammarId, customSentences = null) {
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

      const formulaInput = document.getElementById('practice-formula-input');
      formulaInput.value = '';
      document.getElementById('practice-formula-feedback').classList.add('hidden');

      renderPracticeSentences();
    }

    function renderPracticeSentences() {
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

      container.innerHTML = list.map((s, idx) => `
        <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2.5">
          <div class="flex items-start gap-2.5">
            <span class="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">${idx + 1}</span>
            <p class="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100">${escapeHtml(s.vi)}</p>
          </div>
          <input type="text" data-sent-idx="${idx}" placeholder="Nhập câu dịch tiếng Trung của bạn..." class="practice-sent-input w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-hanzi text-base focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <div id="practice-sent-fb-${idx}" class="hidden rounded-xl p-3 text-xs sm:text-sm space-y-1"></div>
        </div>
      `).join('');
    }

    async function handlePracticeAIRefresh() {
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
      lucide.createIcons();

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
        lucide.createIcons();
      }
    }

    function handleSavePracticeAISentences() {
      const g = state.grammar.find(item => item.id === state.practice.currentGrammarId);
      if (!g || !Array.isArray(state.practice.activeSentences) || state.practice.activeSentences.length === 0) return;

      g.sentences = state.practice.activeSentences.map(s => ({
        vi: String(s.vi || '').trim(),
        zh: String(s.zh || '').trim()
      })).filter(s => s.vi);

      state.practice.hasUnsavedAI = false;
      saveGrammar();
      renderGrammarList();
      updatePracticeSaveAIButton();
      showToast('Đã lưu bộ câu luyện dịch mới vào Kho Ngữ Pháp!', 'success');
    }

    async function handlePracticeCheck() {
      const g = state.grammar.find(item => item.id === state.practice.currentGrammarId);
      if (!g) return;

      // 1. Check Formula locally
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

      // 2. Collect user translations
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
          fbEl.innerHTML = `<em>Bạn chưa nhập câu này.</em> ${ref.zh ? `<span class="inline-flex items-center gap-1.5 flex-wrap">Đáp án tham khảo: <strong class="font-hanzi text-slate-900 dark:text-white">${escapeHtml(ref.zh)}</strong><button type="button" onclick="speakChinese('${escapeHtml(ref.zh).replace(/'/g, "\\'")}')" title="Nghe phát âm" class="p-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"><i data-lucide="volume-2" class="w-4 h-4"></i></button></span>` : ''}`;
        } else {
          filledItems.push({ index: idx, vi: ref.vi, userZh: answer, refZh: ref.zh || '' });
        }
      });

      lucide.createIcons();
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
      lucide.createIcons();

      try {
        const prompt = `Hãy chấm điểm các câu dịch Việt -> Trung của học viên cho cấu trúc ngữ pháp: "${g.title || g.name}" (${g.formula}).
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

        grades.forEach(item => {
          const fbEl = document.getElementById(`practice-sent-fb-${item.index}`);
          if (!fbEl) return;
          fbEl.classList.remove('hidden');
          if (item.passed) {
            fbEl.className = 'rounded-xl p-3 text-xs sm:text-sm bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 space-y-1';
            fbEl.innerHTML = `
              <div class="font-semibold flex items-center gap-1.5"><i data-lucide="check-circle" class="w-4 h-4 text-emerald-600"></i><span>Đạt • Dịch rất tốt!</span></div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="font-hanzi font-semibold text-base">${escapeHtml(item.correctedZh || '')}</span>
                <button type="button" onclick="speakChinese('${escapeHtml(item.correctedZh || '').replace(/'/g, "\\'")}')" title="Nghe phát âm" class="p-1 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition"><i data-lucide="volume-2" class="w-4 h-4"></i></button>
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
                <button type="button" onclick="speakChinese('${escapeHtml(item.correctedZh || '').replace(/'/g, "\\'")}')" title="Nghe phát âm" class="p-1 rounded-lg text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition"><i data-lucide="volume-2" class="w-4 h-4"></i></button>
                <span class="text-xs opacity-80">(${escapeHtml(item.pinyin || '')})</span>
              </div>
              <div class="text-xs opacity-90">${escapeHtml(item.feedbackVi || '')}</div>
            `;
          }
        });
      } catch (err) {
        showToast(`Lỗi OpenRouter API: ${err.message || 'Không thể chấm bài bằng AI'}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalHtml;
        lucide.createIcons();
      }
    }

    // =========================================================================
    // 9. EXPORT / IMPORT JSON BACKUP
    // =========================================================================
    function handleExportJSON() {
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
      showToast('Đã xuất tệp sao lưu JSON!', 'success');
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
            renderGrammarList();
            if (state.activeTab === 'practice') renderPracticeSelector();
          }

          const parts = [];
          if (incomingVocab) parts.push(`Từ vựng (+${vocabAdded}, cập nhật ${vocabUpdated})`);
          if (incomingGrammar) parts.push(`Ngữ pháp (+${grammarAdded}, cập nhật ${grammarUpdated})`);
          showToast(`Đã gộp dữ liệu: ${parts.join(' • ')}!`, 'success');
        } catch (err) {
          showToast('Tệp JSON không hợp lệ.', 'error');
        } finally {
          e.target.value = '';
        }
      };
      reader.readAsText(file);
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

    // =========================================================================
    // 10. EVENT LISTENERS & INITIALIZATION
    // =========================================================================
    document.addEventListener('DOMContentLoaded', () => {
      initTheme();
      loadData();
      state.autoMarkLearned = localStorage.getItem(STORAGE_KEY_AUTO_LEARNED) === 'true';
      const chkAutoLearned = document.getElementById('chk-auto-learned');
      if (chkAutoLearned) chkAutoLearned.checked = state.autoMarkLearned;

      state.autoSpeak = localStorage.getItem(STORAGE_KEY_AUTO_SPEAK) === 'true';
      const chkAutoSpeak = document.getElementById('chk-auto-speak');
      if (chkAutoSpeak) chkAutoSpeak.checked = state.autoSpeak;

      updateBadges();
      updateApiKeyStatusUI();
      renderTopicSelects();
      updateVocabListFilterUI();
      renderVocabList();
      renderGrammarList();
      resetGrammarForm();
      updatePinyinModeUI();
      updateVocabFilterUI();
      updateQuizFormatUI();
      updateQuizDirectionUI();
      updateGrammarFilterUI();
      updateQuizDeckInfoUI();
      updateHwSubModeUI();
      switchTab('vocab');

      if ('serviceWorker' in navigator && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      }

      // Header & Nav
      document.getElementById('btn-theme').addEventListener('click', toggleTheme);
      document.getElementById('btn-api-key').addEventListener('click', openApiKeyModal);
      document.getElementById('btn-api-key-close').addEventListener('click', closeApiKeyModal);
      document.getElementById('btn-api-key-cancel').addEventListener('click', closeApiKeyModal);
      document.getElementById('api-key-modal').addEventListener('click', (e) => {
        if (e.target.id === 'api-key-modal') closeApiKeyModal();
      });
      document.getElementById('btn-api-key-toggle-vis').addEventListener('click', () => {
        const input = document.getElementById('api-key-input');
        input.type = input.type === 'password' ? 'text' : 'password';
      });
      document.getElementById('btn-api-key-save').addEventListener('click', () => {
        const val = document.getElementById('api-key-input').value.trim();
        if (!val) {
          showToast('Vui lòng dán OpenRouter API Key trước khi lưu.', 'error');
          return;
        }
        localStorage.setItem(STORAGE_KEY_API_KEY, val);
        updateApiKeyStatusUI();
        closeApiKeyModal();
        showToast('Đã lưu OpenRouter API Key vào trình duyệt!', 'success');
      });
      document.getElementById('btn-api-key-delete').addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEY_API_KEY);
        document.getElementById('api-key-input').value = '';
        updateApiKeyStatusUI();
        showToast('Đã xóa OpenRouter API Key.', 'info');
      });
      document.getElementById('btn-export').addEventListener('click', handleExportJSON);
      document.getElementById('input-import').addEventListener('change', handleImportJSON);
      document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      });

      // Tab 1: Vocab & Topic Management
      document.getElementById('form-vocab').addEventListener('submit', handleVocabSubmit);
      document.getElementById('btn-vocab-ai-fill')?.addEventListener('click', handleVocabAIFill);
      document.getElementById('btn-vocab-cancel-edit').addEventListener('click', resetVocabForm);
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
      document.getElementById('vocab-search').addEventListener('input', renderVocabList);
      document.getElementById('vocab-filter-pos').addEventListener('change', renderVocabList);
      document.getElementById('vocab-filter-topic').addEventListener('input', renderVocabList);
      document.getElementById('vocab-filter-topic').addEventListener('change', renderVocabList);
      document.getElementById('vocab-filter-hsk').addEventListener('change', () => {
        renderLessonSelects();
        renderVocabList();
      });
      document.getElementById('vocab-filter-lesson').addEventListener('change', renderVocabList);
      document.querySelectorAll('.vocab-list-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.vocabListFilter = btn.dataset.vocabListFilter;
          updateVocabListFilterUI();
          renderVocabList();
        });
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
        state.vocab.forEach(v => {
          if (state.selectedVocabIds.has(v.id)) {
            v.topic = topic;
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
      document.getElementById('btn-bulk-clear-select').addEventListener('click', () => {
        state.selectedVocabIds.clear();
        renderVocabList();
      });

      // Tab 2: Quiz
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
      document.getElementById('btn-quiz-next').addEventListener('click', nextQuizQuestion);
      document.getElementById('btn-selfcheck-submit').addEventListener('click', handleSelfCheckSubmit);
      document.getElementById('btn-selfcheck-skip')?.addEventListener('click', handleSelfCheckSkip);
      document.getElementById('btn-quiz-retry-missed').addEventListener('click', () => startQuiz('missed', state.quiz.missed));
      document.getElementById('btn-quiz-retry-same').addEventListener('click', () => {
        if (state.quiz.mode === 'wrong') {
          startWrongVocabQuiz();
        } else if (state.quiz.mode === 'srs') {
          startSrsDueQuiz();
        } else {
          startQuiz(state.quiz.mode === 'missed' ? 'quick10' : state.quiz.mode);
        }
      });
      document.getElementById('fc-card')?.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        flipFlashcard();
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
      document.getElementById('btn-fc-fail')?.addEventListener('click', () => gradeFlashcard(false));
      document.getElementById('btn-fc-pass')?.addEventListener('click', () => gradeFlashcard(true));
      document.getElementById('btn-fc-toggle-learned')?.addEventListener('click', () => {
        const item = state.quiz.questions[state.quiz.currentIndex];
        if (!item) return;
        toggleVocabLearned(item);
        const actual = state.vocab.find(v => v.id === item.id) || item;
        updateLearnedToggleButton(document.getElementById('btn-fc-toggle-learned'), Boolean(actual.learned));
      });
      document.querySelectorAll('.hw-submode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.hwSubMode = btn.dataset.hwSubmode === 'free' ? 'free' : 'quiz';
          updateHwSubModeUI();
          const hwArea = document.getElementById('hw-mode-area');
          if (hwArea && !hwArea.classList.contains('hidden') && hwQueue.length > 0 && hwIndex < hwQueue.length) {
            renderHwCard();
          }
        });
      });
      document.getElementById('btn-hw-animate')?.addEventListener('click', animateHwQuizCharacters);
      document.getElementById('btn-hw-quiz-hint')?.addEventListener('click', () => {
        const writer = hwActiveQuizWriters[hwActiveQuizCharIdx];
        if (writer && typeof writer.showHint === 'function') writer.showHint();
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
      document.getElementById('chk-auto-learned')?.addEventListener('change', (e) => {
        state.autoMarkLearned = Boolean(e.target.checked);
        localStorage.setItem(STORAGE_KEY_AUTO_LEARNED, state.autoMarkLearned ? 'true' : 'false');
      });
      document.getElementById('chk-auto-speak')?.addEventListener('change', (e) => {
        state.autoSpeak = Boolean(e.target.checked);
        localStorage.setItem(STORAGE_KEY_AUTO_SPEAK, state.autoSpeak ? 'true' : 'false');
      });

      // Keyboard shortcuts for Modals, Flashcard, Quiz & Handwriting Mode
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          const modals = [
            { id: 'confirm-modal', close: () => document.getElementById('confirm-cancel')?.click() },
            { id: 'bulk-import-modal', close: closeBulkImportModal },
            { id: 'topic-modal', close: closeTopicModal },
            { id: 'api-key-modal', close: closeApiKeyModal }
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

        if (state.activeTab !== 'quiz') return;
        const isInputFocused = ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName);

        const hwArea = document.getElementById('hw-mode-area');
        const hwActiveView = document.getElementById('hw-active-view');
        const isHwActive = hwArea && !hwArea.classList.contains('hidden') && hwActiveView && !hwActiveView.classList.contains('hidden');

        if (isHwActive && !isInputFocused) {
          if (e.code === 'Space' || e.key === ' ') {
            e.preventDefault();
            if (state.hwSubMode === 'quiz' && hwActiveQuizWriters.length > 0) {
              if (!hwRevealed) {
                const writer = hwActiveQuizWriters[hwActiveQuizCharIdx];
                if (writer && typeof writer.showHint === 'function') writer.showHint();
              }
            } else if (!hwRevealed) {
              revealHwAnswer();
            }
            return;
          }
          if ((hwRevealed || (state.hwSubMode === 'quiz' && hwActiveQuizWriters.length > 0)) && e.key === '1') {
            e.preventDefault();
            gradeHwWord(false);
            return;
          }
          if (hwRevealed && e.key === '2') {
            e.preventDefault();
            gradeHwWord(true);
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
          if (fcFlipped && (e.key === 'ArrowLeft' || e.key === '1')) {
            e.preventDefault();
            gradeFlashcard(false);
            return;
          }
          if (fcFlipped && (e.key === 'ArrowRight' || e.key === '2')) {
            e.preventDefault();
            gradeFlashcard(true);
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
        if (!state.quiz.answered && ['1', '2', '3', '4'].includes(e.key)) {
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
      document.getElementById('grammar-search')?.addEventListener('input', renderGrammarList);
      document.querySelectorAll('.grammar-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.grammarFilter = btn.dataset.grammarFilter;
          updateGrammarFilterUI();
          renderGrammarList();
        });
      });

      // Tab 4: Practice
      document.getElementById('practice-select').addEventListener('change', (e) => {
        loadPracticeSession(e.target.value);
      });
      document.getElementById('btn-practice-toggle-learned').addEventListener('click', () => {
        const g = state.grammar.find(item => item.id === state.practice.currentGrammarId);
        if (!g) return;
        g.learned = !g.learned;
        saveGrammar();
        updatePracticeLearnedBtn(g);
        const select = document.getElementById('practice-select');
        const opt = Array.from(select.options).find(o => o.value === g.id);
        if (opt) {
          opt.textContent = `${g.learned ? '[Đã học]' : '[Chưa học]'} ${g.name}`;
        }
      });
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
      document.getElementById('btn-practice-ai-refresh').addEventListener('click', handlePracticeAIRefresh);
      document.getElementById('btn-practice-save-ai')?.addEventListener('click', handleSavePracticeAISentences);
      document.getElementById('btn-practice-check').addEventListener('click', handlePracticeCheck);
      document.getElementById('btn-practice-reset').addEventListener('click', () => {
        loadPracticeSession(state.practice.currentGrammarId, state.practice.activeSentences);
      });

      lucide.createIcons();
    });
let hwQueue = [], hwIndex = 0, hwMissed = [], hwRevealed = false, hwDrawing = false, hwCtx = null;

function getHwVocabData() {
  return getFilteredVocab();
}

function updateHwLearnedBtn() {
  const btn = document.getElementById('btn-hw-toggle-learned');
  const item = hwQueue[hwIndex];
  if (!btn) return;
  if (!item || hwIndex >= hwQueue.length) {
    btn.classList.add('hidden');
    return;
  }
  btn.classList.remove('hidden');
  const actual = state.vocab.find(v => v.id === item.id) || state.vocab.find(v => v.hanzi === item.hanzi) || item;
  updateLearnedToggleButton(btn, Boolean(actual.learned));
}

function toggleCurrentHwLearned() {
  const item = hwQueue[hwIndex];
  if (!item) return;
  toggleVocabLearned(item);
  updateHwLearnedBtn();
}

function drawMiZiGe(ctx, size) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.save();
  ctx.strokeStyle = '#fca5a5';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(size / 2, 0); ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2); ctx.lineTo(size, size / 2);
  ctx.moveTo(0, 0); ctx.lineTo(size, size);
  ctx.moveTo(size, 0); ctx.lineTo(0, size);
  ctx.stroke();
  ctx.restore();
}

function clearHwCanvas() {
  const canvas = document.getElementById('hw-canvas');
  if (!canvas) return;
  hwCtx = canvas.getContext('2d');
  drawMiZiGe(hwCtx, canvas.width);
  hwCtx.strokeStyle = '#111827';
  hwCtx.lineWidth = 6;
  hwCtx.lineCap = 'round';
  hwCtx.lineJoin = 'round';
}

function initHwCanvasEvents() {
  const canvas = document.getElementById('hw-canvas');
  if (!canvas || canvas.dataset.hwBound) return;
  canvas.dataset.hwBound = '1';
  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: (clientX - rect.left) * (canvas.width / rect.width), y: (clientY - rect.top) * (canvas.height / rect.height) };
  };
  const start = (e) => { e.preventDefault(); hwDrawing = true; const p = getPos(e); hwCtx.beginPath(); hwCtx.moveTo(p.x, p.y); };
  const move = (e) => { if (!hwDrawing) return; e.preventDefault(); const p = getPos(e); hwCtx.lineTo(p.x, p.y); hwCtx.stroke(); };
  const end = () => { hwDrawing = false; };
  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  canvas.addEventListener('touchend', end);
}

function updateHwPinyinDisplay() {
  const item = hwQueue[hwIndex];
  const pinyinEl = document.getElementById('hw-pinyin');
  if (!item || !pinyinEl) return;
  const show = state.pinyinQuizMode === 'always' || (state.pinyinQuizMode === 'after' && hwRevealed);
  pinyinEl.textContent = show ? (item.pinyin || '') : '';
}

function retryHwMissedAsQuiz() {
  if (!Array.isArray(hwMissed) || hwMissed.length === 0) return;
  if (state.quizFormat === 'handwriting') {
    state.quizFormat = 'choice';
    updateQuizFormatUI();
  }
  startQuiz('missed', hwMissed);
}

function startHandwritingMode(customList = null, preserveOrder = false) {
  initHwCanvasEvents();
  if (state.vocab.length === 0) {
    document.getElementById('quiz-empty').classList.remove('hidden');
    return showToast('Kho từ vựng đang trống, hãy thêm từ trước nhé!', 'error');
  }
  const list = Array.isArray(customList) && customList.length > 0 ? customList : getHwVocabData();
  if (!list.length) {
    return showToast('Không có từ nào phù hợp với bộ lọc hiện tại!', 'info');
  }

  hwQueue = preserveOrder ? [...list] : shuffleArray(list);
  hwIndex = 0;
  hwMissed = [];
  hwRevealed = false;
  state.quiz.active = false;

  document.getElementById('quiz-empty').classList.add('hidden');
  document.getElementById('quiz-stage').classList.add('hidden');
  document.getElementById('quiz-summary').classList.add('hidden');
  document.getElementById('flashcard-area')?.classList.add('hidden');
  document.getElementById('hw-mode-area').classList.remove('hidden');
  document.getElementById('hw-active-view').classList.remove('hidden');
  document.getElementById('hw-summary-view').classList.add('hidden');

  updateHwSubModeUI();
  renderHwCard();
}

// =========================================================================
// FLASHCARD 3D MODE
// =========================================================================
let fcFlipped = false;

function startFlashcardMode(pool, mode = 'quick10') {
  state.quiz = {
    active: false,
    mode,
    questions: pool,
    currentIndex: 0,
    score: 0,
    missed: [],
    answered: false,
    options: []
  };

  document.getElementById('hw-mode-area')?.classList.add('hidden');
  document.getElementById('quiz-empty')?.classList.add('hidden');
  document.getElementById('quiz-summary')?.classList.add('hidden');
  document.getElementById('quiz-stage')?.classList.add('hidden');
  document.getElementById('flashcard-area')?.classList.remove('hidden');

  renderFlashcard();
}

function renderFlashcard() {
  const idx = state.quiz.currentIndex;
  const total = state.quiz.questions.length;
  if (idx >= total) {
    finishQuiz();
    return;
  }

  fcFlipped = false;
  document.getElementById('fc-card')?.classList.remove('is-flipped');

  const item = state.quiz.questions[idx];
  const modeLabels = {
    quick10: 'Flashcard • Quiz nhanh (10 từ)',
    all: 'Flashcard • Ôn toàn bộ',
    missed: 'Flashcard • Ôn lại từ sai',
    wrong: 'Flashcard • Ôn từ hay sai',
    srs: 'Flashcard • Ôn từ đến hạn (SRS)'
  };
  document.getElementById('fc-mode-label').textContent = modeLabels[state.quiz.mode] || 'Flashcard';
  document.getElementById('fc-progress-text').textContent = `Thẻ ${idx + 1} / ${total}`;
  document.getElementById('fc-progress-bar').style.width = `${((idx + 1) / total) * 100}%`;

  const fcFrontPrompt = document.getElementById('fc-hanzi');
  const fcSpeakBtn = document.getElementById('btn-fc-speak');

  if (state.quizDirection === 'vi-zh') {
    fcFrontPrompt.className = 'text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white';
    fcFrontPrompt.textContent = item.meaning || '';
    fcSpeakBtn?.classList.add('hidden');
  } else {
    fcFrontPrompt.className = 'font-hanzi text-6xl sm:text-7xl font-bold text-slate-900 dark:text-white leading-tight';
    fcFrontPrompt.textContent = item.hanzi || '';
    fcSpeakBtn?.classList.remove('hidden');
  }

  document.getElementById('fc-back-hanzi').textContent = item.hanzi || '';
  document.getElementById('fc-pinyin').textContent = item.pinyin || '';
  document.getElementById('fc-meaning').textContent = item.meaning || '';
  document.getElementById('fc-note').textContent = item.note ? `Ghi chú: ${item.note}` : '';
  updateFlashcardFrontPinyin();

  document.getElementById('fc-actions').classList.add('hidden');

  const actual = state.vocab.find(v => v.id === item.id) || item;
  updateLearnedToggleButton(document.getElementById('btn-fc-toggle-learned'), Boolean(actual.learned));
  lucide.createIcons();

  if (state.autoSpeak && state.quizDirection === 'zh-vi' && item?.hanzi) {
    speakChinese(item.hanzi);
  }
}

function updateFlashcardFrontPinyin() {
  const el = document.getElementById('fc-front-pinyin');
  if (!el) return;
  const item = state.quiz.questions[state.quiz.currentIndex];
  const shouldShow = Boolean(item?.pinyin && state.quizDirection === 'zh-vi' && state.pinyinQuizMode === 'always');
  el.textContent = shouldShow ? item.pinyin : '';
  el.classList.toggle('hidden', !shouldShow);
}

function flipFlashcard() {
  fcFlipped = !fcFlipped;
  document.getElementById('fc-card')?.classList.toggle('is-flipped', fcFlipped);
  document.getElementById('fc-actions')?.classList.toggle('hidden', !fcFlipped);
  if (fcFlipped && state.autoSpeak && state.quizDirection === 'vi-zh') {
    const item = state.quiz.questions[state.quiz.currentIndex];
    if (item?.hanzi) speakChinese(item.hanzi);
  }
}

function gradeFlashcard(isRemembered) {
  const item = state.quiz.questions[state.quiz.currentIndex];
  if (!item) return;
  if (isRemembered) {
    state.quiz.score++;
  } else {
    state.quiz.missed.push(item);
  }
  recordVocabAnswerResult(item, isRemembered);
  state.quiz.currentIndex++;
  renderFlashcard();
}

function renderHwSummary() {
  document.getElementById('hw-active-view').classList.add('hidden');
  document.getElementById('hw-summary-view').classList.remove('hidden');

  const total = hwQueue.length;
  const missedCount = hwMissed.length;
  const rememberedCount = total - missedCount;

  document.getElementById('hw-summary-score').textContent = `Đã nhớ ${rememberedCount} / ${total} từ`;
  document.getElementById('hw-summary-msg').textContent = missedCount === 0
    ? 'Xuất sắc! Bạn đã viết và nhớ toàn bộ các Hán tự trong phiên này.'
    : `Có ${missedCount} từ bạn bấm "Chưa nhớ", hãy viết lại hoặc làm Quiz để ghi nhớ chắc chắn nhé.`;

  const missedWrapper = document.getElementById('hw-missed-wrapper');
  const missedList = document.getElementById('hw-missed-list');
  const retryWriteBtn = document.getElementById('btn-hw-retry-missed-write');
  const retryQuizBtn = document.getElementById('btn-hw-retry-missed-quiz');

  if (missedCount > 0) {
    missedWrapper.classList.remove('hidden');
    retryWriteBtn.classList.remove('hidden');
    retryQuizBtn.classList.remove('hidden');
    missedList.innerHTML = hwMissed.map(m => `
      <div class="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/60 flex items-center justify-between gap-2">
        <div>
          <span class="font-hanzi text-xl font-bold text-slate-900 dark:text-white mr-2">${escapeHtml(m.hanzi)}</span>
          <span class="text-xs text-blue-600 dark:text-blue-400">${escapeHtml(m.pinyin || '')}</span>
        </div>
        <span class="text-sm font-medium text-slate-700 dark:text-slate-200">${escapeHtml(m.meaning)}</span>
      </div>
    `).join('');
  } else {
    missedWrapper.classList.add('hidden');
    retryWriteBtn.classList.add('hidden');
    retryQuizBtn.classList.add('hidden');
  }
  lucide.createIcons();
}

function speakCurrentHw() {
  const item = hwQueue[hwIndex];
  if (item?.hanzi && hwRevealed) speakChinese(item.hanzi);
}

let hwActiveQuizWriters = [];
let hwActiveQuizCharIdx = 0;
let hwActiveQuizChars = [];
let hwActiveQuizItem = null;

function updateHwSubModeUI() {
  document.querySelectorAll('.hw-submode-btn').forEach(btn => {
    const active = btn.dataset.hwSubmode === state.hwSubMode;
    btn.className = active
      ? 'hw-submode-btn px-2.5 py-1 rounded-lg font-semibold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm transition'
      : 'hw-submode-btn px-2.5 py-1 rounded-lg font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
  });
}

async function animateHwQuizCharacters() {
  for (const writer of hwActiveQuizWriters) {
    if (!writer || typeof writer.animateCharacter !== 'function') continue;
    await new Promise(resolve => {
      writer.animateCharacter({ onComplete: resolve });
    });
  }
  if (!hwRevealed && hwActiveQuizWriters.length > 0 && hwActiveQuizCharIdx < hwActiveQuizWriters.length) {
    runHwQuizCharAt(hwActiveQuizCharIdx, hwActiveQuizWriters, hwActiveQuizChars, hwActiveQuizItem);
  }
}

function fallbackHwToFreeCanvas() {
  hwActiveQuizWriters = [];
  document.getElementById('hw-quiz-container')?.classList.add('hidden');
  document.getElementById('hw-free-container')?.classList.remove('hidden');
  document.getElementById('btn-hw-reveal')?.classList.remove('hidden');
  if (!hwRevealed) {
    document.getElementById('btn-hw-pass')?.classList.add('hidden');
    document.getElementById('btn-hw-fail')?.classList.add('hidden');
  }
  clearHwCanvas();
}

function runHwQuizCharAt(charIdx, quizWriters, chars, item) {
  hwActiveQuizCharIdx = charIdx;
  if (charIdx >= quizWriters.length) {
    hwRevealed = true;
    updateHwPinyinDisplay();
    document.getElementById('btn-hw-speak')?.classList.remove('hidden');
    document.getElementById('btn-hw-quiz-hint')?.classList.add('hidden');
    document.getElementById('btn-hw-pass').classList.remove('hidden');
    document.getElementById('btn-hw-fail').classList.remove('hidden');
    const statusEl = document.getElementById('hw-quiz-status');
    if (statusEl) statusEl.textContent = `Hoàn thành "${item.hanzi}"! Bấm Đã nhớ hoặc Chưa nhớ để tiếp tục.`;
    if (state.autoSpeak && item?.hanzi) speakChinese(item.hanzi);
    return;
  }

  const writer = quizWriters[charIdx];
  const box = document.getElementById(`hw-quiz-char-${charIdx}`);
  if (box) box.classList.add('ring-2', 'ring-indigo-500');
  const statusEl = document.getElementById('hw-quiz-status');
  if (statusEl) statusEl.textContent = `Đang viết chữ thứ ${charIdx + 1}/${chars.length}`;

  writer.quiz({
    onMistake: () => {
      if (box) {
        box.classList.remove('animate-shake');
        void box.offsetWidth;
        box.classList.add('animate-shake');
      }
    },
    onComplete: () => {
      if (box) {
        box.classList.remove('ring-2', 'ring-indigo-500');
        box.classList.add('ring-2', 'ring-emerald-500');
      }
      runHwQuizCharAt(charIdx + 1, quizWriters, chars, item);
    }
  });
}

function renderHwCard() {
  if (hwIndex >= hwQueue.length) {
    renderHwSummary();
    return;
  }

  hwRevealed = false;
  hwActiveQuizWriters = [];
  hwActiveQuizCharIdx = 0;
  const item = hwQueue[hwIndex];
  hwActiveQuizItem = item;
  const total = hwQueue.length;

  document.getElementById('hw-progress').textContent = `Từ ${hwIndex + 1} / ${total}`;
  document.getElementById('hw-progress-bar').style.width = `${((hwIndex + 1) / total) * 100}%`;
  document.getElementById('hw-meaning').textContent = item.meaning || '';
  document.getElementById('hw-answer-box').innerHTML = '<span class="text-4xl font-bold text-slate-400 dark:text-slate-500">?</span>';

  document.getElementById('btn-hw-speak')?.classList.add('hidden');
  document.getElementById('btn-hw-pass').classList.add('hidden');
  document.getElementById('btn-hw-fail').classList.add('hidden');

  const freeCont = document.getElementById('hw-free-container');
  const quizCont = document.getElementById('hw-quiz-container');
  const chars = Array.from(String(item.hanzi || '').trim()).filter(ch => /[\u4e00-\u9fff]/.test(ch));
  hwActiveQuizChars = chars;

  if (state.hwSubMode === 'quiz' && typeof HanziWriter !== 'undefined' && chars.length >= 1 && chars.length <= 4) {
    freeCont?.classList.add('hidden');
    quizCont?.classList.remove('hidden');
    document.getElementById('btn-hw-reveal').classList.add('hidden');
    document.getElementById('btn-hw-fail').classList.remove('hidden');
    document.getElementById('btn-hw-quiz-hint')?.classList.remove('hidden');

    const writersEl = document.getElementById('hw-quiz-writers');
    const size = chars.length === 1 ? 200 : chars.length === 2 ? 150 : chars.length === 3 ? 116 : 96;
    const isDark = document.documentElement.classList.contains('dark');
    const strokeColor = isDark ? '#f8fafc' : '#0f172a';
    const outlineColor = isDark ? '#475569' : '#cbd5e1';

    writersEl.innerHTML = chars.map((_, i) => `<div id="hw-quiz-char-${i}" class="rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 transition"></div>`).join('');
    let fellBack = false;
    const quizWriters = chars.map((ch, i) => HanziWriter.create(document.getElementById(`hw-quiz-char-${i}`), ch, {
      width: size,
      height: size,
      padding: 6,
      showOutline: true,
      showCharacter: false,
      showHintAfterMisses: 3,
      strokeColor,
      outlineColor,
      drawingColor: '#4f46e5',
      highlightColor: '#6366f1',
      onLoadCharDataError: () => {
        if (!fellBack) {
          fellBack = true;
          fallbackHwToFreeCanvas();
        }
      }
    }));

    hwActiveQuizWriters = quizWriters;
    runHwQuizCharAt(0, quizWriters, chars, item);
  } else {
    fallbackHwToFreeCanvas();
  }

  updateHwPinyinDisplay();
  updateHwLearnedBtn();
  lucide.createIcons();
}

function revealHwAnswer() {
  const item = hwQueue[hwIndex];
  if (!item) return;
  hwRevealed = true;
  document.getElementById('hw-answer-box').innerHTML = `
    <div class="font-hanzi text-6xl font-bold text-slate-900 dark:text-white leading-tight">${escapeHtml(item.hanzi || '')}</div>
    <div class="text-sm text-indigo-600 dark:text-indigo-400 font-semibold mt-2">${escapeHtml(item.pinyin || '')}</div>
  `;
  document.getElementById('btn-hw-speak')?.classList.remove('hidden');
  document.getElementById('btn-hw-reveal').classList.add('hidden');
  document.getElementById('btn-hw-pass').classList.remove('hidden');
  document.getElementById('btn-hw-fail').classList.remove('hidden');
  updateHwPinyinDisplay();
  if (state.autoSpeak && item?.hanzi) {
    speakChinese(item.hanzi);
  }
}

function gradeHwWord(isRemembered) {
  const item = hwQueue[hwIndex];
  if (!item) return;
  recordVocabAnswerResult(item, isRemembered);
  if (!isRemembered) {
    const exists = hwMissed.some(m => m.id === item.id || m.hanzi === item.hanzi);
    if (!exists) hwMissed.push(item);
  }
  hwIndex++;
  renderHwCard();
}
