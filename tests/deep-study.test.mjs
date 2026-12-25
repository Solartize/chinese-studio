import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(import.meta.dirname, '..');

function createMockElement(id = '') {
  const classes = new Set();
  return {
    id,
    value: '',
    textContent: '',
    innerHTML: '',
    placeholder: '',
    disabled: false,
    checked: false,
    style: {},
    dataset: {},
    options: [],
    className: '',
    scrollTop: 0,
    scrollHeight: 0,
    classList: {
      add: (...c) => c.forEach(x => classes.add(x)),
      remove: (...c) => c.forEach(x => classes.delete(x)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (classes.has(c)) { classes.delete(c); return false; }
          classes.add(c); return true;
        }
        if (force) classes.add(c); else classes.delete(c);
        return Boolean(force);
      },
      contains: (c) => classes.has(c)
    },
    focus() {},
    select() {},
    closest() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    setAttribute() {},
    getAttribute() { return ''; },
    scrollIntoView() {},
    appendChild() {},
    remove() {}
  };
}

function createSandbox(files = ['js/storage.js', 'js/ai.js'], overrides = {}) {
  const store = new Map();
  const elements = new Map();
  const getEl = (id) => {
    if (!elements.has(id)) elements.set(id, createMockElement(id));
    return elements.get(id);
  };

  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Set,
    Map,
    RegExp,
    Error,
    URL,
    Promise,
    parseInt,
    parseFloat,
    isNaN,
    Blob,
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    encodeURIComponent,
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
      clear: () => store.clear()
    },
    document: {
      getElementById: getEl,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => createMockElement(),
      addEventListener: () => {},
      documentElement: createMockElement('html'),
      body: createMockElement('body')
    },
    window: {},
    navigator: {},
    fetch: async () => ({ ok: true, status: 200, json: async () => ({}) }),
    AbortController,
    FileReader: class {
      readAsDataURL() {
        this.result = 'data:audio/webm;base64,UklGRg==';
        if (typeof this.onloadend === 'function') this.onloadend();
      }
      readAsText(file) {
        this.result = file._content;
        if (typeof this.onload === 'function') this.onload();
      }
    },
    ...overrides
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  for (const rel of files) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  vm.runInContext('if (typeof state !== "undefined") this.state = state; if (typeof deepState !== "undefined") this.deepState = deepState;', ctx);
  return { ctx, store, elements, getEl };
}

// ==================== TASK 1: AI ROLEPLAY HELPERS ====================
test('Task 1.1: startDeepRoleplayWithAI rejects with NO_BACKEND_CONFIG when unconfigured', async () => {
  const { ctx } = createSandbox(['js/storage.js', 'js/ai.js']);
  await assert.rejects(
    () => ctx.startDeepRoleplayWithAI([{ hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị' }]),
    (err) => err && err.code === 'NO_BACKEND_CONFIG'
  );
});

test('Task 1.2: startDeepRoleplayWithAI calls gemini-3.5-flash-lite with maxOutputTokens >= 2048 and parses openingLine', async () => {
  const calls = [];
  const { ctx, store } = createSandbox(['js/storage.js', 'js/ai.js'], {
    fetch: async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body) });
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [{
            content: {
              parts: [{
                text: JSON.stringify({
                  scenarioTitle: 'Chuẩn bị chuyến đi',
                  aiRole: 'Bạn thân',
                  userRole: 'Người lên kế hoạch',
                  openingLine: { zh: '你准备好去旅游了吗？', pinyin: 'Nǐ zhǔnbèi hǎo qù lǚyóu le ma?', vi: 'Bạn chuẩn bị đi du lịch xong chưa?' }
                })
              }]
            }
          }]
        })
      };
    }
  });
  store.set('hanzi_studio_backend_url_v1', 'https://example.run.app');
  store.set('hanzi_studio_backend_pin_v1', '1234');

  const res = await ctx.startDeepRoleplayWithAI(
    [{ hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị' }],
    { name: 'Tuy... nhưng...', formula: '虽然...但是...' },
    'Đi du lịch cuối tuần'
  );

  assert.equal(calls.length, 1);
  assert.equal(calls[0].body.model, 'gemini-3.5-flash-lite');
  assert.ok(calls[0].body.generationConfig.maxOutputTokens >= 2048);
  assert.equal(res.scenarioTitle, 'Chuẩn bị chuyến đi');
  assert.equal(res.openingLine.zh, '你准备好去旅游了吗？');
});

test('Task 1.3: sendDeepRoleplayTurnWithAI sends multimodal inlineData for audioBlob and parses transcript + reply', async () => {
  const calls = [];
  const { ctx, store } = createSandbox(['js/storage.js', 'js/ai.js'], {
    fetch: async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body) });
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [{
            content: {
              parts: [{
                text: JSON.stringify({
                  userTranscript: '我已经准备好了。',
                  pronunciationNote: 'Thanh 3 của 准 hơi ngắn.',
                  inlineCorrection: '',
                  usedTargetWords: ['准备'],
                  usedGrammar: false,
                  aiReply: { zh: '太好了，我们几点出发？', pinyin: 'Tài hǎo le, wǒmen jǐ diǎn chūfā?', vi: 'Tuyệt quá, mấy giờ chúng ta xuất phát?' },
                  shouldSuggestFinish: false
                })
              }]
            }
          }]
        })
      };
    }
  });
  store.set('hanzi_studio_backend_url_v1', 'https://example.run.app');
  store.set('hanzi_studio_backend_pin_v1', '1234');

  const fakeBlob = { type: 'audio/webm;codecs=opus', size: 1200 };
  const res = await ctx.sendDeepRoleplayTurnWithAI({
    words: [{ hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị' }],
    scenario: 'Chuẩn bị chuyến đi',
    history: [{ role: 'ai', zh: '你准备好了吗？' }],
    audioBlob: fakeBlob,
    mimeType: 'audio/webm;codecs=opus'
  });

  assert.equal(calls.length, 1);
  const parts = calls[0].body.contents[0].parts;
  assert.equal(parts[0].inlineData.mimeType, 'audio/webm');
  assert.equal(parts[0].inlineData.data, 'UklGRg==');
  assert.equal(res.userTranscript, '我已经准备好了。');
  assert.deepEqual(res.usedTargetWords, ['准备']);
  assert.equal(res.aiReply.zh, '太好了，我们几点出发？');
});

test('Task 1.4: finishDeepRoleplayWithAI uses gemini-3.8-flash with maxOutputTokens 4096', async () => {
  const calls = [];
  const { ctx, store } = createSandbox(['js/storage.js', 'js/ai.js'], {
    fetch: async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body) });
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [{
            content: {
              parts: [{
                text: JSON.stringify({
                  score: 88,
                  summary: 'Vận dụng từ vựng tự nhiên.',
                  wordByWordNotes: ['Tránh nói 很喜欢去玩'],
                  naturalSuggestions: [
                    { zh: '我已经准备好了。', pinyin: 'Wǒ yǐjīng zhǔnbèi hǎo le.', vi: 'Tôi đã chuẩn bị xong rồi.' }
                  ]
                })
              }]
            }
          }]
        })
      };
    }
  });
  store.set('hanzi_studio_backend_url_v1', 'https://example.run.app');
  store.set('hanzi_studio_backend_pin_v1', '1234');

  const res = await ctx.finishDeepRoleplayWithAI({
    words: [{ hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị' }],
    scenario: 'Chuẩn bị chuyến đi',
    history: [
      { role: 'ai', zh: '你准备好了吗？' },
      { role: 'user', zh: '我已经准备好了。' }
    ],
    usedWords: ['准备']
  });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].body.model, 'gemini-3.8-flash');
  assert.equal(calls[0].body.generationConfig.maxOutputTokens, 4096);
  assert.equal(res.score, 88);
  assert.equal(res.naturalSuggestions.length, 1);
});

// ==================== TASK 2: DEEP MASTERY CORE & STAGES 1-2 ====================
function createDeepSandbox(overrides = {}) {
  return createSandbox(['js/storage.js', 'js/ai.js', 'js/vocab.js', 'js/quiz.js', 'js/deep-study.js'], overrides);
}

test('Task 2.1: pickDeepStudyBatch prioritizes wrongCount and due SRS and caps at 5', () => {
  const { ctx } = createDeepSandbox();
  const now = Date.now();
  const list = [
    { id: 'v1', hanzi: '一', meaning: '1', wrongCount: 0, learned: true, nextReview: now + 999999 },
    { id: 'v2', hanzi: '二', meaning: '2', wrongCount: 4, learned: false, nextReview: now - 1000 },
    { id: 'v3', hanzi: '三', meaning: '3', wrongCount: 2, learned: false, nextReview: now + 50000 },
    { id: 'v4', hanzi: '四', meaning: '4', wrongCount: 0, learned: true, nextReview: now - 5000 },
    { id: 'v5', hanzi: '五', meaning: '5', wrongCount: 1, learned: false, nextReview: now - 2000 },
    { id: 'v6', hanzi: '六', meaning: '6', wrongCount: 0, learned: false, nextReview: 0 },
    { id: 'v7', hanzi: '七', meaning: '7', wrongCount: 0, learned: true, nextReview: now + 888888 }
  ];
  const picked = ctx.pickDeepStudyBatch(list, 5);
  assert.equal(picked.length, 5);
  assert.equal(picked[0].id, 'v2');
  assert.equal(picked[1].id, 'v3');
  assert.equal(picked[2].id, 'v5');
  assert.equal(picked[3].id, 'v4');
});

test('Task 2.2: startDeepStudyMode with < 2 words stays inactive and does not enable Focus Mode', () => {
  const { ctx, getEl } = createDeepSandbox();
  ctx.state.vocab = [{ id: 'v1', hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị' }];
  ctx.startDeepStudyMode(ctx.state.vocab, 'quick10');
  assert.equal(ctx.deepState.active, false);
  assert.equal(getEl('quiz-setup-card').classList.contains('hidden'), false);
});

test('Task 2.3: buildDeepStage1Item uses cloze when examples exist and falls back to audio choice when empty', () => {
  const { ctx } = createDeepSandbox();
  const pool = [
    { id: 'v1', hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị', examples: [{ zh: '我已经准备好了。', pinyin: 'Wǒ yǐjīng zhǔnbèi hǎo le.', vi: 'Tôi đã chuẩn bị xong.' }] },
    { id: 'v2', hanzi: '决定', pinyin: 'juédìng', meaning: 'quyết định', examples: [] },
    { id: 'v3', hanzi: '影响', pinyin: 'yǐngxiǎng', meaning: 'ảnh hưởng', examples: [] },
    { id: 'v4', hanzi: '习惯', pinyin: 'xíguàn', meaning: 'thói quen', examples: [] }
  ];
  const itemCloze = ctx.buildDeepStage1Item(pool[0], pool);
  assert.equal(itemCloze.kind, 'cloze');
  assert.equal(itemCloze.cloze.hasSentence, true);
  assert.equal(itemCloze.options.length, 4);

  const itemAudio = ctx.buildDeepStage1Item(pool[1], pool);
  assert.equal(itemAudio.kind, 'audio');
  assert.equal(itemAudio.options.length, 4);
});

test('Task 2.4: Stage 1 wrong answer re-queues word once and increments stage1Wrong', () => {
  const { ctx } = createDeepSandbox();
  ctx.state.vocab = [
    { id: 'v1', hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị', examples: [] },
    { id: 'v2', hanzi: '决定', pinyin: 'juédìng', meaning: 'quyết định', examples: [] },
    { id: 'v3', hanzi: '影响', pinyin: 'yǐngxiǎng', meaning: 'ảnh hưởng', examples: [] },
    { id: 'v4', hanzi: '习惯', pinyin: 'xíguàn', meaning: 'thói quen', examples: [] }
  ];
  ctx.startDeepStudyMode(ctx.state.vocab.slice(0, 2), 'quick10');
  const firstId = ctx.deepState.stage1Queue[0].id;
  const wrongId = ctx.state.vocab.find(v => v.id !== firstId).id;
  const initialLen = ctx.deepState.stage1Queue.length;

  ctx.submitDeepStage1Answer(wrongId);
  assert.equal(ctx.deepState.statsById[firstId].stage1Wrong, 1);
  assert.equal(ctx.deepState.stage1Queue.length, initialLen + 1);
  assert.equal(ctx.deepState.stage1Queue[ctx.deepState.stage1Queue.length - 1].id, firstId);
});

test('Task 2.5: Stage 2 HanziWriter falls back to typing when HanziWriter is undefined or word > 4 chars', () => {
  const { ctx, getEl } = createDeepSandbox();
  ctx.state.vocab = [
    { id: 'v1', hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị', examples: [] },
    { id: 'v2', hanzi: '一二三四五', pinyin: 'yī èr sān sì wǔ', meaning: 'năm chữ', examples: [] }
  ];
  ctx.startDeepStudyMode(ctx.state.vocab, 'quick10');
  ctx.goToDeepStage(2);
  ctx.setDeepStage2SubMode('hanzi');
  assert.equal(getEl('deep-s2-typing-box').classList.contains('hidden'), false);
  assert.equal(getEl('deep-s2-hanzi-box').classList.contains('hidden'), true);
});

test('Task 2.6: computeDeepStudySrsRating maps performance + roleplay usage to good/hard/again', () => {
  const { ctx } = createDeepSandbox();
  assert.equal(ctx.computeDeepStudySrsRating({ stage1Wrong: 0, stage2Wrong: 0 }, true), 'good');
  assert.equal(ctx.computeDeepStudySrsRating({ stage1Wrong: 0, stage2Wrong: 0 }, false), 'hard');
  assert.equal(ctx.computeDeepStudySrsRating({ stage1Wrong: 1, stage2Wrong: 0 }, true), 'hard');
  assert.equal(ctx.computeDeepStudySrsRating({ stage1Wrong: 1, stage2Wrong: 1 }, false), 'again');
});

// ==================== TASK 3: STAGE 3 AI ROLEPLAY, MIC & SUMMARY ====================
test('Task 3.1: detectUsedTargetWords matches direct Hanzi substrings and AI-reported words without duplicates', () => {
  const { ctx } = createDeepSandbox();
  const batch = [
    { id: 'v1', hanzi: '准备', meaning: 'chuẩn bị' },
    { id: 'v2', hanzi: '决定', meaning: 'quyết định' },
    { id: 'v3', hanzi: '影响', meaning: 'ảnh hưởng' }
  ];
  const matched = ctx.detectUsedTargetWords('我已经准备好了', batch, ['准备', '决定', 'không tồn tại']);
  assert.deepEqual(matched.sort(), ['准备', '决定'].sort());
});

test('Task 3.2: initDeepStage3Roleplay without backend config keeps Stage 1-2 stats and renders Cloud Sync prompt', async () => {
  const { ctx, getEl } = createDeepSandbox();
  ctx.state.vocab = [
    { id: 'v1', hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị', examples: [] },
    { id: 'v2', hanzi: '决定', pinyin: 'juédìng', meaning: 'quyết định', examples: [] }
  ];
  ctx.startDeepStudyMode(ctx.state.vocab, 'quick10');
  ctx.deepState.statsById['v1'].stage1Wrong = 1;

  await ctx.initDeepStage3Roleplay('');
  assert.equal(ctx.deepState.roleplay.configMissing, true);
  assert.equal(ctx.deepState.statsById['v1'].stage1Wrong, 1);
  assert.ok(getEl('deep-chat-log').innerHTML.includes('data-open-cloud-sync="1"'));
});

test('Task 3.3: stopDeepRoleplayRecording(true) stops active MediaRecorder and tracks without calling Gemini', async () => {
  let trackStopped = false;
  let recorderStopped = false;
  let fetchCalled = false;

  class FakeMediaRecorder {
    constructor(stream) {
      this.stream = stream;
      this.state = 'inactive';
      this.mimeType = 'audio/webm';
    }
    start() { this.state = 'recording'; }
    stop() {
      this.state = 'inactive';
      recorderStopped = true;
      if (typeof this.onstop === 'function') this.onstop();
    }
  }
  FakeMediaRecorder.isTypeSupported = () => true;

  const { ctx, store } = createDeepSandbox({
    MediaRecorder: FakeMediaRecorder,
    navigator: {
      mediaDevices: {
        getUserMedia: async () => ({
          getTracks: () => [{ stop: () => { trackStopped = true; } }]
        })
      }
    },
    fetch: async () => {
      fetchCalled = true;
      return { ok: true, status: 200, json: async () => ({}) };
    }
  });
  store.set('hanzi_studio_backend_url_v1', 'https://example.run.app');
  store.set('hanzi_studio_backend_pin_v1', '1234');
  ctx.state.vocab = [
    { id: 'v1', hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị', examples: [] },
    { id: 'v2', hanzi: '决定', pinyin: 'juédìng', meaning: 'quyết định', examples: [] }
  ];
  ctx.startDeepStudyMode(ctx.state.vocab, 'quick10');

  await ctx.toggleDeepRoleplayMic();
  ctx.stopDeepRoleplayRecording(true);
  assert.equal(recorderStopped, true);
  assert.equal(trackStopped, true);
  assert.equal(fetchCalled, false);
});

test('Task 3.4: finishDeepStudySession applies SRS once per word and updates grammar SRS when used', async () => {
  const { ctx } = createDeepSandbox();
  ctx.state.vocab = [
    { id: 'v1', hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị', repetitions: 0, interval: 0, wrongCount: 0, examples: [] },
    { id: 'v2', hanzi: '决定', pinyin: 'juédìng', meaning: 'quyết định', repetitions: 0, interval: 0, wrongCount: 0, examples: [] }
  ];
  ctx.state.grammar = [
    { id: 'g1', name: 'Tuy... nhưng...', formula: '虽然...但是...', learned: false, srsLevel: 0, intervalDays: 0, nextReviewAt: 0 }
  ];
  ctx.startDeepStudyMode(ctx.state.vocab, 'quick10');
  ctx.deepState.grammarId = 'g1';
  ctx.deepState.roleplay.usedWords.add('准备');
  ctx.deepState.roleplay.usedGrammar = true;

  await ctx.finishDeepStudySession();
  assert.equal(ctx.deepState.srsApplied, true);
  assert.equal(ctx.deepState.appliedRatings['v1'], 'good');
  assert.equal(ctx.deepState.appliedRatings['v2'], 'hard');
  assert.equal(ctx.state.grammar[0].learned, true);
  assert.ok(ctx.state.grammar[0].srsLevel >= 1);
});

// ==================== TASK 4: HTML, TAB 2 INTEGRATION & SW CACHE ====================
test('Task 4.1: index.html includes deep format button, quiz-setup-card, deep-study-area and script tag', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('id="quiz-setup-card"'));
  assert.ok(html.includes('data-quiz-format="deep"'));
  assert.ok(html.includes('id="deep-study-area"'));
  assert.ok(html.includes('js/deep-study.js'));
});

test('Task 4.2: sw.js caches ./js/deep-study.js in CORE_ASSETS', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(sw.includes("'./js/deep-study.js'"));
});

test('Task 4.3: startQuiz dispatches to startDeepStudyMode when quizFormat is deep', () => {
  const { ctx, getEl } = createDeepSandbox();
  ctx.state.vocab = [
    { id: 'v1', hanzi: '准备', pinyin: 'zhǔnbèi', meaning: 'chuẩn bị', examples: [] },
    { id: 'v2', hanzi: '决定', pinyin: 'juédìng', meaning: 'quyết định', examples: [] }
  ];
  ctx.state.quizFormat = 'deep';
  ctx.startQuiz('quick10');
  assert.equal(ctx.deepState.active, true);
  assert.equal(ctx.state.quiz.active, false);
  assert.equal(getEl('deep-study-area').classList.contains('hidden'), false);
  assert.equal(getEl('quiz-setup-card').classList.contains('hidden'), true);
});



