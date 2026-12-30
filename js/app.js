/* ==========================================================================
   Physics II (PHY211) — Cognitive Memorization Engine
   - Von Restorff Smart Yellow Highlight (H)
   - Active Recall Option Blur (B)
   - Ebbinghaus + Leitner 3-Stage Adaptive Mistakes Engine (localStorage)
   - Micro-Sprint 15-Question Challenge + Final Readiness %
   - 10s Silent Auto-Advance Progress Bar (cancelled on any manual nav)
   - Dynamic Answer Pattern Algorithm Widget
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'phy211_bank_v1';
  var QUESTIONS = global.PHY211_QUESTIONS || [];
  var SOURCES = global.PHY211_SOURCES || [];
  var QUESTION_MAP = {};

  for (var i = 0; i < QUESTIONS.length; i++) {
    QUESTION_MAP[QUESTIONS[i].id] = QUESTIONS[i];
  }

  var state = {
    theme: 'light',
    highlight: true,
    blurOptions: false,
    activeTab: 'bank', // 'bank' | 'mistakes' | 'essay'
    source: 'all',
    shuffle: false,
    sprintActive: false,
    mistakesMode: 'drill', // 'drill' | 'list'
    algoOpen: false,

    // Persistent cognitive mastery maps
    bankHistory: {}, // { [id]: { selected, isCorrect } }
    mistakes: {},    // { [id]: { stage: 1|2|3, streak: 0|1|2, wrongCount, lastWrongAt } }

    // Session queues & per-step answers
    bankQueue: [],
    bankIndex: 0,
    bankStepAnswers: {}, // { [stepIdx]: { selected, isCorrect } }

    sprintQueue: [],
    sprintIndex: 0,
    sprintStepAnswers: {},
    sprintFinished: false,

    mistakesQueue: [],
    mistakesIndex: 0,
    mistakesStepAnswers: {},

    // Transient UI state
    cardRevealed: false,
    autoTimerId: null,
    autoTimerTarget: null // 'bank' | 'mistakes'
  };

  /* ------------------------------------------------------------------------
     Storage & Helpers
     ------------------------------------------------------------------------ */

  function loadStorage() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return;
      if (data.theme === 'dark' || data.theme === 'light') state.theme = data.theme;
      if (typeof data.highlight === 'boolean') state.highlight = data.highlight;
      if (typeof data.blurOptions === 'boolean') state.blurOptions = data.blurOptions;
      if (typeof data.source === 'string') state.source = data.source;
      if (typeof data.shuffle === 'boolean') state.shuffle = data.shuffle;
      if (data.bankHistory && typeof data.bankHistory === 'object') state.bankHistory = data.bankHistory;
      if (data.mistakes && typeof data.mistakes === 'object') state.mistakes = data.mistakes;
    } catch (e) {}
  }

  function saveStorage() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme: state.theme,
          highlight: state.highlight,
          blurOptions: state.blurOptions,
          source: state.source,
          shuffle: state.shuffle,
          bankHistory: state.bankHistory,
          mistakes: state.mistakes
        })
      );
    } catch (e) {}
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var idx = copy.length - 1; idx > 0; idx--) {
      var j = Math.floor(Math.random() * (idx + 1));
      var tmp = copy[idx];
      copy[idx] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function getFilteredQuestions(sourceId) {
    if (!sourceId || sourceId === 'all') return QUESTIONS.slice();
    return QUESTIONS.filter(function (q) {
      return q.source === sourceId;
    });
  }

  function stripOptionHighlight(html) {
    return String(html || '').replace(/<\/?mark(?:\s+class="kw")?>/gi, '');
  }

  function applyThemeAndHighlightAttrs() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('data-highlight', state.highlight ? 'on' : 'off');
  }

  /* ------------------------------------------------------------------------
     Silent 10s Auto-Advance Timer
     ------------------------------------------------------------------------ */

  function clearAutoAdvance() {
    if (state.autoTimerId !== null) {
      clearTimeout(state.autoTimerId);
      state.autoTimerId = null;
      state.autoTimerTarget = null;
    }
    var existingBar = document.querySelector('.silent-timer-bar');
    if (existingBar && existingBar.parentNode) {
      existingBar.parentNode.removeChild(existingBar);
    }
  }

  function startAutoAdvance(targetMode) {
    clearAutoAdvance();
    state.autoTimerTarget = targetMode;
    state.autoTimerId = setTimeout(function () {
      state.autoTimerId = null;
      state.autoTimerTarget = null;
      if (targetMode === 'bank' && state.activeTab === 'bank') {
        goNextBank(true);
      } else if (targetMode === 'mistakes' && state.activeTab === 'mistakes' && state.mistakesMode === 'drill') {
        goNextMistake(true);
      }
    }, 10000);
  }

  /* ------------------------------------------------------------------------
     Ebbinghaus + Leitner 3-Stage Mistakes Engine
     ------------------------------------------------------------------------ */

  function getPriorityMistakeIds() {
    var ids = Object.keys(state.mistakes).filter(function (id) {
      return Boolean(QUESTION_MAP[id]);
    });
    ids.sort(function (a, b) {
      var ma = state.mistakes[a];
      var mb = state.mistakes[b];
      if ((mb.wrongCount || 0) !== (ma.wrongCount || 0)) {
        return (mb.wrongCount || 0) - (ma.wrongCount || 0);
      }
      if ((ma.stage || 1) !== (mb.stage || 1)) {
        return (ma.stage || 1) - (mb.stage || 1);
      }
      return (mb.lastWrongAt || 0) - (ma.lastWrongAt || 0);
    });
    return ids;
  }

  function scheduleInQueue(queue, currentIndex, stepAnswers, id, gapQuestions) {
    if (!queue || queue.length === 0) return;
    // Remove any future unanswered occurrences of id to avoid duplicate stacking
    for (var k = queue.length - 1; k > currentIndex; k--) {
      if (queue[k] === id && !stepAnswers[k]) {
        queue.splice(k, 1);
      }
    }
    var targetIdx = Math.min(queue.length, currentIndex + 1 + gapQuestions);
    queue.splice(targetIdx, 0, id);
  }

  function recordAnswerOutcome(qId, isCorrect, activeQueue, currentIndex, stepAnswers) {
    if (!isCorrect) {
      var prev = state.mistakes[qId];
      state.mistakes[qId] = {
        stage: 1,
        streak: 0,
        wrongCount: (prev && prev.wrongCount ? prev.wrongCount : 0) + 1,
        lastWrongAt: Date.now()
      };
      // Level 1 (Critical): reappear after 3 questions in the same session
      scheduleInQueue(activeQueue, currentIndex, stepAnswers, qId, 3);
    } else if (state.mistakes[qId]) {
      var entry = state.mistakes[qId];
      var nextStreak = (entry.streak || 0) + 1;
      if (nextStreak >= 3) {
        // Graduated after 3 consecutive correct answers
        delete state.mistakes[qId];
      } else {
        entry.streak = nextStreak;
        entry.stage = nextStreak === 1 ? 2 : 3;
        // Level 2 & 3: reappear after 7 questions
        scheduleInQueue(activeQueue, currentIndex, stepAnswers, qId, 7);
      }
    }
    saveStorage();
    updateMistakesBadge();
  }

  function updateMistakesBadge() {
    var badge = document.getElementById('mistakes-badge');
    if (badge) {
      badge.textContent = String(getPriorityMistakeIds().length);
    }
  }

  /* ------------------------------------------------------------------------
     Queue Builders (Bank / Sprint / Mistakes)
     ------------------------------------------------------------------------ */

  function rebuildBankQueue() {
    clearAutoAdvance();
    var list = getFilteredQuestions(state.source);
    var ids = list.map(function (q) { return q.id; });
    if (state.shuffle) {
      ids = shuffleArray(ids);
    }
    state.bankQueue = ids;
    state.bankIndex = 0;
    state.bankStepAnswers = {};
    state.cardRevealed = !state.blurOptions;
  }

  function startSprint() {
    clearAutoAdvance();
    state.sprintActive = true;
    state.sprintFinished = false;
    state.sprintIndex = 0;
    state.sprintStepAnswers = {};

    var targetCount = 15;
    var selected = [];
    var used = {};

    // 1. Priority mistakes first (Serial Position Effect + High-Risk first)
    var mistakeIds = getPriorityMistakeIds();
    for (var m = 0; m < mistakeIds.length && selected.length < targetCount; m++) {
      var mId = mistakeIds[m];
      if (!used[mId]) {
        selected.push(mId);
        used[mId] = true;
      }
    }

    // 2. Unanswered questions from current source (shuffled)
    var pool = shuffleArray(getFilteredQuestions(state.source).map(function (q) { return q.id; }));
    for (var u = 0; u < pool.length && selected.length < targetCount; u++) {
      if (!used[pool[u]] && !state.bankHistory[pool[u]]) {
        selected.push(pool[u]);
        used[pool[u]] = true;
      }
    }

    // 3. Remaining questions from current source
    for (var r = 0; r < pool.length && selected.length < targetCount; r++) {
      if (!used[pool[r]]) {
        selected.push(pool[r]);
        used[pool[r]] = true;
      }
    }

    // 4. Top up from full bank if filtered source had < 15 questions
    if (selected.length < targetCount) {
      var fullPool = shuffleArray(QUESTIONS.map(function (q) { return q.id; }));
      for (var f = 0; f < fullPool.length && selected.length < targetCount; f++) {
        if (!used[fullPool[f]]) {
          selected.push(fullPool[f]);
          used[fullPool[f]] = true;
        }
      }
    }

    state.sprintQueue = selected;
    state.cardRevealed = !state.blurOptions;
    renderAll();
  }

  function exitSprint() {
    clearAutoAdvance();
    state.sprintActive = false;
    state.sprintFinished = false;
    state.cardRevealed = !state.blurOptions;
    renderAll();
  }

  function rebuildMistakesQueue() {
    clearAutoAdvance();
    state.mistakesQueue = getPriorityMistakeIds();
    state.mistakesIndex = 0;
    state.mistakesStepAnswers = {};
    state.cardRevealed = !state.blurOptions;
  }

  /* ------------------------------------------------------------------------
     Answer Pattern Algorithm Widget
     ------------------------------------------------------------------------ */

  function renderAlgoWidget() {
    var summaryEl = document.getElementById('algo-summary-pill');
    var drawerEl = document.getElementById('algo-drawer');
    var toggleEl = document.getElementById('algo-toggle');
    if (!summaryEl || !drawerEl || !toggleEl) return;

    var list = getFilteredQuestions(state.source);
    var total = list.length || 1;
    var counts = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };
    var hasF = false;

    for (var i = 0; i < list.length; i++) {
      var q = list[i];
      if (counts.hasOwnProperty(q.answer)) {
        counts[q.answer] += 1;
      }
      for (var j = 0; j < q.options.length; j++) {
        if (q.options[j].letter === 'F') hasF = true;
      }
    }

    var letters = hasF ? ['A', 'B', 'C', 'D', 'E', 'F'] : ['A', 'B', 'C', 'D', 'E'];
    var sorted = letters.slice().sort(function (a, b) {
      return counts[b] - counts[a];
    });

    var topTwoPct = (((counts[sorted[0]] + counts[sorted[1]]) / total) * 100).toFixed(1);
    summaryEl.textContent = topTwoPct + '% ' + sorted[0] + ' أو ' + sorted[1];

    toggleEl.setAttribute('aria-expanded', state.algoOpen ? 'true' : 'false');
    drawerEl.hidden = !state.algoOpen;

    var barsHtml = '<div class="algo-bars">';
    for (var k = 0; k < letters.length; k++) {
      var L = letters[k];
      var pct = ((counts[L] / total) * 100).toFixed(1);
      barsHtml +=
        '<div class="algo-bar-item">' +
          '<div class="algo-bar-head">' +
            '<span>' + L + ' (' + counts[L] + ')</span>' +
            '<span class="algo-bar-pct">' + pct + '%</span>' +
          '</div>' +
          '<div class="algo-bar-track">' +
            '<div class="algo-bar-fill" style="width:' + pct + '%"></div>' +
          '</div>' +
        '</div>';
    }
    barsHtml += '</div>';
    drawerEl.innerHTML = barsHtml;
  }

  /* ------------------------------------------------------------------------
     Controls & Score Rendering
     ------------------------------------------------------------------------ */

  function renderControls() {
    var filtersEl = document.getElementById('source-filters');
    if (filtersEl) {
      var html = '';
      for (var i = 0; i < SOURCES.length; i++) {
        var s = SOURCES[i];
        var active = !state.sprintActive && state.source === s.id;
        html +=
          '<button type="button" class="filter-pill ' + (active ? 'is-active' : '') + '" data-source="' + s.id + '">' +
            '<span>' + s.label + '</span>' +
            '<span class="pill-count">(' + s.count + ')</span>' +
          '</button>';
      }
      filtersEl.innerHTML = html;

      var pills = filtersEl.querySelectorAll('.filter-pill');
      for (var p = 0; p < pills.length; p++) {
        pills[p].addEventListener('click', function () {
          var src = this.getAttribute('data-source');
          state.sprintActive = false;
          state.sprintFinished = false;
          state.source = src;
          saveStorage();
          rebuildBankQueue();
          renderAll();
        });
      }
    }

    var hlBtn = document.getElementById('highlight-toggle');
    if (hlBtn) {
      hlBtn.classList.toggle('is-active', state.highlight);
      hlBtn.setAttribute('aria-pressed', String(state.highlight));
    }

    var blurBtn = document.getElementById('blur-toggle');
    if (blurBtn) {
      blurBtn.classList.toggle('is-active', state.blurOptions);
      blurBtn.setAttribute('aria-pressed', String(state.blurOptions));
    }

    var sprintBtn = document.getElementById('sprint-toggle');
    if (sprintBtn) {
      sprintBtn.classList.toggle('is-active', state.sprintActive);
      sprintBtn.setAttribute('aria-pressed', String(state.sprintActive));
    }

    var shuffleBtn = document.getElementById('shuffle-toggle');
    if (shuffleBtn) {
      shuffleBtn.classList.toggle('is-active', state.shuffle);
      shuffleBtn.setAttribute('aria-pressed', String(state.shuffle));
    }

    var scoreEl = document.getElementById('session-score');
    if (scoreEl) {
      var stepMap = state.sprintActive ? state.sprintStepAnswers : state.bankStepAnswers;
      var ok = 0;
      var bad = 0;
      var keys = Object.keys(stepMap);
      for (var k = 0; k < keys.length; k++) {
        if (stepMap[keys[k]].isCorrect) ok += 1;
        else bad += 1;
      }
      scoreEl.innerHTML =
        '<span class="score-ok">صح ' + ok + '</span>' +
        '<span class="score-sep">•</span>' +
        '<span class="score-bad">خطأ ' + bad + '</span>';
    }
  }

  /* ------------------------------------------------------------------------
     Question Card Renderer (Shared by Bank, Sprint & Mistakes Drill)
     ------------------------------------------------------------------------ */

  function renderLeitnerDotsHtml(qId) {
    var entry = state.mistakes[qId];
    if (!entry) return '';
    var stage = entry.stage || 1;
    var dots = '';
    for (var d = 1; d <= 3; d++) {
      var cls = 'l-dot';
      if (d <= stage) {
        cls += ' is-stage-' + stage;
      }
      dots += '<span class="' + cls + '" aria-hidden="true"></span>';
    }
    return '<div class="leitner-dots" title="مستوى الإتقان: ' + stage + ' من 3">' + dots + '</div>';
  }

  function renderQuestionCard(opts) {
    var q = opts.question;
    var idx = opts.index;
    var total = opts.total;
    var answerObj = opts.answerObj; // { selected, isCorrect } | undefined
    var isSprint = opts.isSprint;
    var showTimer = opts.showTimer;

    var answered = Boolean(answerObj);
    var shouldBlur = state.blurOptions && !answered && !state.cardRevealed;
    var progressPct = total > 0 ? Math.round(((idx + 1) / total) * 100) : 0;

    var optionsHtml = '';
    for (var i = 0; i < q.options.length; i++) {
      var opt = q.options[i];
      var isCorrectOpt = opt.letter === q.answer;
      var isSelectedOpt = answered && answerObj.selected === opt.letter;

      var cls = 'opt-btn';
      if (answered) {
        if (isCorrectOpt) cls += ' is-correct';
        else if (isSelectedOpt && !answerObj.isCorrect) cls += ' is-wrong';
        else cls += ' is-dimmed';
      }

      var optContent = answered && isCorrectOpt ? opt.html : stripOptionHighlight(opt.html);

      optionsHtml +=
        '<button type="button" class="' + cls + '" data-letter="' + opt.letter + '"' + (answered ? ' disabled' : '') + '>' +
          '<span class="opt-letter">' + opt.letter + '</span>' +
          '<span class="opt-text">' + optContent + '</span>' +
        '</button>';
    }

    var hookHtml = '';
    if (answered && q.hook) {
      hookHtml =
        '<div class="mental-hook">' +
          '<span class="mental-hook-tag">مفتاح الحفظ</span>' +
          '<span>' + q.hook + '</span>' +
        '</div>';
    }

    var timerHtml = '';
    if (showTimer) {
      timerHtml =
        '<div class="silent-timer-bar" aria-hidden="true">' +
          '<div class="silent-timer-fill"></div>' +
        '</div>';
    }

    return (
      '<article class="q-card">' +
        '<div class="q-card-top">' +
          '<div class="q-meta-left">' +
            '<span class="source-pill">' + q.sourceLabel + ' · Q' + q.num + '</span>' +
            '<span class="q-counter" dir="ltr">' + (idx + 1) + ' / ' + total + '</span>' +
            (isSprint ? '<span class="sprint-pill">تحدي 15</span>' : '') +
          '</div>' +
          '<div class="q-meta-right">' +
            renderLeitnerDotsHtml(q.id) +
            '<button type="button" class="card-kw-btn ' + (state.highlight ? 'is-active' : '') + '" data-action="card-highlight" title="هايلايت (H)">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 11-6 6v3h9l3-3"></path><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"></path></svg>' +
              '<span>هايلايت</span>' +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div class="q-progress-track">' +
          '<div class="q-progress-fill" style="width:' + progressPct + '%"></div>' +
        '</div>' +

        '<div class="question-text" dir="ltr">' + q.qHtml + '</div>' +
        (q.diagram ? '<div class="q-diagram-wrap" dir="ltr">' + q.diagram + '</div>' : '') +

        '<div class="options-wrap ' + (shouldBlur ? 'is-blurred' : '') + '">' +
          (shouldBlur
            ? '<div class="blur-overlay" role="button" tabindex="0" data-action="reveal-options">' +
                '<div class="blur-overlay-pill">' +
                  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>' +
                  '<span>تذكّر الإجابة ثم اضغط لكشف الخيارات</span>' +
                '</div>' +
              '</div>'
            : '') +
          '<div class="options-list" dir="ltr">' + optionsHtml + '</div>' +
        '</div>' +

        hookHtml +

        '<div class="q-nav">' +
          '<button type="button" class="nav-btn" data-action="prev"' + (idx <= 0 ? ' disabled' : '') + '>' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>' +
            '<span>السابق</span>' +
          '</button>' +

          '<button type="button" class="nav-btn nav-btn-primary" data-action="next"' + (!isSprint && idx >= total - 1 ? ' disabled' : '') + '>' +
            '<span>' + (isSprint && idx >= total - 1 ? 'إنهاء التحدي' : 'التالي') + '</span>' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>' +
          '</button>' +
        '</div>' +

        timerHtml +
      '</article>'
    );
  }

  /* ------------------------------------------------------------------------
     Tab 1: Bank & Micro-Sprint Stage
     ------------------------------------------------------------------------ */

  function renderBankStage() {
    var stage = document.getElementById('bank-stage');
    if (!stage) return;

    if (state.sprintActive && state.sprintFinished) {
      renderSprintSummary(stage);
      return;
    }

    var queue = state.sprintActive ? state.sprintQueue : state.bankQueue;
    var idx = state.sprintActive ? state.sprintIndex : state.bankIndex;
    var stepAnswers = state.sprintActive ? state.sprintStepAnswers : state.bankStepAnswers;

    if (!queue.length) {
      stage.innerHTML = '<div class="empty-card"><h3 class="summary-title">لا توجد أسئلة مطابقة</h3></div>';
      return;
    }

    if (idx >= queue.length) idx = queue.length - 1;
    var q = QUESTION_MAP[queue[idx]];
    var ans = stepAnswers[idx];

    stage.innerHTML = renderQuestionCard({
      question: q,
      index: idx,
      total: queue.length,
      answerObj: ans,
      isSprint: state.sprintActive,
      showTimer: state.autoTimerTarget === 'bank' && state.autoTimerId !== null
    });

    bindCardEvents(stage, 'bank');
  }

  function renderSprintSummary(stage) {
    var total = state.sprintQueue.length || 15;
    var sprintCorrect = 0;
    for (var i = 0; i < total; i++) {
      if (state.sprintStepAnswers[i] && state.sprintStepAnswers[i].isCorrect) {
        sprintCorrect += 1;
      }
    }
    var sprintAccuracy = (sprintCorrect / total) * 100;

    var bankCorrectCount = 0;
    var historyKeys = Object.keys(state.bankHistory);
    for (var h = 0; h < historyKeys.length; h++) {
      if (state.bankHistory[historyKeys[h]].isCorrect) bankCorrectCount += 1;
    }
    var bankMasteryPct = QUESTIONS.length > 0 ? (bankCorrectCount / QUESTIONS.length) * 100 : 0;
    var mistakePenalty = Math.min(25, getPriorityMistakeIds().length * 1.5);
    var readiness = Math.max(
      0,
      Math.min(100, Math.round(sprintAccuracy * 0.72 + bankMasteryPct * 0.28 - mistakePenalty * 0.35))
    );

    stage.innerHTML =
      '<div class="summary-card">' +
        '<div class="readiness-ring">' +
          '<div class="readiness-val" dir="ltr">' + readiness + '%</div>' +
          '<div class="readiness-lbl">الجاهزية</div>' +
        '</div>' +
        '<h2 class="summary-title">اكتمل تحدي 15 سؤال</h2>' +
        '<p class="summary-sub">تم ترتيب الأسئلة وفق أولوية الأخطاء وتثبيت الذاكرة السريعة.</p>' +
        '<div class="summary-metrics">' +
          '<div class="metric-box"><div class="metric-num score-ok" dir="ltr">' + sprintCorrect + ' / ' + total + '</div><div class="metric-lbl">نتيجة الجولة</div></div>' +
          '<div class="metric-box"><div class="metric-num" dir="ltr">' + Math.round(sprintAccuracy) + '%</div><div class="metric-lbl">الدقة</div></div>' +
          '<div class="metric-box"><div class="metric-num score-bad" dir="ltr">' + getPriorityMistakeIds().length + '</div><div class="metric-lbl">متبقي في أخطائي</div></div>' +
        '</div>' +
        '<div class="summary-actions">' +
          '<button type="button" id="sprint-again-btn" class="primary-btn">جولة 15 جديدة</button>' +
          '<button type="button" id="sprint-back-btn" class="ctrl-btn">العودة لبنك الأسئلة</button>' +
        '</div>' +
      '</div>';

    var againBtn = document.getElementById('sprint-again-btn');
    if (againBtn) againBtn.addEventListener('click', startSprint);
    var backBtn = document.getElementById('sprint-back-btn');
    if (backBtn) backBtn.addEventListener('click', exitSprint);
  }

  /* ------------------------------------------------------------------------
     Tab 2: Mistakes Engine Stage
     ------------------------------------------------------------------------ */

  function renderMistakesTab() {
    var statsEl = document.getElementById('mistakes-stats');
    var stageEl = document.getElementById('mistakes-stage');
    var clearBtn = document.getElementById('clear-mistakes-btn');
    var drillBtn = document.getElementById('mode-drill-btn');
    var listBtn = document.getElementById('mode-list-btn');
    if (!statsEl || !stageEl) return;

    if (drillBtn) drillBtn.classList.toggle('is-active', state.mistakesMode === 'drill');
    if (listBtn) listBtn.classList.toggle('is-active', state.mistakesMode === 'list');

    var ids = getPriorityMistakeIds();
    if (clearBtn) clearBtn.hidden = ids.length === 0;

    var s1 = 0, s2 = 0, s3 = 0;
    for (var i = 0; i < ids.length; i++) {
      var st = state.mistakes[ids[i]].stage || 1;
      if (st === 1) s1 += 1;
      else if (st === 2) s2 += 1;
      else s3 += 1;
    }

    statsEl.innerHTML =
      '<div class="stat-tile"><div class="stat-tile-val" dir="ltr">' + ids.length + '</div><div class="stat-tile-lbl">إجمالي الأخطاء النشطة</div></div>' +
      '<div class="stat-tile"><div class="stat-tile-val score-bad" dir="ltr">' + s1 + '</div><div class="stat-tile-lbl">المستوى 1 (حرج · بعد 3 أسئلة)</div></div>' +
      '<div class="stat-tile"><div class="stat-tile-val" style="color:var(--amber)" dir="ltr">' + s2 + '</div><div class="stat-tile-lbl">المستوى 2 (متوسط · بعد 7 أسئلة)</div></div>' +
      '<div class="stat-tile"><div class="stat-tile-val score-ok" dir="ltr">' + s3 + '</div><div class="stat-tile-lbl">المستوى 3 (آخر تثبيت للخروج)</div></div>';

    if (ids.length === 0) {
      stageEl.innerHTML =
        '<div class="empty-card">' +
          '<h2 class="summary-title">سجل أخطائي نظيف تماماً</h2>' +
          '<p class="summary-sub">أي سؤال تخطئ فيه في البنك أو التحدي يُحفظ هنا تلقائياً بصمت، ولا يخرج إلا بعد 3 إجابات صحيحة متتالية.</p>' +
          '<button type="button" id="go-bank-btn" class="primary-btn">الانتقال إلى بنك الأسئلة</button>' +
        '</div>';
      var goBank = document.getElementById('go-bank-btn');
      if (goBank) {
        goBank.addEventListener('click', function () {
          switchTab('bank');
        });
      }
      return;
    }

    if (state.mistakesMode === 'list') {
      var listHtml = '<div class="mistakes-list">';
      for (var j = 0; j < ids.length; j++) {
        var q = QUESTION_MAP[ids[j]];
        var entry = state.mistakes[ids[j]];
        var ansOpt = q.options.filter(function (o) { return o.letter === q.answer; })[0];
        listHtml +=
          '<article class="mistake-item">' +
            '<div class="mistake-item-head">' +
              '<span class="source-pill">' + q.sourceLabel + ' · Q' + q.num + ' · أخطاء: ' + (entry.wrongCount || 1) + '</span>' +
              renderLeitnerDotsHtml(q.id) +
            '</div>' +
            '<div class="mistake-item-q" dir="ltr">' + q.qHtml + '</div>' +
            '<div class="mistake-item-ans" dir="ltr">' + q.answer + ') ' + (ansOpt ? ansOpt.html : '') + '</div>' +
            '<div class="mental-hook"><span class="mental-hook-tag">مفتاح الحفظ</span><span>' + q.hook + '</span></div>' +
          '</article>';
      }
      listHtml += '</div>';
      stageEl.innerHTML = listHtml;
      return;
    }

    // Drill mode
    if (state.mistakesQueue.length === 0) {
      rebuildMistakesQueue();
    }
    if (state.mistakesIndex >= state.mistakesQueue.length) {
      state.mistakesQueue = getPriorityMistakeIds();
      state.mistakesIndex = 0;
      state.mistakesStepAnswers = {};
    }

    var activeId = state.mistakesQueue[state.mistakesIndex];
    var activeQ = QUESTION_MAP[activeId];
    if (!activeQ) {
      rebuildMistakesQueue();
      activeId = state.mistakesQueue[0];
      activeQ = QUESTION_MAP[activeId];
    }

    stageEl.innerHTML = renderQuestionCard({
      question: activeQ,
      index: state.mistakesIndex,
      total: state.mistakesQueue.length,
      answerObj: state.mistakesStepAnswers[state.mistakesIndex],
      isSprint: false,
      showTimer: state.autoTimerTarget === 'mistakes' && state.autoTimerId !== null
    });

    bindCardEvents(stageEl, 'mistakes');
  }

  /* ------------------------------------------------------------------------
     Card Interaction Handlers (Answer, Reveal, Nav, Highlight)
     ------------------------------------------------------------------------ */

  function handleOptionSelect(letter, target) {
    if (target === 'bank') {
      var queue = state.sprintActive ? state.sprintQueue : state.bankQueue;
      var idx = state.sprintActive ? state.sprintIndex : state.bankIndex;
      var stepAnswers = state.sprintActive ? state.sprintStepAnswers : state.bankStepAnswers;
      if (stepAnswers[idx]) return;

      var q = QUESTION_MAP[queue[idx]];
      if (!q) return;
      var isCorrect = letter === q.answer;
      stepAnswers[idx] = { selected: letter, isCorrect: isCorrect };
      state.bankHistory[q.id] = { selected: letter, isCorrect: isCorrect };

      recordAnswerOutcome(q.id, isCorrect, queue, idx, stepAnswers);
      if (isCorrect && (state.sprintActive || idx < queue.length - 1)) {
        startAutoAdvance('bank');
      }
      renderControls();
      renderBankStage();
    } else if (target === 'mistakes') {
      var mIdx = state.mistakesIndex;
      if (state.mistakesStepAnswers[mIdx]) return;
      var mId = state.mistakesQueue[mIdx];
      var mQ = QUESTION_MAP[mId];
      if (!mQ) return;

      var mCorrect = letter === mQ.answer;
      state.mistakesStepAnswers[mIdx] = { selected: letter, isCorrect: mCorrect };
      state.bankHistory[mQ.id] = { selected: letter, isCorrect: mCorrect };

      recordAnswerOutcome(mQ.id, mCorrect, state.mistakesQueue, mIdx, state.mistakesStepAnswers);
      if (mCorrect && getPriorityMistakeIds().length > 0) {
        startAutoAdvance('mistakes');
      }
      renderMistakesTab();
    }
  }

  function goNextBank(fromTimer) {
    if (!fromTimer) clearAutoAdvance();
    var queue = state.sprintActive ? state.sprintQueue : state.bankQueue;
    var idx = state.sprintActive ? state.sprintIndex : state.bankIndex;

    if (state.sprintActive) {
      if (idx >= queue.length - 1) {
        state.sprintFinished = true;
        renderBankStage();
        return;
      }
      state.sprintIndex += 1;
    } else {
      if (idx >= queue.length - 1) return;
      state.bankIndex += 1;
    }

    state.cardRevealed = !state.blurOptions;
    renderBankStage();
  }

  function goPrevBank() {
    clearAutoAdvance();
    if (state.sprintActive) {
      if (state.sprintIndex <= 0) return;
      state.sprintIndex -= 1;
    } else {
      if (state.bankIndex <= 0) return;
      state.bankIndex -= 1;
    }
    state.cardRevealed = !state.blurOptions;
    renderBankStage();
  }

  function goNextMistake(fromTimer) {
    if (!fromTimer) clearAutoAdvance();
    if (state.mistakesIndex < state.mistakesQueue.length - 1) {
      state.mistakesIndex += 1;
    } else {
      var remaining = getPriorityMistakeIds();
      if (remaining.length === 0) {
        renderMistakesTab();
        return;
      }
      state.mistakesQueue = remaining;
      state.mistakesIndex = 0;
      state.mistakesStepAnswers = {};
    }
    state.cardRevealed = !state.blurOptions;
    renderMistakesTab();
  }

  function goPrevMistake() {
    clearAutoAdvance();
    if (state.mistakesIndex <= 0) return;
    state.mistakesIndex -= 1;
    state.cardRevealed = !state.blurOptions;
    renderMistakesTab();
  }

  function bindCardEvents(stageEl, target) {
    var optBtns = stageEl.querySelectorAll('.opt-btn');
    for (var i = 0; i < optBtns.length; i++) {
      optBtns[i].addEventListener('click', function () {
        var letter = this.getAttribute('data-letter');
        handleOptionSelect(letter, target);
      });
    }

    var revealEl = stageEl.querySelector('[data-action="reveal-options"]');
    if (revealEl) {
      revealEl.addEventListener('click', function () {
        state.cardRevealed = true;
        if (target === 'bank') renderBankStage();
        else renderMistakesTab();
      });
    }

    var kwBtn = stageEl.querySelector('[data-action="card-highlight"]');
    if (kwBtn) {
      kwBtn.addEventListener('click', toggleHighlight);
    }

    var nextBtn = stageEl.querySelector('[data-action="next"]');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (target === 'bank') goNextBank(false);
        else goNextMistake(false);
      });
    }

    var prevBtn = stageEl.querySelector('[data-action="prev"]');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (target === 'bank') goPrevBank();
        else goPrevMistake();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Global Toggles & Tab Switching
     ------------------------------------------------------------------------ */

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyThemeAndHighlightAttrs();
    saveStorage();
  }

  function toggleHighlight() {
    state.highlight = !state.highlight;
    applyThemeAndHighlightAttrs();
    saveStorage();
    renderControls();
    if (state.activeTab === 'bank') renderBankStage();
    else if (state.activeTab === 'mistakes') renderMistakesTab();
  }

  function toggleBlurOptions() {
    state.blurOptions = !state.blurOptions;
    state.cardRevealed = !state.blurOptions;
    saveStorage();
    renderControls();
    if (state.activeTab === 'bank') renderBankStage();
    else if (state.activeTab === 'mistakes') renderMistakesTab();
  }

  function switchTab(tabName) {
    clearAutoAdvance();
    state.activeTab = tabName;
    state.cardRevealed = !state.blurOptions;

    var tabBtns = document.querySelectorAll('.tab-btn');
    for (var i = 0; i < tabBtns.length; i++) {
      var btn = tabBtns[i];
      var isTarget = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('is-active', isTarget);
      btn.setAttribute('aria-selected', String(isTarget));
    }

    var bankPanel = document.getElementById('panel-bank');
    var mistakesPanel = document.getElementById('panel-mistakes');
    var essayPanel = document.getElementById('panel-essay');

    if (bankPanel) bankPanel.hidden = tabName !== 'bank';
    if (mistakesPanel) mistakesPanel.hidden = tabName !== 'mistakes';
    if (essayPanel) essayPanel.hidden = tabName !== 'essay';

    if (tabName === 'bank') {
      renderAll();
    } else if (tabName === 'mistakes') {
      rebuildMistakesQueue();
      renderMistakesTab();
    } else if (tabName === 'essay') {
      var essayStage = document.getElementById('essay-stage');
      if (global.PHY211_ESSAY && essayStage) {
        global.PHY211_ESSAY.render(essayStage);
      }
    }
  }

  function renderAll() {
    applyThemeAndHighlightAttrs();
    updateMistakesBadge();
    renderAlgoWidget();
    renderControls();
    if (state.activeTab === 'bank') {
      renderBankStage();
    } else if (state.activeTab === 'mistakes') {
      renderMistakesTab();
    } else if (state.activeTab === 'essay') {
      var essayStage = document.getElementById('essay-stage');
      if (global.PHY211_ESSAY && essayStage) {
        global.PHY211_ESSAY.render(essayStage);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Keyboard Shortcuts (Desktop)
     ------------------------------------------------------------------------ */

  function onKeyDown(e) {
    var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    var key = e.key;
    var lower = key.toLowerCase();

    if (lower === 't') {
      e.preventDefault();
      toggleTheme();
      return;
    }

    if (state.activeTab === 'essay') return;
    if (state.activeTab === 'mistakes' && state.mistakesMode === 'list') return;
    if (state.activeTab === 'bank' && state.sprintActive && state.sprintFinished) return;

    if (lower === 'h') {
      e.preventDefault();
      toggleHighlight();
      return;
    }

    if (lower === 'b') {
      e.preventDefault();
      toggleBlurOptions();
      return;
    }

    var target = state.activeTab === 'bank' ? 'bank' : 'mistakes';
    var queue =
      target === 'bank'
        ? state.sprintActive
          ? state.sprintQueue
          : state.bankQueue
        : state.mistakesQueue;
    var idx =
      target === 'bank'
        ? state.sprintActive
          ? state.sprintIndex
          : state.bankIndex
        : state.mistakesIndex;
    var stepAnswers =
      target === 'bank'
        ? state.sprintActive
          ? state.sprintStepAnswers
          : state.bankStepAnswers
        : state.mistakesStepAnswers;

    var activeQ = queue[idx] ? QUESTION_MAP[queue[idx]] : null;
    if (!activeQ) return;

    var answered = Boolean(stepAnswers[idx]);
    var isBlurredNow = state.blurOptions && !answered && !state.cardRevealed;

    if (key >= '1' && key <= '6') {
      e.preventDefault();
      if (isBlurredNow) {
        state.cardRevealed = true;
        if (target === 'bank') renderBankStage();
        else renderMistakesTab();
        return;
      }
      var optIndex = parseInt(key, 10) - 1;
      if (activeQ.options[optIndex]) {
        handleOptionSelect(activeQ.options[optIndex].letter, target);
      }
      return;
    }

    if (key === ' ' || key === 'Enter') {
      e.preventDefault();
      if (isBlurredNow) {
        state.cardRevealed = true;
        if (target === 'bank') renderBankStage();
        else renderMistakesTab();
        return;
      }
      if (target === 'bank') goNextBank(false);
      else goNextMistake(false);
      return;
    }

    if (key === 'Backspace' || key === 'ArrowLeft') {
      e.preventDefault();
      if (target === 'bank') goPrevBank();
      else goPrevMistake();
    }
  }

  /* ------------------------------------------------------------------------
     Init & Event Wiring
     ------------------------------------------------------------------------ */

  function init() {
    loadStorage();
    applyThemeAndHighlightAttrs();
    rebuildBankQueue();

    var tabBtns = document.querySelectorAll('.tab-btn');
    for (var i = 0; i < tabBtns.length; i++) {
      tabBtns[i].addEventListener('click', function () {
        switchTab(this.getAttribute('data-tab'));
      });
    }

    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    var algoBtn = document.getElementById('algo-toggle');
    if (algoBtn) {
      algoBtn.addEventListener('click', function () {
        state.algoOpen = !state.algoOpen;
        renderAlgoWidget();
      });
    }

    var hlBtn = document.getElementById('highlight-toggle');
    if (hlBtn) hlBtn.addEventListener('click', toggleHighlight);

    var blurBtn = document.getElementById('blur-toggle');
    if (blurBtn) blurBtn.addEventListener('click', toggleBlurOptions);

    var sprintBtn = document.getElementById('sprint-toggle');
    if (sprintBtn) {
      sprintBtn.addEventListener('click', function () {
        if (state.sprintActive) exitSprint();
        else startSprint();
      });
    }

    var shuffleBtn = document.getElementById('shuffle-toggle');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', function () {
        state.shuffle = !state.shuffle;
        state.sprintActive = false;
        state.sprintFinished = false;
        saveStorage();
        rebuildBankQueue();
        renderAll();
      });
    }

    var resetBtn = document.getElementById('reset-bank-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        clearAutoAdvance();
        state.sprintActive = false;
        state.sprintFinished = false;
        state.bankHistory = {};
        saveStorage();
        rebuildBankQueue();
        renderAll();
      });
    }

    var drillBtn = document.getElementById('mode-drill-btn');
    if (drillBtn) {
      drillBtn.addEventListener('click', function () {
        clearAutoAdvance();
        state.mistakesMode = 'drill';
        state.cardRevealed = !state.blurOptions;
        renderMistakesTab();
      });
    }

    var listBtn = document.getElementById('mode-list-btn');
    if (listBtn) {
      listBtn.addEventListener('click', function () {
        clearAutoAdvance();
        state.mistakesMode = 'list';
        renderMistakesTab();
      });
    }

    var clearMistakesBtn = document.getElementById('clear-mistakes-btn');
    if (clearMistakesBtn) {
      clearMistakesBtn.addEventListener('click', function () {
        clearAutoAdvance();
        state.mistakes = {};
        state.mistakesQueue = [];
        state.mistakesStepAnswers = {};
        saveStorage();
        updateMistakesBadge();
        renderMistakesTab();
      });
    }

    document.addEventListener('keydown', onKeyDown);
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
