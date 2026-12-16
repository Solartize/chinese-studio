// ==================== MODULE: OPENROUTER AI HELPERS ====================
    function extractJSONFromText(rawText) {
      const cleaned = String(rawText || '')
        .replace(/<think>[\s\S]*?<\/think>/gi, '')
        .trim()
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

    function debounce(fn, delay = 200) {
      let timer = null;
      return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
      };
    }

    let cachedChineseVoice = null;
    function pickBestChineseVoice() {
      if (!('speechSynthesis' in window)) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      if (voices.length === 0) return null;
      const zhCnVoices = voices.filter(v => (v.lang || '').toLowerCase().startsWith('zh-cn') || (v.lang || '').toLowerCase() === 'zh_cn');
      const zhVoices = zhCnVoices.length > 0 ? zhCnVoices : voices.filter(v => (v.lang || '').toLowerCase().startsWith('zh'));
      if (zhVoices.length === 0) return null;
      const preferred = zhVoices.find(v => /xiaoxiao|google|普通话|mandarin|natural/i.test(v.name || ''));
      cachedChineseVoice = preferred || zhVoices[0];
      return cachedChineseVoice;
    }

    if ('speechSynthesis' in window && typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        pickBestChineseVoice();
      });
    }

    function updateSpeechRateButtonsUI() {
      const label = Number(state.speechRate) < 0.9 ? '0.7x' : '1.0x';
      document.querySelectorAll('.btn-speech-rate').forEach(btn => {
        btn.textContent = label;
      });
    }

    function toggleSpeechRate() {
      state.speechRate = Number(state.speechRate) < 0.9 ? 1.0 : 0.7;
      localStorage.setItem(STORAGE_KEY_SPEECH_RATE, String(state.speechRate));
      updateSpeechRateButtonsUI();
      if (typeof updateDictationRateButtonsUI === 'function') updateDictationRateButtonsUI();
    }

    window.speakChinese = function(text, rateOverride = null) {
      const clean = String(text || '').trim();
      if (!clean) return;
      if (!('speechSynthesis' in window)) {
        showToast('Trình duyệt của bạn không hỗ trợ phát âm Web Speech API.', 'info');
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'zh-CN';
      const voice = cachedChineseVoice || pickBestChineseVoice();
      if (voice) utter.voice = voice;
      utter.rate = rateOverride ? Number(rateOverride) : (Number(state.speechRate) || 1.0);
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
            if (Number(m?.pricing?.prompt) !== 0 || Number(m?.pricing?.completion) !== 0 || !m?.id) return false;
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

    async function callOpenRouterFreeJSON(systemInstruction, prompt, apiKey, timeoutMs = 15000, options = {}) {
      const models = await fetchOpenRouterFreeModels();
      const fastFail = Boolean(options.fastFailOn429OrTimeout);
      const startedAt = Date.now();
      let lastErr = null;

      for (const model of models.slice(0, 5)) {
        const remainingMs = fastFail ? Math.max(1000, timeoutMs - (Date.now() - startedAt)) : timeoutMs;
        if (fastFail && (Date.now() - startedAt) >= timeoutMs) {
          const tErr = new Error(`OpenRouter quá thời gian chờ (${Math.round(timeoutMs / 1000)}s)`);
          tErr.isTimeout = true;
          throw tErr;
        }
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), remainingMs);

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
            if (res.status === 401) {
              const authErr = new Error(`OpenRouter API Key không hợp lệ (401): ${errMsg}`);
              authErr.fatalAuth = true;
              authErr.status = 401;
              throw authErr;
            }
            if (res.status === 429 && fastFail) {
              const rateErr = new Error(`OpenRouter giới hạn tốc độ (429): ${errMsg}`);
              rateErr.status = 429;
              throw rateErr;
            }
            const httpErr = new Error(`${model}: ${errMsg}`);
            httpErr.status = res.status;
            throw httpErr;
          }

          const data = await res.json();
          const content = data?.choices?.[0]?.message?.content;
          if (!content) throw new Error(`${model}: API không trả về nội dung hợp lệ.`);
          return extractJSONFromText(content);
        } catch (err) {
          if (err?.fatalAuth) throw err;
          if (fastFail && (err?.status === 429 || (err && err.name === 'AbortError'))) {
            if (err && err.name === 'AbortError') {
              const tErr = new Error(`OpenRouter quá thời gian chờ (${Math.round(timeoutMs / 1000)}s)`);
              tErr.isTimeout = true;
              throw tErr;
            }
            throw err;
          }
          lastErr = (err && err.name === 'AbortError')
            ? new Error(`${model}: Quá thời gian chờ (${Math.round(timeoutMs / 1000)}s)`)
            : err;
        } finally {
          clearTimeout(timeoutId);
        }
      }

      throw lastErr || new Error('Cả 5 model miễn phí trên OpenRouter đều thất bại.');
    }

    function buildGeminiTextRequest(systemInstruction, prompt, options = {}) {
      const tier = options.tier === 'deep' ? 'deep' : 'fast';
      const isFast = tier === 'fast';
      const model = isFast ? 'gemini-3.5-flash-lite' : 'gemini-3.8-flash';
      const maxOutputTokens = Number(options.maxOutputTokens) || (isFast ? 700 : 950);
      const generationConfig = {
        temperature: 0.5,
        maxOutputTokens,
        responseMimeType: 'application/json'
      };
      if (isFast) {
        generationConfig.thinkingConfig = { thinkingLevel: 'minimal' };
      }
      return {
        model,
        payload: {
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }]
            }
          ],
          generationConfig
        }
      };
    }

    function extractGeminiResponseText(data, model, emptyMsg = '') {
      if (data?.error) {
        const msg = typeof data.error === 'string' ? data.error : (data.error.message || JSON.stringify(data.error));
        throw new Error(`Gemini (${model}): ${msg}`);
      }
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const text = parts
        .filter(p => !p.thought && typeof p.text === 'string')
        .map(p => p.text)
        .join('\n')
        .trim();
      if (!text) {
        throw new Error(emptyMsg || `Gemini (${model}): API không trả về nội dung hợp lệ.`);
      }
      return text;
    }

    async function callBackendGemini(model, payload, timeoutMs = 20000) {
      const url = typeof getBackendUrl === 'function' ? getBackendUrl() : '';
      const pin = typeof getBackendPin === 'function' ? getBackendPin() : '';
      if (!url || !pin) {
        throw new Error('Chưa cấu hình URL Backend hoặc Mã PIN cá nhân.');
      }

      const effectiveTimeout = Math.max(Number(timeoutMs) || 20000, 20000);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), effectiveTimeout);
      try {
        const res = await fetch(`${url}/api/gemini`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-app-pin': pin
          },
          body: JSON.stringify({
            model,
            ...payload
          }),
          signal: controller.signal
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          const rawMsg = typeof errData?.error === 'string'
            ? errData.error
            : (errData?.error?.message || errData?.message || `HTTP ${res.status} ${res.statusText || ''}`.trim());
          const isPinError = res.status === 401 || res.status === 403;
          const err = new Error(isPinError ? `Sai mã PIN cá nhân (${res.status})` : `Backend Gemini (${model}): ${rawMsg}`);
          err.status = res.status;
          err.isPinError = isPinError;
          err.isBackendError = true;
          throw err;
        }

        return await res.json();
      } catch (err) {
        if (err && err.name === 'AbortError') {
          const tErr = new Error(`Backend Gemini (${model}): Quá thời gian chờ (${Math.round(effectiveTimeout / 1000)}s)`);
          tErr.isTimeout = true;
          tErr.isBackendError = true;
          throw tErr;
        }
        throw err;
      } finally {
        clearTimeout(timeoutId);
      }
    }

    async function callGeminiJSON(systemInstruction, prompt, geminiKey, options = {}) {
      const { model, payload } = buildGeminiTextRequest(systemInstruction, prompt, options);
      const timeoutMs = Number(options.timeoutMs) || 20000;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`;
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          const errMsg = errData?.error?.message || `HTTP ${res.status} ${res.statusText || ''}`.trim();
          const err = new Error(`Gemini (${model}): ${errMsg}`);
          err.status = res.status;
          throw err;
        }

        const data = await res.json();
        return extractJSONFromText(extractGeminiResponseText(data, model));
      } catch (err) {
        if (err && err.name === 'AbortError') {
          const tErr = new Error(`Gemini (${model}): Quá thời gian chờ (${Math.round(timeoutMs / 1000)}s)`);
          tErr.isTimeout = true;
          throw tErr;
        }
        throw err;
      } finally {
        clearTimeout(timeoutId);
      }
    }

    async function callAIJSON(systemInstruction, prompt, options = {}) {
      const tier = options.tier === 'deep' ? 'deep' : 'fast';
      const timeoutMs = Number(options.timeoutMs) || 18000;
      const maxOutputTokens = Number(options.maxOutputTokens) || (tier === 'fast' ? 700 : 950);
      const useBackend = typeof hasBackendConfig === 'function' && hasBackendConfig();
      const provider = typeof getAIProvider === 'function' ? getAIProvider() : 'gemini';
      const geminiKey = typeof getGeminiApiKey === 'function' ? getGeminiApiKey() : '';
      const openrouterKey = typeof getApiKey === 'function' ? getApiKey() : '';

      if (useBackend) {
        try {
          const { model, payload } = buildGeminiTextRequest(systemInstruction, prompt, { tier, maxOutputTokens });
          const data = await callBackendGemini(model, payload, timeoutMs);
          return extractJSONFromText(extractGeminiResponseText(data, model));
        } catch (backendErr) {
          if (geminiKey || openrouterKey) {
            console.warn('Backend proxy Gemini lỗi — tự động fallback về API Key trực tiếp:', backendErr?.message || backendErr);
            if (backendErr?.isPinError && typeof showToast === 'function') {
              showToast('Backend báo sai mã PIN — đang tự động dùng API Key dự phòng.', 'info');
            }
          } else {
            throw backendErr;
          }
        }
      }

      if (!geminiKey && !openrouterKey) {
        throw new Error('Bạn chưa cấu hình Backend (Cloud Run) hoặc API Key (Google AI Studio / OpenRouter).');
      }

      if (provider === 'openrouter') {
        if (openrouterKey) {
          const hasGeminiFallback = Boolean(geminiKey);
          try {
            return await callOpenRouterFreeJSON(
              systemInstruction,
              prompt,
              openrouterKey,
              hasGeminiFallback ? Math.min(timeoutMs, 6000) : timeoutMs,
              { fastFailOn429OrTimeout: hasGeminiFallback }
            );
          } catch (orErr) {
            if (hasGeminiFallback) {
              console.warn('OpenRouter thất bại / quá 6s / 429 — tự động chuyển sang Google AI Studio:', orErr?.message || orErr);
              return await callGeminiJSON(systemInstruction, prompt, geminiKey, { tier, maxOutputTokens, timeoutMs });
            }
            throw orErr;
          }
        }
        return await callGeminiJSON(systemInstruction, prompt, geminiKey, { tier, maxOutputTokens, timeoutMs });
      }

      // Mặc định: ưu tiên Google AI Studio (Gemini), tự động fallback sang OpenRouter nếu lỗi hoặc chưa có Gemini Key
      if (geminiKey) {
        try {
          return await callGeminiJSON(systemInstruction, prompt, geminiKey, { tier, maxOutputTokens, timeoutMs });
        } catch (gemErr) {
          if (openrouterKey) {
            console.warn('Google AI Studio lỗi — tự động fallback sang OpenRouter:', gemErr?.message || gemErr);
            return await callOpenRouterFreeJSON(systemInstruction, prompt, openrouterKey, timeoutMs);
          }
          throw gemErr;
        }
      }
      return await callOpenRouterFreeJSON(systemInstruction, prompt, openrouterKey, timeoutMs);
    }

    async function generateSentencesWithOpenRouter(grammar) {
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

      const parsed = await callAIJSON(
        'Bạn là giáo viên dạy tiếng Trung chuyên nghiệp cho người Việt. Luôn trả về JSON hợp lệ.',
        prompt,
        { tier: 'fast', maxOutputTokens: 800, timeoutMs: 15000 }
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
    async function handleVocabAIFill() {
      const hanziInput = document.getElementById('vocab-hanzi');
      const hanzi = hanziInput?.value.trim() || '';
      if (!hanzi) {
        showToast('Vui lòng nhập Hán tự trước khi dùng AI điền nhanh.', 'info');
        hanziInput?.focus();
        return;
      }

      if (!hasAnyAIApiKey()) {
        showToast('Bạn chưa nhập API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để cài đặt Gemini hoặc OpenRouter Key.', 'error');
        return;
      }

      const btn = document.getElementById('btn-vocab-ai-fill');
      const originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-3 h-3 animate-spin"></i><span>Đang điền...</span>`;
      window.lucide?.createIcons({ root: btn });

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

        const res = await callAIJSON(systemPrompt, userPrompt, { tier: 'fast', maxOutputTokens: 600, timeoutMs: 15000 });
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
        window.lucide?.createIcons({ root: btn });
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
    async function handleGrammarAIFill() {
      const formulaInput = document.getElementById('grammar-formula');
      const formula = formulaInput?.value.trim() || '';
      if (!formula) {
        showToast('Vui lòng nhập công thức tổng quát tiếng Trung trước khi dùng AI điền nhanh.', 'info');
        formulaInput?.focus();
        return;
      }

      if (!hasAnyAIApiKey()) {
        showToast('Bạn chưa nhập API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để cài đặt Gemini hoặc OpenRouter Key.', 'error');
        return;
      }

      const btn = document.getElementById('btn-grammar-ai-fill');
      const originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-3 h-3 animate-spin"></i><span>Đang điền...</span>`;
      window.lucide?.createIcons({ root: btn });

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

        const res = await callAIJSON(systemPrompt, userPrompt, { tier: 'fast', maxOutputTokens: 600, timeoutMs: 15000 });
        if (res?.name) document.getElementById('grammar-name').value = String(res.name).trim();
        if (res?.note) document.getElementById('grammar-note').value = String(res.note).trim();

        const rawSentences = Array.isArray(res?.sentences) ? res.sentences : [];
        formGrammarSentences = rawSentences
          .filter(s => s && s.vi && s.zh)
          .slice(0, 5)
          .map(s => ({ vi: String(s.vi).trim(), zh: String(s.zh).trim() }));
        renderGrammarFormSentences();

        showToast(`AI đã điền thông tin và tạo ${formGrammarSentences.length} câu mẫu. Hãy kiểm tra và bấm Lưu!`, 'success');
      } catch (err) {
        showToast(`Lỗi AI điền nhanh ngữ pháp: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalHtml;
        window.lucide?.createIcons({ root: btn });
      }
    }


    async function handlePracticeAIRefresh() {
      const g = state.grammar.find(item => item.id === state.practice.currentGrammarId);
      if (!g) return;

      if (!hasAnyAIApiKey()) {
        showToast('Bạn chưa nhập API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để nhập Gemini hoặc OpenRouter Key.', 'error');
        return;
      }

      const btn = document.getElementById('btn-practice-ai-refresh');
      const originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>AI đang tạo 5 câu mới...</span>`;
      window.lucide?.createIcons({ root: btn });

      const reqGrammarId = g.id;
      try {
        const aiSentences = await generateSentencesWithOpenRouter(g);
        if (state.practice.isMixed || state.practice.currentGrammarId !== reqGrammarId) return;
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
        window.lucide?.createIcons({ root: btn });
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

    async function analyzeGrammarSentenceWithAI(grammarCtx, sentence, apiKey) {
      const systemPrompt = 'Bạn là giáo viên tiếng Trung bản ngữ chuyên luyện HSK 3+ cho học viên Việt Nam. Chỉ trả về đúng 1 JSON object hợp lệ, không markdown, không giải thích ngoài JSON.';
      const userPrompt = `Phân tích câu tiếng Trung tự đặt của học viên áp dụng cấu trúc ngữ pháp ${grammarCtx}:
Câu của học viên: "${sentence}"

Hãy phân tích ngắn gọn, súc tích bằng tiếng Việt theo đúng 3 ý sau trong 1 JSON object:
{
  "structureCorrect": true hoặc false,
  "structureFeedback": "(a) Đánh giá ngắn gọn: câu đã áp dụng đúng cấu trúc ngữ pháp mục tiêu chưa, có sai trật tự từ hay ngữ pháp không",
  "hasWordByWordError": true hoặc false,
  "wordByWordFeedback": "(b) Phân tích ngắn gọn: câu có bị lỗi dịch word-by-word từ tiếng Việt sang tiếng Trung không (nêu rõ cụm nào bị Việt hóa nếu có)",
  "naturalSuggestions": [
    { "zh": "Cách diễn đạt tự nhiên như người bản xứ 1", "pinyin": "Pinyin có dấu thanh", "vi": "Nghĩa tiếng Việt ngắn gọn" },
    { "zh": "Cách diễn đạt tự nhiên như người bản xứ 2", "pinyin": "Pinyin có dấu thanh", "vi": "Nghĩa tiếng Việt ngắn gọn" }
  ]
}`;
      return await callAIJSON(systemPrompt, userPrompt, { tier: 'deep', maxOutputTokens: 900, timeoutMs: 18000 });
    }

    function renderGrammarAIAnalysisHtml(res) {
      const ok = Boolean(res?.structureCorrect);
      const hasWbw = Boolean(res?.hasWordByWordError);
      const suggestions = Array.isArray(res?.naturalSuggestions)
        ? res.naturalSuggestions.filter(s => s && (typeof s === 'string' ? s.trim() : String(s.zh || '').trim())).slice(0, 2)
        : (res?.naturalSuggestion ? [{ zh: String(res.naturalSuggestion), pinyin: '', vi: '' }] : []);

      return `
        <div class="space-y-2.5 text-xs sm:text-sm">
          <div class="flex items-start gap-2">
            <span class="px-1.5 py-0.5 rounded-md font-bold text-[11px] shrink-0 ${ok ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'}">a</span>
            <div>
              <span class="font-semibold">${ok ? 'Đúng cấu trúc ngữ pháp:' : 'Cần chỉnh cấu trúc ngữ pháp:'}</span>
              <span>${escapeHtml(res?.structureFeedback || res?.comment || '')}</span>
            </div>
          </div>
          <div class="flex items-start gap-2">
            <span class="px-1.5 py-0.5 rounded-md font-bold text-[11px] shrink-0 ${hasWbw ? 'bg-rose-600 text-white' : 'bg-sky-600 text-white'}">b</span>
            <div>
              <span class="font-semibold">${hasWbw ? 'Có dấu hiệu dịch word-by-word:' : 'Cách dùng từ tự nhiên:'}</span>
              <span>${escapeHtml(res?.wordByWordFeedback || (hasWbw ? 'Một số cụm từ hơi bị ảnh hưởng cách nói tiếng Việt.' : 'Không bị lỗi dịch từng từ từ tiếng Việt.'))}</span>
            </div>
          </div>
          ${suggestions.length > 0 ? `
            <div class="pt-2 border-t border-black/10 dark:border-white/10 space-y-2">
              <div class="flex items-center gap-2 font-semibold">
                <span class="px-1.5 py-0.5 rounded-md font-bold text-[11px] bg-indigo-600 text-white shrink-0">c</span>
                <span>Gợi ý diễn đạt tự nhiên như người bản xứ:</span>
              </div>
              <div class="space-y-1.5 pl-6">
                ${suggestions.map(s => {
                  const zh = typeof s === 'string' ? s : String(s.zh || '').trim();
                  const py = typeof s === 'string' ? '' : String(s.pinyin || '').trim();
                  const vi = typeof s === 'string' ? '' : String(s.vi || '').trim();
                  return `
                    <div class="p-2 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-black/5 dark:border-white/10 flex items-start justify-between gap-2">
                      <div class="space-y-0.5 min-w-0">
                        <div class="font-hanzi text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(zh)}</div>
                        ${py ? `<div class="text-[11px] font-medium">${renderColoredPinyin(py)}</div>` : ''}
                        ${vi ? `<div class="text-[11px] text-slate-600 dark:text-slate-300">${escapeHtml(vi)}</div>` : ''}
                      </div>
                      <button type="button" data-speak-text="${escapeHtml(zh)}" title="Nghe câu gợi ý" class="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition shrink-0">
                        <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    window.checkGrammarCardSentenceWithAI = async function(grammarId) {
      const g = state.grammar.find(item => item.id === grammarId);
      if (!g) return;
      const inp = document.getElementById(`grammar-ai-input-${grammarId}`);
      const fb = document.getElementById(`grammar-ai-feedback-${grammarId}`);
      const btn = document.getElementById(`btn-grammar-ai-check-${grammarId}`);
      if (!inp || !fb || !btn) return;

      const sentence = (inp.value || '').trim();
      if (!sentence) {
        showToast('Vui lòng nhập 1 câu tiếng Trung áp dụng cấu trúc này trước khi chấm.', 'info');
        inp.focus();
        return;
      }

      if (!hasAnyAIApiKey()) {
        showToast('Bạn chưa nhập API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để cài đặt Key.', 'error');
        return;
      }

      const origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Đang chấm...</span>`;
      window.lucide?.createIcons({ root: btn });

      try {
        const grammarCtx = `"${g.name}" (${g.formula})${g.note ? ` — Ghi chú: ${g.note}` : ''}`;
        const res = await analyzeGrammarSentenceWithAI(grammarCtx, sentence);
        const ok = Boolean(res?.structureCorrect && !res?.hasWordByWordError);
        fb.classList.remove('hidden');
        fb.className = ok
          ? 'mt-2.5 rounded-xl p-3.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100 animate-fade-in'
          : 'mt-2.5 rounded-xl p-3.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100 animate-fade-in';
        fb.innerHTML = renderGrammarAIAnalysisHtml(res);
        window.lucide?.createIcons({ root: fb });
      } catch (err) {
        showToast(`Lỗi AI chấm câu: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = origHtml;
        window.lucide?.createIcons({ root: btn });
      }
    };

    async function handlePracticeAICustomSentence() {
      const inp = document.getElementById('practice-custom-sentence-input');
      const fb = document.getElementById('practice-custom-sentence-feedback');
      const btn = document.getElementById('btn-practice-ai-grade-custom');
      const sentence = (inp?.value || '').trim();
      if (!sentence) {
        showToast('Vui lòng nhập câu tiếng Trung tự đặt trước khi nhờ AI chấm.', 'info');
        inp?.focus();
        return;
      }

      if (!hasAnyAIApiKey()) {
        showToast('Bạn chưa nhập API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để cài đặt Key.', 'error');
        return;
      }

      const g = state.grammar.find(item => item.id === state.practice.currentGrammarId);
      const grammarCtx = state.practice.isMixed
        ? 'ôn tập hỗn hợp các cấu trúc ngữ pháp đã học'
        : (g ? `"${g.name}" (${g.formula})` : 'cấu trúc ngữ pháp tiếng Trung');

      const originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>AI đang chấm...</span>`;
      window.lucide?.createIcons({ root: btn });

      try {
        const res = await analyzeGrammarSentenceWithAI(grammarCtx, sentence);
        const ok = Boolean(res?.structureCorrect && !res?.hasWordByWordError);
        fb.classList.remove('hidden');
        fb.className = ok
          ? 'rounded-xl p-3.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100 animate-fade-in'
          : 'rounded-xl p-3.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100 animate-fade-in';
        fb.innerHTML = renderGrammarAIAnalysisHtml(res);
        window.lucide?.createIcons({ root: fb });
      } catch (err) {
        showToast(`Lỗi AI chấm câu tự đặt: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalHtml;
        window.lucide?.createIcons({ root: btn });
      }
    }


    function openAIExtractModal() {
      const modal = document.getElementById('ai-extract-modal');
      if (!modal) return;
      aiExtractedItems = [];
      document.getElementById('ai-extract-textarea').value = '';
      document.getElementById('ai-extract-results').innerHTML = '';
      document.getElementById('ai-extract-results-wrapper')?.classList.add('hidden');
      document.getElementById('btn-ai-extract-save')?.classList.add('hidden');
      modal.classList.remove('hidden');
      document.getElementById('ai-extract-textarea')?.focus();
    }

    function closeAIExtractModal() {
      document.getElementById('ai-extract-modal')?.classList.add('hidden');
    }

    async function runAIExtractVocab() {
      const text = (document.getElementById('ai-extract-textarea')?.value || '').trim();
      if (!text) {
        showToast('Vui lòng dán đoạn văn tiếng Trung trước.', 'info');
        return;
      }
      if (!hasAnyAIApiKey()) {
        showToast('Bạn chưa nhập API Key! Vui lòng mở "Cài đặt API Key" để cài đặt.', 'error');
        return;
      }

      const btn = document.getElementById('btn-ai-extract-run');
      const originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>AI đang trích xuất...</span>`;
      window.lucide?.createIcons({ root: btn });

      try {
        const systemPrompt = 'Bạn là giáo viên tiếng Trung. Chỉ trả về đúng 1 mảng JSON hợp lệ, không markdown, không giải thích thêm.';
        const userPrompt = `Hãy trích xuất danh sách các từ vựng tiếng Trung quan trọng (tối đa 20 từ) từ đoạn văn sau:
"${text}"

Trả về JSON array, mỗi phần tử gồm:
{
  "hanzi": "chữ Hán",
  "pinyin": "pinyin có dấu thanh",
  "meaning": "nghĩa tiếng Việt ngắn gọn",
  "pos": "1 trong: Danh từ, Động từ, Tính từ, Trạng từ, Đại từ, Lượng từ, Cụm từ",
  "hsk": "HSK 1..HSK 6 hoặc chuỗi rỗng",
  "note": "mẹo nhớ hoặc ngữ cảnh ngắn gọn"
}`;

        const raw = await callAIJSON(systemPrompt, userPrompt, { tier: 'fast', maxOutputTokens: 800, timeoutMs: 20000 });
        if (!Array.isArray(raw) || raw.length === 0) {
          throw new Error('AI không trích xuất được từ vựng nào.');
        }

        const existingSet = new Set(state.vocab.map(v => v.hanzi.trim()));
        aiExtractedItems = raw
          .filter(it => it && it.hanzi && it.meaning)
          .map(it => {
            const norm = normalizeVocabItem({
              hanzi: it.hanzi,
              pinyin: it.pinyin || '',
              meaning: it.meaning,
              pos: it.pos || '',
              hsk: it.hsk || '',
              note: it.note || ''
            });
            return { ...norm, alreadyExists: existingSet.has(norm.hanzi) };
          });

        const container = document.getElementById('ai-extract-results');
        container.innerHTML = aiExtractedItems.map((it, idx) => `
          <label class="flex items-start gap-2.5 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 cursor-pointer hover:border-emerald-400 transition">
            <input type="checkbox" data-extract-idx="${idx}" class="ai-extract-chk mt-1 w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" ${it.alreadyExists ? '' : 'checked'} />
            <div class="flex-1 min-w-0 text-xs space-y-0.5">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-hanzi text-base font-bold text-slate-900 dark:text-white">${escapeHtml(it.hanzi)}</span>
                <span class="text-blue-600 dark:text-blue-400 font-medium">${escapeHtml(it.pinyin)}</span>
                ${it.alreadyExists ? '<span class="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 text-[10px] font-semibold">Đã có</span>' : ''}
                ${it.hsk ? `<span class="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">${escapeHtml(it.hsk)}</span>` : ''}
              </div>
              <div class="text-slate-700 dark:text-slate-200 font-medium">${escapeHtml(it.meaning)}</div>
              ${it.note ? `<div class="text-slate-400 dark:text-slate-500">${escapeHtml(it.note)}</div>` : ''}
            </div>
          </label>
        `).join('');

        document.getElementById('ai-extract-summary').textContent = `Tìm thấy ${aiExtractedItems.length} từ`;
        document.getElementById('ai-extract-results-wrapper')?.classList.remove('hidden');
        document.getElementById('btn-ai-extract-save')?.classList.remove('hidden');
      } catch (err) {
        showToast(`Lỗi trích xuất AI: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalHtml;
        window.lucide?.createIcons({ root: btn });
      }
    }


    function toggleAIExtractSelectAll() {
      const chks = Array.from(document.querySelectorAll('.ai-extract-chk'));
      if (chks.length === 0) return;
      const allChecked = chks.every(c => c.checked);
      chks.forEach(c => { c.checked = !allChecked; });
    }

    function saveAIExtractVocab() {
      const chks = Array.from(document.querySelectorAll('.ai-extract-chk:checked'));
      if (chks.length === 0) {
        showToast('Hãy chọn ít nhất 1 từ để lưu.', 'info');
        return;
      }

      let added = 0;
      let updated = 0;
      chks.forEach(chk => {
        const idx = parseInt(chk.dataset.extractIdx, 10);
        const item = aiExtractedItems[idx];
        if (!item) return;

        const existingIdx = state.vocab.findIndex(v => v.hanzi.trim() === item.hanzi);
        if (existingIdx !== -1) {
          const prev = state.vocab[existingIdx];
          state.vocab[existingIdx] = {
            ...prev,
            meaning: item.meaning || prev.meaning,
            pinyin: item.pinyin || prev.pinyin,
            pos: item.pos || prev.pos,
            hsk: item.hsk || prev.hsk,
            note: item.note || prev.note
          };
          updated++;
        } else {
          const { alreadyExists, ...cleanItem } = item;
          state.vocab.unshift(cleanItem);
          added++;
        }
      });

      if (added > 0) markVocabAddedForBackup(added);
      saveVocab();
      renderLessonSelects();
      renderVocabList();
      updateQuizDeckInfoUI();
      updateBadges();
      closeAIExtractModal();
      showToast(`Đã lưu từ đoạn văn: +${added} từ mới, cập nhật ${updated} từ!`, 'success');
    }

    // Vocab Detail & Stroke Order Modal
    let detailWriters = [];
    let detailCurrentVocabId = null;
    let detailAiExamples = [];

    async function generateDetailAIExamples() {
      const item = state.vocab.find(v => v.id === detailCurrentVocabId);
      if (!item) return;
      if (!hasAnyAIApiKey()) {
        showToast('Bạn chưa nhập API Key! Vui lòng cài đặt API Key để dùng tính năng này.', 'error');
        return;
      }

      const btn = document.getElementById('btn-detail-ai-examples');
      const box = document.getElementById('detail-ai-examples-box');
      const originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>AI đang tạo ví dụ...</span>`;
      window.lucide?.createIcons({ root: btn });

      try {
        const systemPrompt = 'Bạn là giáo viên tiếng Trung. Chỉ trả về đúng 1 JSON array hợp lệ, không markdown, không giải thích thêm.';
        const userPrompt = `Tạo 2 câu ví dụ tiếng Trung ngắn gọn, tự nhiên có chứa từ "${item.hanzi}" (nghĩa: "${item.meaning}").
Trả về JSON array gồm 2 phần tử, mỗi phần tử có:
{
  "zh": "câu tiếng Trung",
  "pinyin": "phiên âm pinyin có dấu thanh",
  "vi": "nghĩa tiếng Việt"
}`;

        const raw = await callAIJSON(systemPrompt, userPrompt, { tier: 'fast', maxOutputTokens: 650, timeoutMs: 15000 });
        if (!Array.isArray(raw) || raw.length === 0) {
          throw new Error('AI không trả về câu ví dụ hợp lệ.');
        }

        detailAiExamples = raw.slice(0, 2).map(ex => ({
          zh: String(ex.zh || '').trim(),
          pinyin: String(ex.pinyin || '').trim(),
          vi: String(ex.vi || '').trim()
        })).filter(ex => ex.zh);

        box.classList.remove('hidden');
        box.innerHTML = detailAiExamples.map((ex, idx) => `
          <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span class="font-hanzi text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(ex.zh)}</span>
              <button type="button" data-speak-text="${escapeHtml(ex.zh)}" title="Nghe phát âm" class="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition shrink-0">
                <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
            ${ex.pinyin ? `<div class="text-blue-600 dark:text-blue-400">${escapeHtml(ex.pinyin)}</div>` : ''}
            <div class="text-slate-600 dark:text-slate-300">${escapeHtml(ex.vi)}</div>
            <button type="button" data-save-detail-ex="${idx}" class="mt-1 px-2 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-[11px] font-medium transition">
              + Lưu ví dụ
            </button>
          </div>
        `).join('');
        window.lucide?.createIcons({ root: box });
      } catch (err) {
        showToast(`Lỗi tạo ví dụ AI: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalHtml;
        window.lucide?.createIcons({ root: btn });
      }
    }


    async function generateBatchExamplesWithAI(triggerBtnId = 'btn-vocab-ai-batch-examples') {
      if (state.vocab.length === 0) {
        showToast('Kho từ vựng đang trống.', 'info');
        return;
      }
      if (!hasAnyAIApiKey()) {
        showToast('Bạn chưa nhập API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để cài đặt Key.', 'error');
        return;
      }

      const selectedList = state.selectedVocabIds.size > 0
        ? state.vocab.filter(v => state.selectedVocabIds.has(v.id))
        : state.vocab;
      const missingPool = selectedList.filter(v => !Array.isArray(v.examples) || v.examples.length === 0);
      const targets = missingPool.slice(0, 10);

      if (targets.length === 0) {
        showToast(
          state.selectedVocabIds.size > 0
            ? 'Tất cả các từ bạn đang chọn đều đã có câu ví dụ!'
            : 'Tất cả từ vựng trong kho đều đã có câu ví dụ!',
          'info'
        );
        return;
      }

      const btn = document.getElementById(triggerBtnId);
      const origHtml = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>AI đang tạo (${targets.length} từ)...</span>`;
        window.lucide?.createIcons({ root: btn });
      }

      try {
        const listStr = targets.map(v => `${v.hanzi} (${v.pinyin || ''}: ${v.meaning})`).join('; ');
        const systemPrompt = 'Bạn là giáo viên tiếng Trung chuyên luyện HSK. Chỉ trả về đúng 1 JSON array hợp lệ, không markdown, không giải thích ngoài JSON.';
        const userPrompt = `Với mỗi từ vựng tiếng Trung sau đây, hãy tạo đúng 1 câu ví dụ ngắn gọn, tự nhiên trình độ HSK 2-3 có chứa chính xác từ đó: ${listStr}.
Trả về JSON array với đúng cấu trúc:
[
  { "hanzi": "từ gốc chính xác", "zh": "Câu ví dụ tiếng Trung", "pinyin": "Pinyin có dấu thanh", "vi": "Nghĩa tiếng Việt" }
]`;

        const raw = await callAIJSON(systemPrompt, userPrompt, { tier: 'fast', maxOutputTokens: 800, timeoutMs: 25000 });
        if (!Array.isArray(raw) || raw.length === 0) {
          throw new Error('AI không trả về danh sách câu ví dụ hợp lệ.');
        }

        let updatedCount = 0;
        raw.forEach(entry => {
          const h = String(entry?.hanzi || '').trim();
          const zh = String(entry?.zh || '').trim();
          const pinyin = String(entry?.pinyin || '').trim();
          const vi = String(entry?.vi || '').trim();
          if (!zh) return;
          const target = targets.find(t => t.hanzi === h) || targets.find(t => zh.includes(t.hanzi));
          if (!target) return;
          if (!Array.isArray(target.examples)) target.examples = [];
          if (!target.examples.some(ex => ex.zh === zh)) {
            target.examples.push({ zh, pinyin, vi });
            updatedCount++;
          }
        });

        if (updatedCount > 0) {
          saveVocab();
          renderVocabList();
          showToast(`Đã bổ sung câu ví dụ AI cho ${updatedCount} từ vựng!`, 'success');
        } else {
          showToast('Không có câu ví dụ mới nào được thêm.', 'info');
        }
      } catch (err) {
        showToast(`Lỗi AI tạo ví dụ hàng loạt: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = origHtml;
          window.lucide?.createIcons({ root: btn });
        }
      }
    }

    let detailAiEtymology = null;
    let activeSpeechRec = null;

    async function generateDetailAIEtymology() {
      const item = state.vocab.find(v => v.id === detailCurrentVocabId);
      if (!item) return;

      if (!hasAnyAIApiKey()) {
        showToast('Bạn chưa nhập API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để cài đặt Key.', 'error');
        return;
      }

      const btn = document.getElementById('btn-detail-ai-etymology');
      const box = document.getElementById('detail-ai-etymology-box');
      const originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>AI đang chiết tự...</span>`;
      window.lucide?.createIcons({ root: btn });

      try {
        const systemPrompt = 'Bạn là giáo viên tiếng Trung chuyên sâu về chiết tự Hán tự và phân biệt từ dễ nhầm. Chỉ trả về đúng 1 JSON object hợp lệ, không markdown, không giải thích thêm.';
        const userPrompt = `Phân tích từ tiếng Trung "${item.hanzi}" (Pinyin: "${item.pinyin || ''}", nghĩa: "${item.meaning}") và trả về JSON với đúng cấu trúc:
{
  "radicals": "phân tích ngắn gọn cấu tạo bộ thủ / chữ thành phần bằng tiếng Việt",
  "mnemonic": "1 mẹo nhớ ngắn gọn, sinh động bằng tiếng Việt",
  "confusable": [
    { "hanzi": "từ dễ nhầm 1", "pinyin": "pinyin", "meaning": "nghĩa ngắn", "diff": "điểm khác biệt ngắn gọn" }
  ]
}
(Trả về 1 hoặc 2 từ dễ nhầm trong mảng confusable).`;

        const res = await callAIJSON(systemPrompt, userPrompt, { tier: 'fast', maxOutputTokens: 650, timeoutMs: 15000 });
        if (!res || (!res.radicals && !res.mnemonic)) {
          throw new Error('AI không trả về dữ liệu chiết tự hợp lệ.');
        }

        detailAiEtymology = {
          radicals: String(res.radicals || '').trim(),
          mnemonic: String(res.mnemonic || '').trim(),
          confusable: Array.isArray(res.confusable) ? res.confusable.slice(0, 2).map(c => ({
            hanzi: String(c?.hanzi || '').trim(),
            pinyin: String(c?.pinyin || '').trim(),
            meaning: String(c?.meaning || '').trim(),
            diff: String(c?.diff || '').trim()
          })).filter(c => c.hanzi) : []
        };

        box.classList.remove('hidden');
        box.innerHTML = `
          <div class="p-3 rounded-xl bg-violet-50/70 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 text-xs space-y-2">
            ${detailAiEtymology.radicals ? `<div><strong class="text-violet-700 dark:text-violet-300">Chiết tự / Bộ thủ:</strong> <span class="text-slate-700 dark:text-slate-200">${escapeHtml(detailAiEtymology.radicals)}</span></div>` : ''}
            ${detailAiEtymology.mnemonic ? `<div><strong class="text-violet-700 dark:text-violet-300">Mẹo nhớ:</strong> <span class="text-slate-700 dark:text-slate-200">${escapeHtml(detailAiEtymology.mnemonic)}</span></div>` : ''}
            ${detailAiEtymology.confusable.length > 0 ? `
              <div class="space-y-1">
                <strong class="text-violet-700 dark:text-violet-300">Từ dễ nhầm lẫn:</strong>
                ${detailAiEtymology.confusable.map(c => `
                  <div class="pl-2 border-l-2 border-violet-300 dark:border-violet-700 text-slate-700 dark:text-slate-200">
                    <span class="font-hanzi font-bold">${escapeHtml(c.hanzi)}</span>
                    ${c.pinyin ? `<span class="text-blue-600 dark:text-blue-400">(${escapeHtml(c.pinyin)})</span>` : ''}
                    ${c.meaning ? `– ${escapeHtml(c.meaning)}` : ''}${c.diff ? `: ${escapeHtml(c.diff)}` : ''}
                  </div>
                `).join('')}
              </div>
            ` : ''}
            <button type="button" data-save-detail-etymology="1" class="mt-1 px-2.5 py-1 rounded-lg bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 hover:bg-violet-200 dark:hover:bg-violet-900/60 text-[11px] font-medium transition">
              + Lưu chiết tự vào ghi chú
            </button>
          </div>
        `;
        window.lucide?.createIcons({ root: box });
      } catch (err) {
        showToast(`Lỗi AI chiết tự: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalHtml;
        window.lucide?.createIcons({ root: btn });
      }
    }

    let aiReadingData = null;
    let aiReadingShowPinyin = true;
    let aiReadingShowVi = true;

    function highlightTargetWordsInZh(zhStr, targetWords) {
      let html = escapeHtml(zhStr || '');
      const sorted = Array.from(new Set((targetWords || []).map(w => String(w || '').trim()).filter(Boolean)))
        .sort((a, b) => b.length - a.length);
      if (sorted.length === 0) return html;
      const pattern = sorted.map(w => escapeHtml(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
      if (!pattern) return html;
      const re = new RegExp(`(${pattern})`, 'g');
      return html.replace(re, '<strong class="px-1 rounded bg-amber-200/80 dark:bg-amber-800/60 text-slate-900 dark:text-amber-100 font-bold">$1</strong>');
    }

    let vocabMiniStoryData = null;
    let vocabMiniStoryShowPinyin = true;
    let vocabMiniStoryShowVi = true;

    function renderVocabMiniStoryCard() {
      const card = document.getElementById('vocab-mini-story-card');
      if (!card || !vocabMiniStoryData) return;

      const titleEl = document.getElementById('vocab-story-title');
      if (titleEl) titleEl.textContent = vocabMiniStoryData.title || 'Đoạn hội thoại HSK 3';

      const targetsEl = document.getElementById('vocab-story-targets');
      if (targetsEl) {
        targetsEl.innerHTML = (vocabMiniStoryData.targetWords || []).map(w =>
          `<span class="text-xs font-hanzi font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800">${escapeHtml(w)}</span>`
        ).join('');
      }

      const pyBtn = document.getElementById('btn-vocab-story-toggle-pinyin');
      const viBtn = document.getElementById('btn-vocab-story-toggle-vi');
      if (pyBtn) pyBtn.textContent = vocabMiniStoryShowPinyin ? 'Ẩn Pinyin' : 'Hiện Pinyin';
      if (viBtn) viBtn.textContent = vocabMiniStoryShowVi ? 'Ẩn dịch Việt' : 'Hiện dịch Việt';

      const linesEl = document.getElementById('vocab-story-lines');
      if (linesEl) {
        linesEl.innerHTML = (vocabMiniStoryData.lines || []).map(line => `
          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
            <div class="space-y-1 flex-1 min-w-0">
              <div class="font-hanzi text-base sm:text-lg font-medium text-slate-900 dark:text-white leading-relaxed">${highlightTargetWordsInZh(line.zh, vocabMiniStoryData.targetWords)}</div>
              ${vocabMiniStoryShowPinyin && line.pinyin ? `<div class="text-xs sm:text-sm font-medium">${renderColoredPinyin(line.pinyin)}</div>` : ''}
              ${vocabMiniStoryShowVi && line.vi ? `<div class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">${escapeHtml(line.vi)}</div>` : ''}
            </div>
            <button type="button" data-speak-text="${escapeHtml(line.zh || '')}" title="Nghe câu này" class="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition shrink-0">
              <i data-lucide="volume-2" class="w-4 h-4"></i>
            </button>
          </div>
        `).join('');
      }
      card.classList.remove('hidden');
      window.lucide?.createIcons({ root: card });
    }

    function playVocabMiniStoryAll() {
      if (!vocabMiniStoryData || !Array.isArray(vocabMiniStoryData.lines) || vocabMiniStoryData.lines.length === 0) return;
      const fullText = vocabMiniStoryData.lines.map(l => String(l.zh || '').trim()).filter(Boolean).join('。');
      if (fullText) speakChinese(fullText);
    }

    async function generateVocabMiniStoryWithAI(triggerBtnId = 'btn-vocab-mini-story') {
      if (state.vocab.length === 0) {
        showToast('Kho từ vựng đang trống. Hãy thêm từ trước khi tạo đoạn hội thoại.', 'info');
        return;
      }
      if (!hasAnyAIApiKey()) {
        showToast('Bạn chưa nhập API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để cài đặt Key.', 'error');
        return;
      }

      const picked = typeof pickWordsForMiniStory === 'function'
        ? pickWordsForMiniStory(10, 15)
        : state.vocab.slice(-15);

      if (picked.length === 0) {
        showToast('Không có từ vựng nào phù hợp để tạo đoạn hội thoại.', 'info');
        return;
      }

      const btn = document.getElementById(triggerBtnId);
      const origHtml = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>AI đang viết hội thoại...</span>`;
        window.lucide?.createIcons({ root: btn });
      }

      try {
        const wordListText = picked.map(v => `${v.hanzi} (${v.pinyin || ''}: ${v.meaning})`).join('; ');
        const systemPrompt = 'Bạn là giáo viên tiếng Trung chuyên luyện đọc hiểu HSK 3. Chỉ trả về đúng 1 JSON object hợp lệ, không markdown, không giải thích ngoài JSON.';
        const userPrompt = `Viết 1 đoạn hội thoại hoặc câu chuyện ngắn (5 đến 7 câu) trình độ HSK 3 thật tự nhiên, mạch lạc, lồng ghép tự nhiên các từ vựng mục tiêu sau: ${wordListText}.
Trả về đúng JSON object theo mẫu:
{
  "title": "Tiêu đề ngắn bằng tiếng Việt (kèm tiêu đề tiếng Trung)",
  "targetWords": ["từ 1", "từ 2"],
  "lines": [
    { "zh": "Câu tiếng Trung tự nhiên 1", "pinyin": "Phiên âm pinyin có dấu thanh đầy đủ", "vi": "Bản dịch tiếng Việt tự nhiên 1" }
  ]
}`;

        const res = await callAIJSON(systemPrompt, userPrompt, { tier: 'deep', maxOutputTokens: 1000, timeoutMs: 20000 });
        if (!res || !Array.isArray(res.lines) || res.lines.length === 0) {
          throw new Error('AI không trả về đoạn hội thoại hợp lệ.');
        }

        vocabMiniStoryData = {
          title: String(res.title || 'Đoạn hội thoại HSK 3 từ các từ đã học').trim(),
          targetWords: picked.map(v => v.hanzi),
          lines: res.lines.map(l => ({
            zh: String(l?.zh || '').trim(),
            pinyin: String(l?.pinyin || '').trim(),
            vi: String(l?.vi || '').trim()
          })).filter(l => l.zh)
        };
        vocabMiniStoryShowPinyin = true;
        vocabMiniStoryShowVi = true;
        renderVocabMiniStoryCard();
        document.getElementById('vocab-mini-story-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (err) {
        showToast(`Lỗi AI tạo đoạn hội thoại: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = origHtml;
          window.lucide?.createIcons({ root: btn });
        }
      }
    }

    function renderAIReadingCard() {
      const card = document.getElementById('ai-reading-card');
      if (!card || !aiReadingData) return;

      document.getElementById('ai-reading-title').textContent = aiReadingData.title || 'Đoạn hội thoại / đọc hiểu';
      const targetsEl = document.getElementById('ai-reading-targets');
      if (targetsEl) {
        targetsEl.innerHTML = (aiReadingData.targetWords || []).map(w =>
          `<span class="text-xs font-hanzi font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800">${escapeHtml(w)}</span>`
        ).join('');
      }

      const pyBtn = document.getElementById('btn-ai-reading-toggle-pinyin');
      const viBtn = document.getElementById('btn-ai-reading-toggle-vi');
      if (pyBtn) pyBtn.textContent = aiReadingShowPinyin ? 'Ẩn Pinyin' : 'Hiện Pinyin';
      if (viBtn) viBtn.textContent = aiReadingShowVi ? 'Ẩn nghĩa' : 'Hiện nghĩa';

      const linesEl = document.getElementById('ai-reading-lines');
      if (linesEl) {
        linesEl.innerHTML = (aiReadingData.lines || []).map(line => `
          <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
            <div class="space-y-1 flex-1 min-w-0">
              <div class="font-hanzi text-base sm:text-lg font-medium text-slate-900 dark:text-white leading-relaxed">${highlightTargetWordsInZh(line.zh, aiReadingData.targetWords)}</div>
              ${aiReadingShowPinyin && line.pinyin ? `<div class="text-xs sm:text-sm font-medium">${renderColoredPinyin(line.pinyin)}</div>` : ''}
              ${aiReadingShowVi && line.vi ? `<div class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">${escapeHtml(line.vi)}</div>` : ''}
            </div>
            <button type="button" data-speak-text="${escapeHtml(line.zh || '')}" title="Nghe câu này" class="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition shrink-0">
              <i data-lucide="volume-2" class="w-4 h-4"></i>
            </button>
          </div>
        `).join('');
      }
      card.classList.remove('hidden');
      window.lucide?.createIcons({ root: card });
    }

    function playAIReadingAll() {
      if (!aiReadingData || !Array.isArray(aiReadingData.lines) || aiReadingData.lines.length === 0) return;
      const fullText = aiReadingData.lines.map(l => String(l.zh || '').trim()).filter(Boolean).join('。');
      if (fullText) speakChinese(fullText);
    }

    async function generateAIWeakWordsReading() {
      if (state.vocab.length === 0) {
        showToast('Kho từ vựng đang trống. Hãy thêm từ trước khi tạo bài đọc.', 'info');
        return;
      }
      if (!hasAnyAIApiKey()) {
        showToast('Bạn chưa nhập API Key! Vui lòng mở "Cài đặt API Key" trên thanh tiêu đề để cài đặt Key.', 'error');
        return;
      }

      // Ưu tiên Top 5 từ có wrongCount cao nhất; nếu chưa đủ 5 từ thì bổ sung ngẫu nhiên từ chủ đề/bộ lọc đang chọn
      const wrongPool = state.vocab
        .filter(v => (Number(v.wrongCount) || 0) > 0)
        .sort((a, b) => (Number(b.wrongCount) || 0) - (Number(a.wrongCount) || 0));
      const picked = wrongPool.slice(0, 5);
      if (picked.length < 5) {
        const pickedIds = new Set(picked.map(v => v.id));
        const activePool = typeof getFilteredVocab === 'function' ? getFilteredVocab() : state.vocab;
        const topicCandidates = shuffleArray(activePool.filter(v => !pickedIds.has(v.id)));
        for (const item of topicCandidates) {
          if (picked.length >= 5) break;
          picked.push(item);
          pickedIds.add(item.id);
        }
        if (picked.length < 5) {
          const fallbackCandidates = shuffleArray(state.vocab.filter(v => !pickedIds.has(v.id)));
          for (const item of fallbackCandidates) {
            if (picked.length >= 5) break;
            picked.push(item);
            pickedIds.add(item.id);
          }
        }
      }
      if (picked.length === 0) {
        showToast('Không có từ nào phù hợp để tạo bài đọc.', 'info');
        return;
      }

      const btn = document.getElementById('btn-ai-weak-reading');
      const origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>AI đang viết bài đọc...</span>`;
      window.lucide?.createIcons({ root: btn });

      try {
        const wordListText = picked.map(v => `${v.hanzi} (${v.pinyin || ''}: ${v.meaning})`).join('; ');
        const systemPrompt = 'Bạn là giáo viên tiếng Trung giàu kinh nghiệm. Chỉ trả về đúng 1 JSON object hợp lệ, không markdown, không giải thích thêm.';
        const userPrompt = `Viết 1 đoạn hội thoại ngắn hoặc đoạn văn tiếng Trung tự nhiên, dễ hiểu (khoảng 4–6 câu) lồng ghép toàn bộ các từ vựng sau: ${wordListText}.
Trả về đúng JSON object theo mẫu:
{
  "title": "Tiêu đề ngắn bằng tiếng Việt (kèm tiếng Trung nếu phù hợp)",
  "targetWords": ["từ 1", "từ 2"],
  "lines": [
    { "zh": "Câu tiếng Trung 1", "pinyin": "Phiên âm pinyin có dấu thanh", "vi": "Nghĩa tiếng Việt 1" }
  ]
}`;

        const res = await callAIJSON(systemPrompt, userPrompt, { tier: 'deep', maxOutputTokens: 950, timeoutMs: 15000 });
        if (!res || !Array.isArray(res.lines) || res.lines.length === 0) {
          throw new Error('AI không trả về bài đọc hợp lệ.');
        }

        aiReadingData = {
          title: String(res.title || 'Bài đọc luyện tập từ hay sai').trim(),
          targetWords: Array.isArray(res.targetWords) && res.targetWords.length > 0
            ? res.targetWords.map(w => String(w || '').trim()).filter(Boolean)
            : picked.map(v => v.hanzi),
          lines: res.lines.map(l => ({
            zh: String(l?.zh || '').trim(),
            pinyin: String(l?.pinyin || '').trim(),
            vi: String(l?.vi || '').trim()
          })).filter(l => l.zh)
        };
        aiReadingShowPinyin = true;
        aiReadingShowVi = true;
        renderAIReadingCard();
        document.getElementById('ai-reading-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (err) {
        showToast(`Lỗi AI tạo bài đọc: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = origHtml;
        window.lucide?.createIcons({ root: btn });
      }
    }

    let aiTopicDeckDraft = { vocab: [], grammar: [], topic: '', hsk: 'HSK 3' };

    function openAITopicModal() {
      const modal = document.getElementById('ai-topic-modal');
      if (!modal) return;
      modal.classList.remove('hidden');
      document.getElementById('ai-topic-name')?.focus();
    }

    function closeAITopicModal() {
      document.getElementById('ai-topic-modal')?.classList.add('hidden');
    }

    async function runAITopicDeck() {
      if (!hasAnyAIApiKey()) {
        showToast('Vui lòng cài đặt API Key (Google AI Studio hoặc OpenRouter) để dùng AI tạo bộ chủ đề.', 'error');
        return;
      }

      const topic = document.getElementById('ai-topic-name')?.value.trim();
      const hsk = document.getElementById('ai-topic-hsk')?.value || 'HSK 3';
      const count = Number(document.getElementById('ai-topic-count')?.value) || 8;
      if (!topic) {
        showToast('Vui lòng nhập chủ đề cần tạo (VD: Đi khám bệnh).', 'info');
        return;
      }

      const btn = document.getElementById('btn-ai-topic-run');
      const origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>AI đang tạo bộ học...</span>`;
      window.lucide?.createIcons({ root: btn });

      try {
        const prompt = `Tạo bộ học tiếng Trung chủ đề "${topic}" trình độ ${hsk}, gồm đúng ${count} từ vựng và 2 cấu trúc ngữ pháp liên quan.
Trả về đúng 1 JSON object:
{
  "vocab": [
    { "hanzi": "...", "pinyin": "...", "meaning": "nghĩa tiếng Việt", "pos": "Danh từ|Động từ|Tính từ|Trạng từ|Cụm từ", "exampleZh": "1 câu ví dụ ngắn chứa từ này", "exampleVi": "dịch nghĩa câu ví dụ" }
  ],
  "grammar": [
    { "name": "Tên cấu trúc tiếng Việt", "formula": "công thức tiếng Trung", "note": "cách dùng ngắn gọn", "sentences": [ { "vi": "câu tiếng Việt", "zh": "câu tiếng Trung" }, { "vi": "câu tiếng Việt 2", "zh": "câu tiếng Trung 2" } ] }
  ]
}
Chỉ trả về JSON hợp lệ, không markdown.`;

        const res = await callAIJSON(
          'Bạn là chuyên gia biên soạn giáo trình HSK. Chỉ trả về JSON hợp lệ.',
          prompt,
          { tier: 'fast', maxOutputTokens: 800, timeoutMs: 15000 }
        );

        const existingHanzi = new Set(state.vocab.map(v => String(v.hanzi || '').trim()));
        const existingFormulas = new Set(state.grammar.map(g => normalizeChinese(g.formula)));

        const vocabList = Array.isArray(res?.vocab) ? res.vocab.map(v => ({
          hanzi: String(v?.hanzi || '').trim(),
          pinyin: String(v?.pinyin || '').trim(),
          meaning: String(v?.meaning || '').trim(),
          pos: String(v?.pos || '').trim(),
          examples: v?.exampleZh ? [{ zh: String(v.exampleZh).trim(), pinyin: '', vi: String(v.exampleVi || '').trim() }] : [],
          exists: existingHanzi.has(String(v?.hanzi || '').trim())
        })).filter(v => v.hanzi && v.meaning) : [];

        const grammarList = Array.isArray(res?.grammar) ? res.grammar.map(g => ({
          name: String(g?.name || '').trim(),
          formula: String(g?.formula || '').trim(),
          note: String(g?.note || '').trim(),
          sentences: Array.isArray(g?.sentences) ? g.sentences.filter(s => s?.vi && s?.zh) : [],
          exists: existingFormulas.has(normalizeChinese(g?.formula || ''))
        })).filter(g => g.name && g.formula) : [];

        if (vocabList.length === 0 && grammarList.length === 0) {
          throw new Error('AI không trả về dữ liệu hợp lệ.');
        }

        aiTopicDeckDraft = { vocab: vocabList, grammar: grammarList, topic, hsk };

        const wrapper = document.getElementById('ai-topic-results-wrapper');
        const summary = document.getElementById('ai-topic-summary');
        const resultsEl = document.getElementById('ai-topic-results');
        const saveBtn = document.getElementById('btn-ai-topic-save');

        summary.textContent = `Chủ đề "${topic}" (${hsk}): ${vocabList.length} từ vựng & ${grammarList.length} cấu trúc ngữ pháp`;
        resultsEl.innerHTML = [
          ...vocabList.map((v, idx) => `
            <label class="flex items-start gap-2.5 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 cursor-pointer text-xs">
              <input type="checkbox" class="ai-topic-vocab-chk mt-0.5 w-4 h-4 rounded text-violet-600" value="${idx}" ${v.exists ? '' : 'checked'} />
              <div class="flex-1 space-y-0.5">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-hanzi text-base font-bold text-slate-900 dark:text-white">${escapeHtml(v.hanzi)}</span>
                  <span class="text-blue-600 dark:text-blue-400 font-medium">${escapeHtml(v.pinyin)}</span>
                  ${v.exists ? '<span class="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 text-[10px] font-semibold">Đã có</span>' : ''}
                </div>
                <div class="text-slate-700 dark:text-slate-200 font-medium">${escapeHtml(v.meaning)}</div>
              </div>
            </label>
          `),
          ...grammarList.map((g, idx) => `
            <label class="flex items-start gap-2.5 p-2.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 cursor-pointer text-xs">
              <input type="checkbox" class="ai-topic-grammar-chk mt-0.5 w-4 h-4 rounded text-indigo-600" value="${idx}" ${g.exists ? '' : 'checked'} />
              <div class="flex-1 space-y-0.5">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-semibold">Ngữ pháp</span>
                  <span class="font-semibold text-slate-900 dark:text-white">${escapeHtml(g.name)}</span>
                  <span class="font-hanzi font-bold text-indigo-700 dark:text-indigo-300">${escapeHtml(g.formula)}</span>
                </div>
                ${g.note ? `<div class="text-slate-600 dark:text-slate-300">${escapeHtml(g.note)}</div>` : ''}
              </div>
            </label>
          `)
        ].join('');

        wrapper?.classList.remove('hidden');
        saveBtn?.classList.remove('hidden');
      } catch (err) {
        showToast(`Lỗi AI tạo bộ chủ đề: ${err.message || 'Không thể kết nối OpenRouter'}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = origHtml;
        window.lucide?.createIcons({ root: btn });
      }
    }

    function saveAITopicDeck() {
      const vocabIndices = Array.from(document.querySelectorAll('.ai-topic-vocab-chk:checked')).map(el => Number(el.value));
      const grammarIndices = Array.from(document.querySelectorAll('.ai-topic-grammar-chk:checked')).map(el => Number(el.value));
      if (vocabIndices.length === 0 && grammarIndices.length === 0) {
        showToast('Hãy chọn ít nhất 1 mục để lưu.', 'info');
        return;
      }

      let addedV = 0;
      let addedG = 0;
      const existingHanzi = new Set(state.vocab.map(v => String(v.hanzi || '').trim()));
      const existingFormulas = new Set(state.grammar.map(g => normalizeChinese(g.formula)));

      vocabIndices.forEach(idx => {
        const it = aiTopicDeckDraft.vocab[idx];
        if (!it || existingHanzi.has(it.hanzi)) return;
        existingHanzi.add(it.hanzi);
        state.vocab.unshift({
          id: generateId('v'),
          hanzi: it.hanzi,
          pinyin: it.pinyin,
          meaning: it.meaning,
          pos: it.pos || '',
          topic: aiTopicDeckDraft.topic,
          hsk: aiTopicDeckDraft.hsk,
          lesson: '',
          note: '',
          examples: it.examples || [],
          learned: false,
          correctCount: 0,
          wrongCount: 0,
          repetitions: 0,
          interval: 0,
          nextReview: 0,
          createdAt: Date.now()
        });
        addedV++;
      });

      grammarIndices.forEach(idx => {
        const g = aiTopicDeckDraft.grammar[idx];
        if (!g || existingFormulas.has(normalizeChinese(g.formula))) return;
        existingFormulas.add(normalizeChinese(g.formula));
        state.grammar.unshift({
          id: generateId('g'),
          name: g.name,
          formula: g.formula,
          note: g.note || '',
          sentences: g.sentences || [],
          learned: false,
          repetitions: 0,
          interval: 0,
          nextReviewAt: 0,
          lastReviewedAt: 0,
          createdAt: Date.now()
        });
        addedG++;
      });

      if (aiTopicDeckDraft.topic && !state.topics.includes(aiTopicDeckDraft.topic)) {
        state.topics.push(aiTopicDeckDraft.topic);
        saveTopics();
      }
      if (addedV > 0) {
        saveVocab();
        if (typeof renderTopicSelects === 'function') renderTopicSelects();
        if (typeof renderLessonSelects === 'function') renderLessonSelects();
        if (typeof renderVocabList === 'function') renderVocabList();
      }
      if (addedG > 0) {
        saveGrammar();
        if (typeof renderGrammarList === 'function') renderGrammarList();
        if (typeof renderPracticeSelector === 'function') renderPracticeSelector();
      }

      closeAITopicModal();
      showToast(`Đã lưu ${addedV} từ vựng và ${addedG} cấu trúc ngữ pháp!`, 'success');
    }

    // =========================================================================
    // MODULE: AI PRONUNCIATION PRACTICE & GEMINI AUDIO GRADING
    // =========================================================================
    let activePronounceSession = null;

    function blobToBase64(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = String(reader.result || '');
          const commaIdx = dataUrl.indexOf(',');
          if (commaIdx === -1) {
            reject(new Error('Không thể chuyển đổi dữ liệu âm thanh sang Base64.'));
            return;
          }
          resolve(dataUrl.slice(commaIdx + 1));
        };
        reader.onerror = () => reject(new Error('Lỗi đọc dữ liệu âm thanh từ micro.'));
        reader.readAsDataURL(blob);
      });
    }

    function pickSupportedAudioMimeType() {
      if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
        return 'audio/webm';
      }
      const candidates = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus'
      ];
      for (const type of candidates) {
        if (MediaRecorder.isTypeSupported(type)) return type;
      }
      return '';
    }

    async function gradePronunciationWithGemini(audioBlob, targetText, options = {}) {
      const useBackend = typeof hasBackendConfig === 'function' && hasBackendConfig();
      const geminiKey = typeof getGeminiApiKey === 'function' ? getGeminiApiKey() : '';
      if (!useBackend && !geminiKey) {
        const err = new Error('Bạn chưa cấu hình Backend (Cloud Run) hoặc Google AI Studio (Gemini) API Key. Vui lòng mở "Cài đặt API Key" để thiết lập.');
        err.code = 'NO_GEMINI_KEY';
        throw err;
      }

      const rawMime = String(audioBlob?.type || options.mimeType || 'audio/webm');
      const cleanMime = rawMime.split(';')[0].trim() || 'audio/webm';
      const base64Audio = await blobToBase64(audioBlob);

      const model = 'gemini-3.5-flash-lite';
      const timeoutMs = Number(options.timeoutMs) || 25000;
      const pinyinHint = String(options.pinyin || '').trim();
      const meaningHint = String(options.meaning || '').trim();

      const systemInstruction = 'Bạn là giáo viên dạy phát âm tiếng Trung phổ thông (普通话) chuyên sâu cho học viên người Việt. Hãy nghe trực tiếp file âm thanh để đánh giá chính xác thanh điệu (thanh 1, 2, 3, 4, thanh nhẹ), thanh mẫu (zh/ch/sh, z/c/s, j/q/x, b/p, d/t, g/k...) và vận mẫu (ü, an/ang, en/eng, in/ing...). Luôn trả về duy nhất 1 JSON object hợp lệ, không markdown, không giải thích ngoài JSON.';

      const prompt = `Hãy nghe kỹ bản thu âm giọng đọc tiếng Trung của học viên và chấm điểm phát âm dựa trên mẫu chuẩn sau:
- Văn bản mẫu cần đọc: "${targetText}"
${pinyinHint ? `- Pinyin chuẩn: "${pinyinHint}"` : ''}
${meaningHint ? `- Nghĩa tiếng Việt: "${meaningHint}"` : ''}

Yêu cầu đánh giá công tâm, chính xác thanh điệu thực tế bạn nghe được trong audio (nếu học viên đọc im lặng, nhiễu hoặc sai hoàn toàn từ, hãy chấm điểm thấp tương ứng và nói rõ).
Chỉ trả về đúng 1 JSON object theo cấu trúc sau:
{
  "score": 85,
  "summary": "Nhận xét tổng quan ngắn gọn 1-2 câu bằng tiếng Việt về độ rõ, thanh điệu và độ tự nhiên",
  "heard": "Pinyin có dấu thanh hoặc mô tả ngắn điều bạn nghe được từ giọng đọc của học viên",
  "errors": [
    {
      "word": "Chữ Hán hoặc từ bị đọc sai (VD: 准备 hoặc 准)",
      "pinyin": "Pinyin chuẩn có dấu thanh của từ đó (VD: zhǔn)",
      "errorType": "Thanh điệu | Thanh mẫu | Vận mẫu | Thanh điệu & Thanh mẫu",
      "issue": "Chỉ rõ lỗi cụ thể (VD: Đọc thanh 3 bị thành thanh 2; hoặc đọc âm uốn lưỡi zh thành z)",
      "fix": "Hướng dẫn cụ thể cách đặt lưỡi, khẩu hình miệng hoặc lấy hơi để sửa lại"
    }
  ],
  "tip": "1 lời khuyên ngắn gọn để đọc tự nhiên hơn (có thể để chuỗi rỗng nếu đã rất tốt)"
}
(Nếu học viên đọc chuẩn và không có lỗi đáng kể, để mảng "errors": []).`;

      const payload = {
        systemInstruction: {
          parts: [{ text: systemInstruction }]
        },
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType: cleanMime,
                  data: base64Audio
                }
              },
              { text: prompt }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 900,
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: 'minimal' }
        }
      };

      const emptyMsg = `Gemini (${model}): API không trả về kết quả chấm phát âm.`;
      if (useBackend) {
        try {
          const data = await callBackendGemini(model, payload, timeoutMs);
          return extractJSONFromText(extractGeminiResponseText(data, model, emptyMsg));
        } catch (backendErr) {
          if (geminiKey) {
            console.warn('Backend proxy Gemini (phát âm) lỗi — tự động fallback về Gemini API Key trực tiếp:', backendErr?.message || backendErr);
            if (backendErr?.isPinError && typeof showToast === 'function') {
              showToast('Backend báo sai mã PIN — đang tự động dùng Gemini Key dự phòng.', 'info');
            }
          } else {
            throw backendErr;
          }
        }
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`;
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          const errMsg = errData?.error?.message || `HTTP ${res.status} ${res.statusText || ''}`.trim();
          const err = new Error(`Gemini (${model}): ${errMsg}`);
          err.status = res.status;
          throw err;
        }

        const data = await res.json();
        return extractJSONFromText(extractGeminiResponseText(data, model, emptyMsg));
      } catch (err) {
        if (err && err.name === 'AbortError') {
          const tErr = new Error(`Gemini (${model}): Quá thời gian chờ (${Math.round(timeoutMs / 1000)}s).`);
          tErr.isTimeout = true;
          throw tErr;
        }
        throw err;
      } finally {
        clearTimeout(timeoutId);
      }
    }

    function renderPronunciationErrorHtml(message, showKeyAction = false) {
      return `
        <div class="rounded-xl p-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs space-y-2 text-left animate-fade-in">
          <div class="flex items-start gap-2">
            <i data-lucide="alert-circle" class="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400"></i>
            <div class="flex-1 min-w-0 leading-relaxed">${escapeHtml(message)}</div>
          </div>
          ${showKeyAction ? `
            <div class="pl-6">
              <button type="button" onclick="openApiKeyModal()" class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold transition inline-flex items-center gap-1">
                <i data-lucide="key" class="w-3 h-3"></i>
                <span>Mở Cài đặt API Key</span>
              </button>
            </div>
          ` : ''}
        </div>
      `;
    }

    function renderPronunciationResultHtml(result, targetText) {
      const rawScore = Number(result?.score);
      const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : 0;
      const summary = String(result?.summary || '').trim();
      const heard = String(result?.heard || '').trim();
      const tip = String(result?.tip || '').trim();
      const errors = Array.isArray(result?.errors)
        ? result.errors.filter(e => e && (e.word || e.issue || e.fix))
        : [];

      const isGood = score >= 85;
      const isMid = score >= 65 && score < 85;
      const boxCls = isGood
        ? 'bg-emerald-50/90 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/80 text-emerald-950 dark:text-emerald-100'
        : isMid
          ? 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/80 text-amber-950 dark:text-amber-100'
          : 'bg-rose-50/90 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/80 text-rose-950 dark:text-rose-100';
      const badgeCls = isGood
        ? 'bg-emerald-600 text-white'
        : isMid
          ? 'bg-amber-500 text-white'
          : 'bg-rose-600 text-white';
      const barCls = isGood
        ? 'bg-emerald-500'
        : isMid
          ? 'bg-amber-500'
          : 'bg-rose-500';
      const gradeLabel = isGood ? 'Phát âm rất tốt' : isMid ? 'Khá — cần chỉnh nhẹ' : 'Cần luyện thêm';

      return `
        <div class="rounded-xl p-3.5 border ${boxCls} text-xs sm:text-sm space-y-2.5 text-left animate-fade-in">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${badgeCls}">${score}/100</span>
              <span class="font-semibold text-xs sm:text-sm">${gradeLabel}</span>
            </div>
            ${targetText ? `
              <button type="button" data-speak-text="${escapeHtml(targetText)}" title="Nghe lại mẫu chuẩn" class="px-2 py-1 rounded-lg bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-800 border border-black/10 dark:border-white/10 text-[11px] font-medium text-blue-600 dark:text-blue-400 inline-flex items-center gap-1 transition">
                <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
                <span>Nghe mẫu</span>
              </button>
            ` : ''}
          </div>
          <div class="w-full h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
            <div class="h-full ${barCls} rounded-full transition-all duration-300" style="width:${score}%"></div>
          </div>
          ${summary ? `<p class="text-xs sm:text-sm leading-relaxed">${escapeHtml(summary)}</p>` : ''}
          ${heard ? `
            <div class="text-[11px] sm:text-xs opacity-85">
              <span class="font-semibold">AI nghe được:</span>
              <span class="font-medium">${escapeHtml(heard)}</span>
            </div>
          ` : ''}
          ${errors.length > 0 ? `
            <div class="space-y-2 pt-1.5 border-t border-black/10 dark:border-white/10">
              <div class="text-[11px] font-bold uppercase tracking-wider opacity-80">Lỗi cần sửa (${errors.length}):</div>
              <div class="space-y-1.5">
                ${errors.map(err => {
                  const word = String(err.word || '').trim();
                  const py = String(err.pinyin || '').trim();
                  const errType = String(err.errorType || 'Phát âm').trim();
                  const issue = String(err.issue || '').trim();
                  const fix = String(err.fix || '').trim();
                  return `
                    <div class="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-black/5 dark:border-white/10 space-y-1 text-xs">
                      <div class="flex flex-wrap items-center gap-1.5">
                        ${word ? `<span class="font-hanzi text-base font-bold text-slate-900 dark:text-white">${escapeHtml(word)}</span>` : ''}
                        ${py ? `<span class="font-semibold">${typeof renderColoredPinyin === 'function' ? renderColoredPinyin(py) : escapeHtml(py)}</span>` : ''}
                        <span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300">${escapeHtml(errType)}</span>
                      </div>
                      ${issue ? `<div class="text-slate-700 dark:text-slate-200"><strong class="text-rose-600 dark:text-rose-400">Lỗi:</strong> ${escapeHtml(issue)}</div>` : ''}
                      ${fix ? `<div class="text-slate-700 dark:text-slate-200"><strong class="text-emerald-700 dark:text-emerald-400">Cách sửa:</strong> ${escapeHtml(fix)}</div>` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : (isGood ? `
            <div class="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 pt-1">
              <i data-lucide="check-circle-2" class="w-4 h-4 shrink-0"></i>
              <span>Không phát hiện lỗi thanh điệu hay thanh mẫu/vận mẫu đáng kể!</span>
            </div>
          ` : '')}
          ${tip ? `
            <div class="text-[11px] sm:text-xs p-2 rounded-lg bg-white/60 dark:bg-slate-900/50 border border-black/5 dark:border-white/10">
              <strong>Mẹo luyện thêm:</strong> ${escapeHtml(tip)}
            </div>
          ` : ''}
        </div>
      `;
    }

    function restorePronounceButton(session) {
      if (!session || !session.buttonEl) return;
      const btn = session.buttonEl;
      btn.classList.remove('pronounce-recording');
      btn.disabled = false;
      if (session.origHtml !== undefined) {
        btn.innerHTML = session.origHtml;
      }
      if (session.origTitle !== undefined) {
        btn.title = session.origTitle;
      }
      window.lucide?.createIcons({ root: btn });
    }

    function stopActivePronunciationRecording(cancel = false) {
      const session = activePronounceSession;
      if (!session) return;
      session.cancelled = Boolean(cancel);
      if (session.timerInterval) {
        clearInterval(session.timerInterval);
        session.timerInterval = null;
      }
      if (session.maxTimeout) {
        clearTimeout(session.maxTimeout);
        session.maxTimeout = null;
      }
      if (cancel) {
        activePronounceSession = null;
        restorePronounceButton(session);
      }
      try {
        if (session.recorder && session.recorder.state !== 'inactive') {
          session.recorder.stop();
        }
      } catch (_) {}
      if (cancel && session.stream) {
        session.stream.getTracks().forEach(t => {
          try { t.stop(); } catch (_) {}
        });
      }
    }

    async function toggleAIPronunciationPractice({ targetText, pinyin = '', meaning = '', buttonEl, resultEl, compact = false }) {
      const cleanTarget = String(targetText || '').trim();
      if (!cleanTarget) {
        showToast('Không có văn bản tiếng Trung mẫu để chấm phát âm.', 'info');
        return;
      }

      // Nếu đang ghi âm chính nút này -> dừng để gửi AI chấm
      if (activePronounceSession && activePronounceSession.buttonEl === buttonEl) {
        stopActivePronunciationRecording(false);
        return;
      }

      // Nếu đang ghi âm ở nút khác -> hủy phiên cũ
      if (activePronounceSession) {
        stopActivePronunciationRecording(true);
      }

      // Kiểm tra Backend Cloud Run hoặc Gemini API Key trước khi thu âm
      const useBackend = typeof hasBackendConfig === 'function' && hasBackendConfig();
      const geminiKey = typeof getGeminiApiKey === 'function' ? getGeminiApiKey() : '';
      if (!useBackend && !geminiKey) {
        const msg = 'Tính năng AI chấm phát âm cần Backend (Cloud Run) hoặc Google AI Studio (Gemini) API Key. Vui lòng thiết lập trong "Cài đặt API Key".';
        if (resultEl) {
          resultEl.classList.remove('hidden');
          resultEl.innerHTML = renderPronunciationErrorHtml(msg, true);
          window.lucide?.createIcons({ root: resultEl });
        }
        showToast('Chưa cấu hình Backend hoặc Gemini API Key!', 'error');
        return;
      }

      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
        const msg = 'Trình duyệt của bạn không hỗ trợ thu âm trực tiếp (getUserMedia / MediaRecorder). Hãy dùng Chrome, Edge hoặc Safari bản mới nhất.';
        if (resultEl) {
          resultEl.classList.remove('hidden');
          resultEl.innerHTML = renderPronunciationErrorHtml(msg, false);
          window.lucide?.createIcons({ root: resultEl });
        } else {
          showToast(msg, 'error');
        }
        return;
      }

      const origHtml = buttonEl ? buttonEl.innerHTML : '';
      const origTitle = buttonEl ? buttonEl.title : '';

      let stream = null;
      try {
        if (buttonEl) {
          buttonEl.disabled = true;
        }
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        if (buttonEl) buttonEl.disabled = false;
        const name = err?.name || '';
        const msg = (name === 'NotAllowedError' || name === 'PermissionDeniedError')
          ? 'Bạn chưa cấp quyền Micro cho trình duyệt. Hãy cho phép truy cập Micro trên thanh địa chỉ rồi thử lại.'
          : (name === 'NotFoundError' || name === 'DevicesNotFoundError')
            ? 'Không tìm thấy thiết bị Micro trên máy của bạn.'
            : `Không thể truy cập Micro: ${err?.message || name || 'Lỗi không xác định'}.`;
        if (resultEl) {
          resultEl.classList.remove('hidden');
          resultEl.innerHTML = renderPronunciationErrorHtml(msg, false);
          window.lucide?.createIcons({ root: resultEl });
        } else {
          showToast(msg, 'error');
        }
        return;
      }

      const preferredMime = pickSupportedAudioMimeType();
      let recorder = null;
      try {
        recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);
      } catch (_) {
        recorder = new MediaRecorder(stream);
      }

      const chunks = [];
      const startedAt = Date.now();
      const session = {
        recorder,
        stream,
        buttonEl,
        resultEl,
        origHtml,
        origTitle,
        compact,
        cancelled: false,
        timerInterval: null,
        maxTimeout: null
      };
      activePronounceSession = session;

      const updateRecordingButtonUI = () => {
        if (!buttonEl || activePronounceSession !== session) return;
        const secs = Math.floor((Date.now() - startedAt) / 1000);
        const mm = Math.floor(secs / 60);
        const ss = String(secs % 60).padStart(2, '0');
        const waveHtml = `<span class="soundwave-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></span>`;
        buttonEl.innerHTML = compact
          ? `${waveHtml}`
          : `${waveHtml}<span>Dừng &amp; chấm (${mm}:${ss})</span>`;
      };

      if (buttonEl) {
        buttonEl.disabled = false;
        buttonEl.classList.add('pronounce-recording');
        buttonEl.title = 'Bấm lần nữa để dừng và gửi AI chấm phát âm';
        updateRecordingButtonUI();
      }
      if (resultEl) {
        resultEl.classList.remove('hidden');
        resultEl.innerHTML = `
          <div class="rounded-xl p-3 bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2 text-left animate-fade-in">
            <span class="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping shrink-0"></span>
            <span>Đang ghi âm... Hãy đọc rõ ràng câu/từ mẫu rồi bấm lại nút micro để AI chấm thanh điệu.</span>
          </div>
        `;
      }

      session.timerInterval = setInterval(updateRecordingButtonUI, 500);
      session.maxTimeout = setTimeout(() => {
        if (activePronounceSession === session) {
          stopActivePronunciationRecording(false);
        }
      }, 20000);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onerror = () => {
        if (activePronounceSession === session) activePronounceSession = null;
        if (session.timerInterval) clearInterval(session.timerInterval);
        if (session.maxTimeout) clearTimeout(session.maxTimeout);
        stream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
        restorePronounceButton(session);
        if (resultEl) {
          resultEl.classList.remove('hidden');
          resultEl.innerHTML = renderPronunciationErrorHtml('Đã xảy ra lỗi khi ghi âm. Vui lòng thử lại.', false);
          window.lucide?.createIcons({ root: resultEl });
        }
      };

      recorder.onstop = async () => {
        if (session.timerInterval) clearInterval(session.timerInterval);
        if (session.maxTimeout) clearTimeout(session.maxTimeout);
        stream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
        if (activePronounceSession === session) activePronounceSession = null;

        if (session.cancelled) {
          return;
        }

        const durationMs = Date.now() - startedAt;
        const mimeType = recorder.mimeType || preferredMime || 'audio/webm';
        const audioBlob = new Blob(chunks, { type: mimeType });

        if (durationMs < 350 || audioBlob.size < 200) {
          restorePronounceButton(session);
          if (resultEl) {
            resultEl.classList.remove('hidden');
            resultEl.innerHTML = renderPronunciationErrorHtml('Đoạn ghi âm quá ngắn. Hãy giữ nói rõ ràng ít nhất 1 giây rồi bấm dừng nhé!', false);
            window.lucide?.createIcons({ root: resultEl });
          }
          return;
        }

        // Loading state while Gemini grades audio
        if (buttonEl) {
          buttonEl.classList.remove('pronounce-recording');
          buttonEl.disabled = true;
          buttonEl.innerHTML = compact
            ? `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i>`
            : `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>AI đang chấm...</span>`;
          window.lucide?.createIcons({ root: buttonEl });
        }
        if (resultEl) {
          resultEl.classList.remove('hidden');
          resultEl.innerHTML = `
            <div class="rounded-xl p-3 bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs flex items-center gap-2 text-left animate-fade-in">
              <i data-lucide="loader-2" class="w-4 h-4 animate-spin shrink-0"></i>
              <span>Đang gửi âm thanh tới Gemini AI để phân tích thanh điệu &amp; phát âm...</span>
            </div>
          `;
          window.lucide?.createIcons({ root: resultEl });
        }

        try {
          const result = await gradePronunciationWithGemini(audioBlob, cleanTarget, {
            mimeType,
            pinyin,
            meaning
          });
          if (resultEl) {
            resultEl.classList.remove('hidden');
            resultEl.innerHTML = renderPronunciationResultHtml(result, cleanTarget);
            window.lucide?.createIcons({ root: resultEl });
          }
        } catch (err) {
          const isPinIssue = Boolean(err?.isPinError);
          const isKeyIssue = err?.code === 'NO_GEMINI_KEY' || err?.status === 400 || err?.status === 401 || err?.status === 403;
          const errMsg = isPinIssue
            ? `${err.message}. Vui lòng kiểm tra lại Mã PIN cá nhân trong "Cài đặt API Key" hoặc "Đồng bộ".`
            : isKeyIssue
              ? `${err.message} Vui lòng kiểm tra lại cài đặt Backend / Gemini API Key trong "Cài đặt API Key".`
              : `Không thể chấm phát âm (${err?.message || 'Lỗi kết nối'}). Vui lòng kiểm tra cài đặt AI hoặc thử lại.`;
          if (resultEl) {
            resultEl.classList.remove('hidden');
            resultEl.innerHTML = renderPronunciationErrorHtml(errMsg, true);
            window.lucide?.createIcons({ root: resultEl });
          }
          showToast(
            isPinIssue ? 'Sai mã PIN cá nhân! Vui lòng kiểm tra lại trong Cài đặt.' : 'Lỗi chấm phát âm AI — hãy kiểm tra cài đặt Backend / Gemini Key.',
            'error'
          );
        } finally {
          restorePronounceButton(session);
        }
      };

      recorder.start();
    }


