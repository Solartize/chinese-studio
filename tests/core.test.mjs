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
    closest() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    setAttribute() {},
    getAttribute() { return ''; },
    scrollIntoView() {}
  };
}

function createSandbox(files = ['js/storage.js', 'js/ai.js', 'js/vocab.js', 'js/quiz.js', 'js/grammar.js']) {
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
    setTimeout: (fn) => { return 1; },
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
      readAsText(file) {
        this.result = file._content;
        if (typeof this.onload === 'function') this.onload();
      }
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  for (const rel of files) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  vm.runInContext('if (typeof state !== "undefined") this.state = state;', ctx);
  return { ctx, store, elements, getEl };
}

test('Item 1: sw.js does not ignore query string when matching cached static JS/CSS', () => {
  const swCode = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  // In section 3 (static app files), cache.match(req) must NOT pass { ignoreSearch: true }
  const staticSection = swCode.slice(swCode.indexOf('// 3. Static app files'));
  const firstMatchCall = staticSection.match(/cache\.match\([^)]+\)/);
  assert.ok(firstMatchCall, 'Expected cache.match call in static section');
  assert.ok(
    !firstMatchCall[0].includes('ignoreSearch'),
    `Static cache.match must not use ignoreSearch: true (found: ${firstMatchCall[0]})`
  );
});

test('Item 3: AI multi-item functions use sufficient maxOutputTokens (>= 2048)', () => {
  const aiCode = fs.readFileSync(path.join(ROOT, 'js/ai.js'), 'utf8');

  const checkMinTokens = (fnName, minTokens) => {
    const start = aiCode.indexOf(`async function ${fnName}`);
    assert.ok(start !== -1, `Function ${fnName} not found`);
    const slice = aiCode.slice(start, start + 2500);
    const m = slice.match(/maxOutputTokens:\s*(\d+)/);
    assert.ok(m, `maxOutputTokens not found in ${fnName}`);
    const val = Number(m[1]);
    assert.ok(val >= minTokens, `${fnName} maxOutputTokens=${val} is below ${minTokens}`);
  };

  checkMinTokens('handleGrammarAIFill', 2048);
  checkMinTokens('runAIExtractVocab', 3072);
  checkMinTokens('generateBatchExamplesWithAI', 2048);
});

test('Item 4: deleteTopic and handleSavePracticeAISentences update updatedAt', () => {
  const { ctx } = createSandbox(['js/storage.js', 'js/ai.js', 'js/vocab.js', 'js/grammar.js']);
  ctx.openConfirm = (_t, _m, cb) => cb();
  ctx.renderTopicSelects = () => {};
  ctx.renderTopicModalList = () => {};
  ctx.renderVocabList = () => {};
  ctx.renderGrammarList = () => {};
  ctx.updatePracticeSaveAIButton = () => {};
  ctx.showToast = () => {};

  const oldTs = Date.now() - 100000;
  ctx.state.topics = ['Du lịch'];
  ctx.state.vocab = [ctx.normalizeVocabItem({ id: 'v_1', hanzi: '旅游', meaning: 'du lịch', topic: 'Du lịch', updatedAt: oldTs })];
  ctx.deleteTopic('Du lịch');
  assert.ok(ctx.state.vocab[0].updatedAt > oldTs, 'deleteTopic should bump vocab item updatedAt');

  ctx.state.grammar = [ctx.normalizeGrammarItem({ id: 'g_1', name: 'Test', formula: 'A比B', sentences: [], updatedAt: oldTs })];
  ctx.state.practice.currentGrammarId = 'g_1';
  ctx.state.practice.activeSentences = [{ vi: 'A hơn B', zh: 'A比B好' }];
  ctx.handleSavePracticeAISentences();
  assert.ok(ctx.state.grammar[0].updatedAt > oldTs, 'handleSavePracticeAISentences should bump grammar updatedAt');
});

test('Item 5: handleImportJSON clears tombstones and refreshes updatedAt so restored items survive sync', () => {
  const { ctx } = createSandbox(['js/storage.js']);
  ctx.renderTopicSelects = () => {};
  ctx.renderVocabList = () => {};
  ctx.renderGrammarList = () => {};
  ctx.showToast = () => {};

  const deletedAt = Date.now() - 5000;
  ctx.saveSyncTombstones({ vocab: { v_restored: deletedAt }, grammar: { g_restored: deletedAt } });

  const backupJson = JSON.stringify({
    vocab: [{ id: 'v_restored', hanzi: '恢复', pinyin: 'huīfù', meaning: 'khôi phục', updatedAt: deletedAt - 10000 }],
    grammar: [{ id: 'g_restored', name: 'Cấu trúc cũ', formula: '不但...而且...', updatedAt: deletedAt - 10000 }]
  });

  ctx.handleImportJSON({ target: { files: [{ size: backupJson.length, _content: backupJson }], value: '' } });

  const tombstones = ctx.getSyncTombstones();
  assert.equal(tombstones.vocab.v_restored, undefined, 'Restored vocab id must be removed from tombstones');
  assert.equal(tombstones.grammar.g_restored, undefined, 'Restored grammar id must be removed from tombstones');
  assert.ok(ctx.state.vocab[0].updatedAt >= deletedAt, 'Restored vocab must have refreshed updatedAt');
  assert.ok(ctx.state.grammar[0].updatedAt >= deletedAt, 'Restored grammar must have refreshed updatedAt');

  // Verify it survives a subsequent cloud merge with old remote tombstone
  ctx.applyRemoteSyncData({
    updatedAt: new Date(deletedAt).toISOString(),
    vocab: [],
    grammar: [],
    deletedVocab: { v_restored: deletedAt },
    deletedGrammar: { g_restored: deletedAt }
  }, 'merge');

  assert.equal(ctx.state.vocab.length, 1, 'Restored vocab must survive cloud merge');
  assert.equal(ctx.state.grammar.length, 1, 'Restored grammar must survive cloud merge');
});

test('Item 6: Cloze mode with < 4 vocab items shows Hanzi/Pinyin placeholder (not Vietnamese meaning)', () => {
  const { ctx, getEl } = createSandbox(['js/storage.js', 'js/quiz.js']);
  ctx.state.vocab = [
    ctx.normalizeVocabItem({
      id: 'v_1',
      hanzi: '准备',
      pinyin: 'zhǔnbèi',
      meaning: 'chuẩn bị',
      examples: [{ zh: '我正在准备考试。', pinyin: 'Wǒ zhèngzài zhǔnbèi kǎoshì.', vi: 'Tôi đang chuẩn bị thi.' }]
    })
  ];
  ctx.state.quizFormat = 'cloze';
  ctx.state.quizDirection = 'zh-vi';
  ctx.state.quiz.active = true;
  ctx.state.quiz.questions = [...ctx.state.vocab];
  ctx.state.quiz.currentIndex = 0;

  ctx.renderQuizQuestion();
  const input = getEl('quiz-selfcheck-input');
  assert.match(input.placeholder, /Hán tự|Pinyin/i, `Expected Hanzi/Pinyin placeholder for cloze, got: "${input.placeholder}"`);
});

test('Item 7: checkGrammarCardSentenceWithAI ignores concurrent calls while button is disabled', async () => {
  const { ctx, getEl } = createSandbox(['js/storage.js', 'js/ai.js']);
  let apiCalls = 0;
  ctx.ensureBackendConfiguredForAI = () => true;
  ctx.analyzeGrammarSentenceWithAI = async () => {
    apiCalls++;
    return { structureCorrect: true, hasWordByWordError: false, structureFeedback: 'OK', naturalSuggestions: [] };
  };
  ctx.state.grammar = [ctx.normalizeGrammarItem({ id: 'g_1', name: 'Test', formula: 'A比B' })];

  const inp = getEl('grammar-ai-input-g_1');
  inp.value = '他比我高';
  const btn = getEl('btn-grammar-ai-check-g_1');
  btn.innerHTML = '<span>AI Chấm câu</span>';
  btn.disabled = true; // Simulate in-flight request

  await ctx.checkGrammarCardSentenceWithAI('g_1');
  assert.equal(apiCalls, 0, 'Must not fire concurrent AI request while button is disabled');
});

test('Item 8: toggleGrammarLearnedById sets future nextReviewAt so newly learned grammar is not immediately due', () => {
  const { ctx } = createSandbox(['js/storage.js', 'js/grammar.js']);
  ctx.renderGrammarList = () => {};
  ctx.state.grammar = [ctx.normalizeGrammarItem({ id: 'g_1', name: 'Test', formula: 'A比B', learned: false })];

  ctx.toggleGrammarLearnedById('g_1');
  assert.equal(ctx.state.grammar[0].learned, true);
  assert.ok(ctx.state.grammar[0].nextReviewAt > Date.now(), 'nextReviewAt must be in the future');
  assert.equal(ctx.getDueGrammarList().length, 0, 'Newly learned grammar must not appear in due list immediately');
});

test('Item 2 & 9: index.html has strict script-src CSP without unsafe-inline, no Tailwind CDN, and no inline onclick handlers', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(!html.includes('cdn.tailwindcss.com'), 'index.html must not load Tailwind Play CDN');
  assert.ok(!/script-src[^;]*'unsafe-inline'/.test(html), 'CSP script-src must not allow unsafe-inline');
  assert.ok(!/\son(click|change|input|submit|keydown)=/i.test(html), 'index.html must not contain inline event handlers');
  assert.ok(fs.existsSync(path.join(ROOT, 'tailwind.min.css')), 'Static tailwind.min.css must exist');
});

test('Core regressions: extractJSONFromText, convertNumberedPinyinToToneMarks, recordVocabAnswerResult', () => {
  const { ctx } = createSandbox(['js/storage.js', 'js/ai.js', 'js/quiz.js']);
  ctx.showToast = () => {};
  ctx.renderVocabList = () => {};

  const parsed = ctx.extractJSONFromText('<think>reasoning</think>\n```json\n{"a": 1, "b": [2,],}\n```');
  assert.deepEqual(parsed, { a: 1, b: [2] });

  assert.equal(ctx.convertNumberedPinyinToToneMarks('ni3 hao3 lv4 nu:3'), 'nǐ hǎo lǜ nǚ');

  const item = ctx.normalizeVocabItem({ id: 'v_srs', hanzi: '学习', meaning: 'học tập' });
  ctx.state.vocab = [item];
  ctx.recordVocabAnswerResult(item, 'good', { skipDailyCount: true });
  assert.equal(ctx.state.vocab[0].repetitions, 1);
  assert.equal(ctx.state.vocab[0].interval, 1);
  assert.ok(ctx.state.vocab[0].nextReview > Date.now());

  ctx.recordVocabAnswerResult(item, 'again', { skipDailyCount: true });
  assert.equal(ctx.state.vocab[0].repetitions, 0);
  assert.equal(ctx.state.vocab[0].wrongCount, 1);
});

test('Quick Issue Report: collectCurrentReportContext and submitReportIssue POST /api/report-issue', async () => {
  const { ctx, store, getEl } = createSandbox(['js/storage.js', 'js/modals.js']);
  const toasts = [];
  const calls = [];
  ctx.showToast = (msg, type) => toasts.push({ msg, type });
  ctx.window.location = { href: 'https://solartize.github.io/chinese-studio/' };
  ctx.fetch = async (url, init) => {
    calls.push({ url, method: init.method, headers: init.headers, body: JSON.parse(init.body) });
    return { ok: true, status: 200, json: async () => ({ ok: true }) };
  };

  store.set('hanzi_studio_backend_url_v1', 'https://studio-backend.run.app');
  store.set('hanzi_studio_backend_pin_v1', '9999');

  ctx.state.activeTab = 'practice';
  ctx.state.grammar = [{ id: 'g1', name: 'Tuy... nhưng...', formula: '虽然...但是...' }];
  ctx.state.practice.currentGrammarId = 'g1';
  ctx.state.practice.isMixed = false;

  ctx.openReportIssueModal();
  assert.equal(getEl('report-issue-modal').classList.contains('hidden'), false);
  assert.equal(getEl('report-issue-context').value, 'Ôn Tập Ngữ Pháp • Tuy... nhưng... (虽然...但是...)');

  getEl('report-issue-message').value = 'Sai nghĩa ví dụ câu 2';
  await ctx.submitReportIssue();

  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://studio-backend.run.app/api/report-issue');
  assert.equal(calls[0].method, 'POST');
  assert.equal(calls[0].headers['x-app-pin'], '9999');
  assert.deepEqual(calls[0].body, {
    app: 'Chinese Studio',
    context: 'Ôn Tập Ngữ Pháp • Tuy... nhưng... (虽然...但是...)',
    message: 'Sai nghĩa ví dụ câu 2',
    pageUrl: 'https://solartize.github.io/chinese-studio/'
  });
  assert.equal(getEl('report-issue-modal').classList.contains('hidden'), true);
  assert.equal(getEl('report-issue-message').value, '');
  assert.equal(toasts[toasts.length - 1].msg, 'Đã gửi báo lỗi lên Discord!');
});
