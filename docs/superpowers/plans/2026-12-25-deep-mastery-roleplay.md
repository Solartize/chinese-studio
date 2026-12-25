# Deep Mastery 3-Stage + AI Roleplay Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a 3-stage "Luyện sâu (3 tầng)" study mode inside Tab 2 (`Ôn Tập Hán Tự`) that locks 4–6 target words (+ optional 1 grammar structure) through Context/Audio → Active Hanzi Production (Typing / HanziWriter) → 2-way AI Roleplay (Text + Direct Mic Audio) with automatic SRS & Streak updates.

**Architecture:** Isolate all Deep Mastery state, stage transitions, and Roleplay UI rendering in a new module `js/deep-study.js` so `js/quiz.js` stays focused. Extend `js/ai.js` with 3 Gemini JSON helpers (supporting both text and multimodal audio `inlineData` over the existing Cloud Run `/api/gemini` proxy), and wire Focus Mode, Tab 2 entry point, keyboard shortcuts, and PWA cache in `index.html`, `js/quiz.js`, `js/main.js`, and `sw.js`.

**Tech Stack:** Vanilla ES6+ JS (global script modules), Tailwind CSS (`tailwind.min.css`), Lucide Icons, HanziWriter 3.5.0, Web Speech API (`speechSynthesis`), `MediaRecorder`, Cloud Run Gemini Proxy (`gemini-3.5-flash-lite` & `gemini-3.8-flash`), Node built-in test runner (`node --test`).

**Spec:** `C:\Users\Solartize\.gemini\antigravity\brain\d6a8f068-36e2-4fee-843f-d4d5fb993fc9\deep-mastery-design.md`

## Global Constraints

- Reuse existing Cloud Run `/api/gemini` endpoint and `x-app-pin` header; no new backend endpoints.
- Do not persist AI Roleplay chat history to `localStorage` or Cloud Sync; only update existing `vocab`, `grammar`, and `dailyStats` stores without changing their schema.
- Stages 1 and 2 MUST work 100% offline without Cloud Run/PIN configured; only Stage 3 checks `ensureBackendConfiguredForAI()`.
- Do not break any of the 6 existing study formats (`choice`, `typing`, `cloze`, `flashcard`, `handwriting`, `dictation`).
- Keep `maxOutputTokens` >= `2048` (and `4096` for deep summary) with `timeoutMs: 30000` for Gemini calls to avoid `MAX_TOKENS` truncation.
- Bump `?v=...` cache-busting query strings in `index.html` and `CACHE_VERSION` in `sw.js` after JS edits.

## Review Focus

- **Empty/tiny filtered vocab pool (< 2 words or 0 words):** `startDeepStudyMode` must show an informative toast and stay on setup without hiding cards or throwing.
- **Words without `examples` in Stage 1:** Stage 1 must seamlessly fall back to Audio-to-choice (using `state.vocab` distractors) instead of crashing or showing an empty cloze blank.
- **Stage 2 HanziWriter unavailable or word > 4 Hanzi chars:** Switching to stroke-quiz submode must fall back cleanly to Typing mode with a clear notice rather than throwing.
- **Stage 3 triggered without Cloud Run / PIN configured:** Must keep Stage 1–2 results intact, display an inline error with a button to open Cloud Sync (`data-open-cloud-sync="1"`), and still allow finishing to apply Stage 1–2 SRS updates.
- **Active mic recording when user exits session or switches tab:** `stopDeepRoleplayRecording(true)` must stop `MediaRecorder`, release media tracks, clear timers, and discard the pending audio without calling Gemini.

---

### Task 1: Gemini AI Roleplay Helpers (`js/ai.js`)

**Files:**
- Modify: `js/ai.js`
- Test: `tests/deep-study.test.mjs` (create)

**Interfaces:**
- Consumes: `callAIJSON`, `callBackendGemini`, `extractGeminiResponseText`, `extractJSONFromText`, `blobToBase64`, `hasBackendConfig`, `getBackendUrl`, `getBackendPin` (all in `js/ai.js` / `js/storage.js`).
- Produces:
  - `startDeepRoleplayWithAI(words, grammar = null, customScenario = '') -> Promise<{ scenarioTitle, aiRole, userRole, openingLine: { zh, pinyin, vi } }>`
  - `sendDeepRoleplayTurnWithAI({ words, grammar, scenario, history, userText, audioBlob, mimeType }) -> Promise<{ userTranscript, pronunciationNote, inlineCorrection, usedTargetWords: string[], aiReply: { zh, pinyin, vi }, shouldSuggestFinish: boolean }>`
  - `finishDeepRoleplayWithAI({ words, grammar, scenario, history, usedWords }) -> Promise<{ score: number, summary: string, wordByWordNotes: string[], naturalSuggestions: Array<{ zh, pinyin, vi }> }>`

- [ ] **Step 1: Write failing tests in `tests/deep-study.test.mjs`**

Create `tests/deep-study.test.mjs` using the same `node:test` + `vm` sandbox pattern as `tests/core.test.mjs`. Add tests:
1. `startDeepRoleplayWithAI rejects with NO_BACKEND_CONFIG when backend is unconfigured`
2. `startDeepRoleplayWithAI sends gemini-3.5-flash-lite request with maxOutputTokens >= 2048 and parses openingLine`
3. `sendDeepRoleplayTurnWithAI sends multimodal inlineData when audioBlob is provided and returns userTranscript + pronunciationNote + aiReply`
4. `finishDeepRoleplayWithAI uses gemini-3.8-flash with maxOutputTokens 4096 and parses score + naturalSuggestions`

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/deep-study.test.mjs`
Expected: FAIL with `startDeepRoleplayWithAI is not defined`.

- [ ] **Step 3: Implement the 3 AI helpers in `js/ai.js`**

Add at the bottom of `js/ai.js`:
- `startDeepRoleplayWithAI(words, grammar = null, customScenario = '')`: calls `callAIJSON` (`tier: 'fast'`, `maxOutputTokens: 2048`, `timeoutMs: 30000`) instructing Gemini to avoid `"` inside dialogue strings (use `「」`/`‘’`) and return `{ scenarioTitle, aiRole, userRole, openingLine: { zh, pinyin, vi } }`.
- `sendDeepRoleplayTurnWithAI({ words, grammar = null, scenario = '', history = [], userText = '', audioBlob = null, mimeType = 'audio/webm' })`:
  - Checks `hasBackendConfig()`, throws `NO_BACKEND_CONFIG` if missing.
  - Builds `parts`: if `audioBlob`, converts via `blobToBase64(audioBlob)` and prepends `{ inlineData: { mimeType: cleanMime, data: base64Audio } }`, plus the structured prompt containing target words, optional grammar, recent `history` (last 10 turns), and `userText` (when text mode).
  - Calls `callBackendGemini('gemini-3.5-flash-lite', payload, 30000)` with `maxOutputTokens: 2048`, `temperature: 0.5`, `responseMimeType: 'application/json'`, `thinkingConfig: { thinkingLevel: 'minimal' }`.
  - Parses via `extractJSONFromText(extractGeminiResponseText(...))` and normalizes return fields (`usedTargetWords` as string array, `aiReply` object).
- `finishDeepRoleplayWithAI({ words, grammar = null, scenario = '', history = [], usedWords = [] })`: calls `callAIJSON` (`tier: 'deep'`, `maxOutputTokens: 4096`, `timeoutMs: 30000`) returning `{ score, summary, wordByWordNotes, naturalSuggestions }`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/deep-study.test.mjs`
Expected: All 4 tests PASS.

- [ ] **Step 5: Syntax check**

Run: `node --check js/ai.js`
Expected: Exit code 0.

---

### Task 2: Deep Mastery Core State, Batch Selection & Stages 1–2 (`js/deep-study.js`)

**Files:**
- Create: `js/deep-study.js`
- Test: `tests/deep-study.test.mjs`

**Interfaces:**
- Consumes: `state`, `getFilteredVocab`, `getSrsDueVocabList`, `getDueGrammarList`, `shuffleArray`, `normalizeChinese`, `escapeHtml`, `renderColoredPinyin`, `buildClozeContext`, `recordVocabAnswerResult`, `updateGrammarSRS`, `incrementDailyReviewCount`, `speakChinese`, `showToast`, `HanziWriter` (optional global).
- Produces:
  - `pickDeepStudyBatch(sourceList, maxCount = 5) -> VocabItem[]`
  - `pickSuggestedDeepGrammar() -> GrammarItem | null`
  - `buildDeepStage1Item(vocabItem, distractorPool) -> { vocab, kind: 'cloze' | 'audio', cloze, options: VocabItem[] }`
  - `computeDeepStudySrsRating(wordStat, usedInRoleplay) -> 'again' | 'hard' | 'good'`
  - `deepState` (module state object)
  - `startDeepStudyMode(sourceList = null, mode = 'quick10')`
  - `setDeepStudyFocusMode(active: boolean)`
  - `exitDeepStudyMode()`
  - `submitDeepStage1Answer(selectedId)` / `nextDeepStage1Item()`
  - `setDeepStage2SubMode(subMode: 'typing' | 'hanzi')` / `submitDeepStage2Typing()` / `skipDeepStage2Item()` / `nextDeepStage2Item()`
  - `goToDeepStage(stageNum: 1 | 2 | 3)`

- [ ] **Step 1: Add failing tests for batching, Stages 1–2, fallbacks, and SRS computation in `tests/deep-study.test.mjs`**

Add tests covering:
1. `pickDeepStudyBatch prioritizes wrongCount and due SRS and caps at 5`
2. `startDeepStudyMode with < 2 words shows toast and does not activate Focus Mode` (Review Focus #1)
3. `buildDeepStage1Item uses cloze when examples exist and falls back to audio choice when examples are empty` (Review Focus #2)
4. `Stage 1 wrong answer re-queues item at end of stage1Queue and increments stage1Wrong`
5. `Stage 2 HanziWriter falls back to typing when HanziWriter is undefined or hanzi > 4 chars` (Review Focus #3)
6. `computeDeepStudySrsRating returns good when passed cleanly + used in roleplay, hard when missed in roleplay or struggled, again when failed multiple times`

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/deep-study.test.mjs`
Expected: FAIL (cannot load `js/deep-study.js` or functions undefined).

- [ ] **Step 3: Implement `js/deep-study.js` core state, Focus Mode, and Stages 1–2**

Create `js/deep-study.js` with:
- `deepState`: `{ active, stage (1|2|3|4), batch, grammarId, statsById, stage1Queue, stage1Index, stage1Answered, stage1Current, stage2Queue, stage2Index, stage2SubMode ('typing'|'hanzi'), stage2Blind, stage2Answered, stage2Writers, stage2ActiveCharIdx, roleplay: { scenarioTitle, aiRole, userRole, messages, usedWords: Set, usedGrammar: boolean, turnCount, loading, finished, summary }, srsApplied: boolean, startedAt }`.
- `pickDeepStudyBatch(sourceList, maxCount = 5)`: sorts candidates by `(wrongCount > 0)` desc → `wrongCount` desc → `isDue` desc → `nextReview` asc, slices `maxCount`.
- `setDeepStudyFocusMode(active)`: toggles `hidden` on `#quiz-daily-stats-card` and `#quiz-setup-card`.
- `startDeepStudyMode(sourceList, mode)`: validates `batch.length >= 2`, hides `#quiz-stage`, `#quiz-summary`, `#flashcard-area`, `#hw-mode-area`, `#dictation-area`, `#quiz-empty`, enables Focus Mode, shows `#deep-study-area`, initializes `statsById`, renders stepper + target chips + Stage 1.
- Stage 1: renders Cloze (if `buildClozeContext(item).hasSentence`) or Audio prompt (with 4 choices), plays audio if `state.autoSpeak` or `kind === 'audio'`. Wrong answer appends `item` to `stage1Queue` once and increments `statsById[id].stage1Wrong`.
- Stage 2: Typing mode (auto-focuses input, compares `normalizeChinese`, allows Enter to submit / next, "Không nhớ" skip button) and HanziWriter quiz mode (reusing `HanziWriter.create` with `showOutline: !deepState.stage2Blind`, auto-fallback to typing if `typeof HanziWriter === 'undefined'` or CJK char count not in 1..4).
- `computeDeepStudySrsRating(wordStat, usedInRoleplay)` and `applyDeepStudySrsResults()`: applies SRS once per session (`srsApplied` guard), calls `recordVocabAnswerResult`, `updateGrammarSRS` (if grammar selected & used), and `incrementDailyReviewCount()` per word in batch.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/deep-study.test.mjs`
Expected: All Task 1 + Task 2 tests PASS.

- [ ] **Step 5: Syntax check**

Run: `node --check js/deep-study.js`
Expected: Exit code 0.

---

### Task 3: Stage 3 AI Roleplay Controller (Text + Direct Mic) & Summary UI (`js/deep-study.js`)

**Files:**
- Modify: `js/deep-study.js`
- Test: `tests/deep-study.test.mjs`

**Interfaces:**
- Consumes: `startDeepRoleplayWithAI`, `sendDeepRoleplayTurnWithAI`, `finishDeepRoleplayWithAI`, `hasBackendConfig`, `pickSupportedAudioMimeType`, `renderPronunciationErrorHtml`, `speakChinese`, `renderColoredPinyin`, `escapeHtml` (from `js/ai.js` & `js/storage.js`).
- Produces:
  - `initDeepStage3Roleplay(customScenario = '')`
  - `detectUsedTargetWords(text, batch, aiReportedWords = []) -> string[]`
  - `sendDeepRoleplayTextTurn()`
  - `toggleDeepRoleplayMic()`
  - `stopDeepRoleplayRecording(cancel = false)`
  - `finishDeepStudySession()`
  - `overrideDeepSummaryWordSrs(vocabId, rating)`

- [ ] **Step 1: Add failing tests for Stage 3 Roleplay, offline guard, chip matching, and mic cleanup in `tests/deep-study.test.mjs`**

Add tests covering:
1. `detectUsedTargetWords matches both direct Hanzi substrings and AI-reported target words without duplicates`
2. `initDeepStage3Roleplay without backend config keeps Stage 1-2 stats intact and renders Cloud Sync prompt` (Review Focus #4)
3. `stopDeepRoleplayRecording(true) stops active MediaRecorder, stops all tracks, and does not send audio to Gemini` (Review Focus #5)
4. `finishDeepStudySession applies SRS once per word and updates grammar SRS when grammar was used`

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/deep-study.test.mjs`
Expected: FAIL with `detectUsedTargetWords is not defined` (or similar).

- [ ] **Step 3: Implement Stage 3 Roleplay & Summary in `js/deep-study.js`**

Add to `js/deep-study.js`:
- `initDeepStage3Roleplay(customScenario = '')`: checks `hasBackendConfig()`; if false, renders inline config warning with `data-open-cloud-sync="1"` button and enables a "Kết thúc & lưu SRS Tầng 1–2" button. Otherwise renders skeleton loading state, calls `startDeepRoleplayWithAI`, displays scenario banner + AI opening message (with Pinyin/Vietnamese toggle and speaker button), speaks opening line if `state.autoSpeak`.
- `detectUsedTargetWords(text, batch, aiReportedWords)`: checks `String(text).includes(w.hanzi)` plus any exact match in `aiReportedWords`, updates `deepState.roleplay.usedWords` and re-renders target chips with emerald checkmark state.
- `sendDeepRoleplayTextTurn()`: disables input/buttons while awaiting `sendDeepRoleplayTurnWithAI`, renders user bubble + optional `inlineCorrection` + AI reply bubble, increments `turnCount`, auto-scrolls chat container, shows subtle "Gợi ý kết thúc & tổng kết" banner when `turnCount >= 4` or all target words used.
- `toggleDeepRoleplayMic()` & `stopDeepRoleplayRecording(cancel = false)`:
  - Manages `deepRoleplayMicSession` (`recorder`, `stream`, `timerInterval`, `maxTimeout`, `cancelled`).
  - Reuses `pickSupportedAudioMimeType()`, 20s max cap, minimum 350ms / 200B guard.
  - On stop (when not cancelled): sends `{ audioBlob, mimeType }` to `sendDeepRoleplayTurnWithAI`, renders user bubble with `userTranscript` + compact `pronunciationNote` badge + `inlineCorrection` + AI reply.
  - Hook `stopDeepRoleplayRecording(true)` inside `exitDeepStudyMode()`.
- `finishDeepStudySession()`: stops any active mic, calls `finishDeepRoleplayWithAI` (if backend configured & `turnCount > 0`, else skips AI summary gracefully), calls `applyDeepStudySrsResults()`, and renders `#deep-summary-view` with score, word-by-word notes, natural suggestions (with speak buttons), per-word SRS status chips (with quick `Khó` / `Tốt` / `Dễ` override buttons), and "Luyện bộ từ mới" / "Thoát" actions.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/deep-study.test.mjs`
Expected: All tests PASS.

- [ ] **Step 5: Syntax check**

Run: `node --check js/deep-study.js`
Expected: Exit code 0.

---

### Task 4: HTML UI, Tab 2 Integration, Events & Service Worker (`index.html`, `js/quiz.js`, `js/main.js`, `sw.js`)

**Files:**
- Modify: `index.html`
- Modify: `js/quiz.js`
- Modify: `js/main.js`
- Modify: `sw.js`
- Test: `tests/core.test.mjs`, `tests/deep-study.test.mjs`

**Interfaces:**
- Consumes: `startDeepStudyMode`, `exitDeepStudyMode`, `stopDeepRoleplayRecording`, `goToDeepStage`, `setDeepStage2SubMode`, `submitDeepStage2Typing`, `skipDeepStage2Item`, `nextDeepStage2Item`, `sendDeepRoleplayTextTurn`, `toggleDeepRoleplayMic`, `initDeepStage3Roleplay`, `finishDeepStudySession` (from `js/deep-study.js`).
- Produces: Complete end-to-end UI inside `#tab-quiz` (`#deep-study-area`), Focus Mode integration in `exitStudySession()` and `switchTab()`, and updated PWA asset cache.

- [ ] **Step 1: Add integration test in `tests/deep-study.test.mjs`**

Add test verifying:
1. `index.html` contains `data-quiz-format="deep"`, `#quiz-setup-card`, `#deep-study-area`, and `<script defer src="js/deep-study.js...`
2. `sw.js` includes `'./js/deep-study.js'` in `CORE_ASSETS`.
3. `startQuiz('quick10')` with `state.quizFormat = 'deep'` dispatches to `startDeepStudyMode` instead of standard quiz.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/deep-study.test.mjs`
Expected: FAIL on HTML / `sw.js` / `startQuiz` dispatch assertions.

- [ ] **Step 3: Update `index.html`, `js/quiz.js`, `js/main.js`, and `sw.js`**

- `index.html`:
  - Add `id="quiz-setup-card"` on the Quiz Setup card inside `#tab-quiz`.
  - Add button `<button type="button" data-quiz-format="deep" class="quiz-format-btn px-3 py-1 rounded-lg text-xs font-medium transition">Luyện sâu (3 tầng)</button>` inside `.quiz-format-btn` group.
  - Add `#deep-study-area` container inside `#tab-quiz` with:
    - Header bar: 3-step stepper (`1. Nghe & Ngữ cảnh`, `2. Sản sinh mặt chữ`, `3. Hội thoại AI`), "Nhảy tới Hội thoại AI" button, and `data-action="exit-study"` button.
    - Target chips bar (`#deep-target-chips`) + optional grammar `<select id="deep-grammar-select">` + Pinyin/Việt toggles.
    - `#deep-stage1-view`, `#deep-stage2-view` (Typing + HanziWriter submode switcher + Blind toggle), `#deep-stage3-view` (scenario header + custom scenario input/regen + chat log `#deep-chat-log` + input `#deep-chat-input` + `#btn-deep-mic` + `#btn-deep-send` + `#btn-deep-finish`), and `#deep-summary-view`.
  - Include `<script defer src="js/deep-study.js?v=20261225_5"></script>` right before `js/main.js`, and bump `?v=20261225_5` on modified JS files.
- `js/quiz.js`:
  - In `startQuiz()`: add `if (state.quizFormat === 'deep') { startDeepStudyMode(pool, mode); return; }` before standard quiz init, and hide `#deep-study-area` when starting other modes.
  - In `exitStudySession()`: call `if (typeof exitDeepStudyMode === 'function') exitDeepStudyMode();`.
- `js/main.js`:
  - In `switchTab(tabName)`: call `if (typeof stopDeepRoleplayRecording === 'function') stopDeepRoleplayRecording(true);` and if leaving `quiz` while `deepState.active`, restore or keep state cleanly.
  - Wire delegated events on `#deep-study-area` (Stage 1 option click, Stage 2 submit/skip/next/submode/blind/hint, Stage 3 send/Enter/mic/regen/toggle-pinyin/toggle-vi/finish, Summary SRS overrides/restart) and keyboard shortcut `R` to replay audio when not focused in input.
- `sw.js`:
  - Add `'./js/deep-study.js'` to `CORE_ASSETS` and bump `CACHE_VERSION` from `'v21'` to `'v22'`.

- [ ] **Step 4: Run full test suite & syntax checks**

Run:
- `node --test tests/core.test.mjs tests/deep-study.test.mjs`
- `node --check js/ai.js; node --check js/deep-study.js; node --check js/quiz.js; node --check js/main.js; node --check sw.js`
Expected: 100% tests PASS, 0 syntax errors.
