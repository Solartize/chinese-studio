import {
  STORAGE_KEY_API_KEY,
  OPENROUTER_MODELS_CACHE_KEY
} from './storage.js';

export function getApiKey() {
  return (localStorage.getItem(STORAGE_KEY_API_KEY) || '').trim();
}

export function updateApiKeyStatusUI() {
  const key = getApiKey();
  const indicator = document.getElementById('api-key-indicator');
  const modalStatus = document.getElementById('api-key-modal-status');
  const deleteBtn = document.getElementById('btn-api-key-delete');

  if (indicator) {
    indicator.className = `w-2 h-2 rounded-full ${key ? 'bg-emerald-500' : 'bg-rose-500'}`;
  }
  if (modalStatus) {
    if (key) {
      const masked = key.length > 10 ? `${key.slice(0, 8)}...${key.slice(-4)}` : '••••••••';
      modalStatus.textContent = `Đã lưu OpenRouter API Key (${masked})`;
      modalStatus.className = 'px-3 py-2 rounded-xl text-xs font-medium bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800';
    } else {
      modalStatus.textContent = 'Chưa có OpenRouter API Key. Vui lòng dán Key để dùng AI (mô hình miễn phí).';
      modalStatus.className = 'px-3 py-2 rounded-xl text-xs font-medium bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800';
    }
  }
  if (deleteBtn) {
    deleteBtn.classList.toggle('hidden', !key);
  }
}

export function openApiKeyModal() {
  const modal = document.getElementById('api-key-modal');
  const input = document.getElementById('api-key-input');
  input.value = getApiKey();
  input.type = 'password';
  updateApiKeyStatusUI();
  modal.classList.remove('hidden');
  setTimeout(() => input.focus(), 50);
}

export function closeApiKeyModal() {
  document.getElementById('api-key-modal')?.classList.add('hidden');
}

export function extractJSONFromText(rawText) {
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

export async function fetchOpenRouterFreeModels() {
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
    const data = await res.json();
    const allModels = Array.isArray(data?.data) ? data.data : [];

    const freeModels = allModels.filter(m => {
      const id = String(m?.id || '').toLowerCase();
      if (!id.endsWith(':free')) return false;
      return !excludedKeywords.some(kw => id.includes(kw));
    });

    const getPriority = (id) => {
      const lower = id.toLowerCase();
      const idx = priorityOrder.findIndex(kw => lower.includes(kw));
      return idx === -1 ? priorityOrder.length : idx;
    };

    freeModels.sort((a, b) => getPriority(a.id) - getPriority(b.id));
    const modelIds = freeModels.map(m => m.id).filter(Boolean);
    if (!modelIds.includes('openrouter/free')) modelIds.push('openrouter/free');

    try {
      sessionStorage.setItem(OPENROUTER_MODELS_CACHE_KEY, JSON.stringify({ timestamp: Date.now(), models: modelIds }));
    } catch (_) {}

    return modelIds;
  } catch (_) {
    return [
      'qwen/qwen3-235b-a22b:free',
      'deepseek/deepseek-chat-v3-0324:free',
      'google/gemma-3-27b-it:free',
      'meta-llama/llama-3.3-70b-instruct:free',
      'openrouter/free'
    ];
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function callOpenRouterFreeJSON(systemPrompt, userPrompt, apiKey, timeoutMs = 15000) {
  const candidates = await fetchOpenRouterFreeModels();
  const modelsToTry = candidates.slice(0, 6);
  let lastError = null;

  for (const modelId of modelsToTry) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': window.location.href,
          'X-Title': 'Hanzi & Grammar Studio'
        },
        body: JSON.stringify({
          model: modelId,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.4
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const msg = errData?.error?.message || `HTTP ${res.status}`;
        if (res.status === 401 || res.status === 402 || res.status === 403) {
          throw new Error(msg);
        }
        lastError = new Error(`${modelId}: ${msg}`);
        continue;
      }

      const data = await res.json();
      const rawText = data?.choices?.[0]?.message?.content || '';
      if (!rawText) {
        lastError = new Error(`${modelId}: Phản hồi trống`);
        continue;
      }
      return extractJSONFromText(rawText);
    } catch (err) {
      if (err.name === 'AbortError') {
        lastError = new Error(`${modelId}: Quá thời gian chờ`);
      } else {
        lastError = err;
        if (String(err.message || '').includes('401') || String(err.message || '').includes('Invalid')) {
          throw err;
        }
      }
    } finally {
      clearTimeout(timeoutId);
    }
  }
  throw lastError || new Error('Tất cả các model miễn phí đều đang bận. Vui lòng thử lại sau.');
}

export async function generateSentencesWithOpenRouter(grammarItem, apiKey) {
  const systemPrompt = 'Bạn là giáo viên tiếng Trung giàu kinh nghiệm. Chỉ trả về đúng 1 JSON array hợp lệ, không giải thích thêm, không markdown.';
  const userPrompt = `Tạo 5 câu luyện dịch Việt -> Trung ngắn gọn, tự nhiên cho cấu trúc ngữ pháp: "${grammarItem.name}" (${grammarItem.formula}).
Ghi chú: ${grammarItem.note || 'Không có'}.
Trả về JSON array gồm đúng 5 phần tử, mỗi phần tử có dạng:
{ "vi": "câu tiếng Việt", "zh": "câu tiếng Trung tương ứng" }`;

  const parsed = await callOpenRouterFreeJSON(systemPrompt, userPrompt, apiKey, 15000);
  const valid = Array.isArray(parsed)
    ? parsed.filter(item => item && typeof item.vi === 'string' && typeof item.zh === 'string' && item.vi.trim() && item.zh.trim())
    : [];
  if (valid.length === 0) {
    throw new Error('AI không trả về danh sách câu hợp lệ.');
  }
  return valid.slice(0, 5).map(item => ({ vi: item.vi.trim(), zh: item.zh.trim() }));
}
