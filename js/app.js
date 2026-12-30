/* ==========================================================================
   Physics II (PHY211) — Streamlined Quiz & Spaced-Repetition Mistakes Engine
   - All 112 questions in a single clean flow
   - Strict single-word yellow highlight toggle (default ON, shortcut H)
   - Silent 10s (10000ms) auto-advance progress bar on correct answer
   - Smart localStorage spaced-repetition Mistakes engine (3 consecutive right)
   - Desktop keyboard shortcuts: 1-6, Space/Enter, Backspace, H, T
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'phy211_minimal_v2';
  var LEGACY_KEY = 'phy211_bank_v1';
  var AUTO_ADVANCE_MS = 10000;
  var MASTERY_TARGET = 3;

  var QUESTIONS = global.PHY211_QUESTIONS || [];
  var QUESTION_MAP = {};
  for (var i = 0; i < QUESTIONS.length; i++) {
    QUESTION_MAP[QUESTIONS[i].id] = QUESTIONS[i];
  }

  var state = {
    theme: 'light',
    highlight: true,
    shuffle: false,
    activeTab: 'test', // 'test' | 'mistakes' | 'essay'

    // Persistent spaced-repetition mistakes map:
    // { [id]: { streak: 0|1|2, wrongCount: number, lastWrongAt: number } }
    mistakes: {},

    // Tab 1: Test session (all 112 questions)
    testQueue: [],
    testIndex: 0,
    testAnswers: {}, // { [stepIdx]: { selected, isCorrect, streakAfter, graduated } }

    // Tab 2: Mistakes spaced-repetition session
    mistakesQueue: [],
    mistakesIndex: 0,
    mistakesAnswers: {}, // { [stepIdx]: { selected, isCorrect, streakAfter, graduated } }

    // Silent auto-advance timer
    autoTimerId: null,
    autoTimerTarget: null // 'test' | 'mistakes'
  };

  /* ------------------------------------------------------------------------
     Storage & Preferences
     ------------------------------------------------------------------------ */

  function sanitizeMistakes(rawMap) {
    var clean = {};
    if (!rawMap || typeof rawMap !== 'object') return clean;
    var keys = Object.keys(rawMap);
    for (var k = 0; k < keys.length; k++) {
      var id = keys[k];
      if (!QUESTION_MAP[id]) continue;
      var entry = rawMap[id];
      if (!entry || typeof entry !== 'object') continue;
      var streak = Math.max(0, Math.min(MASTERY_TARGET - 1, Number(entry.streak) || 0));
      var wrongCount = Math.max(1, Number(entry.wrongCount) || 1);
      var lastWrongAt = Number(entry.lastWrongAt) || Date.now();
      clean[id] = {
        streak: streak,
        wrongCount: wrongCount,
        lastWrongAt: lastWrongAt
      };
    }
    return clean;
  }

  function loadStorage() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return;
      if (data.theme === 'dark' || data.theme === 'light') state.theme = data.theme;
      if (typeof data.highlight === 'boolean') state.highlight = data.highlight;
      if (typeof data.shuffle === 'boolean') state.shuffle = data.shuffle;
      if (data.mistakes) state.mistakes = sanitizeMistakes(data.mistakes);
    } catch (e) {}
  }

  function saveStorage() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme: state.theme,
          highlight: state.highlight,
          shuffle: state.shuffle,
          mistakes: state.mistakes
        })
      );
    } catch (e) {}
  }

  function applyRootAttributes() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('data-highlight', state.highlight ? 'on' : 'off');
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', state.theme === 'dark' ? '#000000' : '#FFFFFF');
    }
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

  /* ------------------------------------------------------------------------
     Silent 10s Auto-Advance Timer
     ------------------------------------------------------------------------ */

  function clearAutoAdvance() {
    if (state.autoTimerId !== null) {
      clearTimeout(state.autoTimerId);
      state.autoTimerId = null;
      state.autoTimerTarget = null;
    }
    var bar = document.querySelector('.silent-timer-bar');
    if (bar && bar.parentNode) {
      bar.parentNode.removeChild(bar);
    }
  }

  function startAutoAdvance(target) {
    clearAutoAdvance();
    state.autoTimerTarget = target;
    state.autoTimerId = setTimeout(function () {
      state.autoTimerId = null;
      state.autoTimerTarget = null;
      if (target === 'test' && state.activeTab === 'test') {
        goNextTest(true);
      } else if (target === 'mistakes' && state.activeTab === 'mistakes') {
        goNextMistake(true);
      }
    }, AUTO_ADVANCE_MS);
  }

  /* ------------------------------------------------------------------------
     Smart Spaced-Repetition Mistakes Engine
     - Sorted by priority: highest wrongCount first, then lowest streak,
       then most recently missed.
     - Re-inserts missed or in-progress questions at a smart interval within
       the mistakes session to reinforce memory.
     - Removes a question only after 3 consecutive correct answers.
     ------------------------------------------------------------------------ */

  function getPriorityMistakeIds() {
    var ids = Object.keys(state.mistakes).filter(function (id) {
      return Boolean(QUESTION_MAP[id]);
    });
    ids.sort(function (a, b) {
      var ma = state.mistakes[a];
      var mb = state.mistakes[b];
      if (mb.wrongCount !== ma.wrongCount) {
        return mb.wrongCount - ma.wrongCount;
      }
      if (ma.streak !== mb.streak) {
        return ma.streak - mb.streak;
      }
      return mb.lastWrongAt - ma.lastWrongAt;
    });
    return ids;
  }

  function removeFutureUnanswered(queue, currentIndex, answersMap, qId) {
    for (var k = queue.length - 1; k > currentIndex; k--) {
      if (queue[k] === qId && !answersMap[k]) {
        queue.splice(k, 1);
      }
    }
  }

  function scheduleReappearance(queue, currentIndex, answersMap, qId, gap) {
    removeFutureUnanswered(queue, currentIndex, answersMap, qId);
    var insertAt = Math.min(queue.length, currentIndex + 1 + gap);
    queue.splice(insertAt, 0, qId);
  }

  function updateMistakesBadge() {
    var badge = document.getElementById('mistakes-badge');
    if (!badge) return;
    var count = getPriorityMistakeIds().length;
    badge.textContent = String(count);
    badge.hidden = count === 0;
  }

  function recordOutcome(qId, isCorrect, isMistakesSession, currentIndex) {
    var streakAfter = 0;
    var graduated = false;

    if (!isCorrect) {
      var prev = state.mistakes[qId];
      state.mistakes[qId] = {
        streak: 0,
        wrongCount: (prev ? prev.wrongCount : 0) + 1,
        lastWrongAt: Date.now()
      };
      streakAfter = 0;

      if (isMistakesSession) {
        // Re-present missed question shortly inside the session (gap of 2)
        scheduleReappearance(state.mistakesQueue, currentIndex, state.mistakesAnswers, qId, 2);
      }
    } else if (state.mistakes[qId]) {
      var entry = state.mistakes[qId];
      var nextStreak = (entry.streak || 0) + 1;
      streakAfter = nextStreak;

      if (nextStreak >= MASTERY_TARGET) {
        delete state.mistakes[qId];
        graduated = true;
        if (isMistakesSession) {
          removeFutureUnanswered(state.mistakesQueue, currentIndex, state.mistakesAnswers, qId);
        }
      } else {
        entry.streak = nextStreak;
        if (isMistakesSession) {
          // Expanding spaced interval: 4 questions after 1st right, 6 after 2nd right
          var gap = nextStreak === 1 ? 4 : 6;
          scheduleReappearance(state.mistakesQueue, currentIndex, state.mistakesAnswers, qId, gap);
        }
      }
    }

    saveStorage();
    updateMistakesBadge();

    return {
      streakAfter: streakAfter,
      graduated: graduated
    };
  }

  /* ------------------------------------------------------------------------
     Queue Management
     ------------------------------------------------------------------------ */

  function rebuildTestQueue() {
    clearAutoAdvance();
    var ids = QUESTIONS.map(function (q) { return q.id; });
    if (state.shuffle) {
      ids = shuffleArray(ids);
    }
    state.testQueue = ids;
    state.testIndex = 0;
    state.testAnswers = {};
  }

  function rebuildMistakesQueue() {
    clearAutoAdvance();
    state.mistakesQueue = getPriorityMistakeIds();
    state.mistakesIndex = 0;
    state.mistakesAnswers = {};
  }

  /* ------------------------------------------------------------------------
     Toolbar & Card Rendering
     ------------------------------------------------------------------------ */

  function syncToolbarButtons() {
    var hlBtn = document.getElementById('highlight-toggle');
    if (hlBtn) {
      hlBtn.classList.toggle('is-active', state.highlight);
      hlBtn.setAttribute('aria-pressed', String(state.highlight));
    }

    var mHlBtn = document.getElementById('mistakes-highlight-toggle');
    if (mHlBtn) {
      mHlBtn.classList.toggle('is-active', state.highlight);
      mHlBtn.setAttribute('aria-pressed', String(state.highlight));
    }

    var shuffleBtn = document.getElementById('shuffle-toggle');
    if (shuffleBtn) {
      shuffleBtn.classList.toggle('is-active', state.shuffle);
      shuffleBtn.setAttribute('aria-pressed', String(state.shuffle));
    }
  }

  function renderMasteryDotsHtml(streak, graduated) {
    var dots = '';
    for (var d = 1; d <= MASTERY_TARGET; d++) {
      var cls = 'm-dot';
      if (graduated) {
        cls += ' is-graduated';
      } else if (d <= streak) {
        cls += ' is-filled';
      }
      dots += '<span class="' + cls + '" aria-hidden="true"></span>';
    }
    return '<div class="q-card-corner"><div class="mastery-dots" aria-hidden="true">' + dots + '</div></div>';
  }

  function renderQuestionCard(opts) {
    var q = opts.question;
    var index = opts.index;
    var total = opts.total;
    var answerObj = opts.answerObj;
    var showDots = opts.showDots;
    var dotsStreak = opts.dotsStreak || 0;
    var dotsGraduated = Boolean(opts.dotsGraduated);
    var showTimer = opts.showTimer;
    var canGoNext = opts.canGoNext;

    var answered = Boolean(answerObj);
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

      optionsHtml +=
        '<button type="button" class="' + cls + '" data-letter="' + opt.letter + '"' + (answered ? ' disabled' : '') + '>' +
          '<span class="opt-letter">' + opt.letter + '</span>' +
          '<span class="opt-text">' + opt.html + '</span>' +
        '</button>';
    }

    var cornerHtml = showDots ? renderMasteryDotsHtml(dotsStreak, dotsGraduated) : '';
    var diagramHtml = q.diagram ? '<div class="q-diagram-wrap" dir="ltr">' + q.diagram + '</div>' : '';
    var timerHtml = showTimer
      ? '<div class="silent-timer-bar" aria-hidden="true"><div class="silent-timer-fill"></div></div>'
      : '';

    return (
      '<article class="q-card">' +
        cornerHtml +
        '<div class="question-text" dir="ltr">' + q.qHtml + '</div>' +
        diagramHtml +
        '<div class="options-list" dir="ltr">' + optionsHtml + '</div>' +
        '<div class="q-nav">' +
          '<button type="button" class="nav-btn" data-action="prev"' + (index <= 0 ? ' disabled' : '') + '>السابق</button>' +
          '<button type="button" class="nav-btn nav-btn-primary" data-action="next"' + (!canGoNext ? ' disabled' : '') + '>التالي</button>' +
        '</div>' +
        timerHtml +
      '</article>'
    );
  }

  function renderTestTab() {
    var stage = document.getElementById('test-stage');
    var counter = document.getElementById('test-counter');
    if (!stage) return;

    var total = state.testQueue.length;
    if (!total) {
      if (counter) counter.textContent = '0 / 0';
      stage.innerHTML = '';
      return;
    }

    if (state.testIndex >= total) state.testIndex = total - 1;
    var q = QUESTION_MAP[state.testQueue[state.testIndex]];
    var ans = state.testAnswers[state.testIndex];

    if (counter) {
      counter.textContent = (state.testIndex + 1) + ' / ' + total;
    }

    stage.innerHTML = renderQuestionCard({
      question: q,
      index: state.testIndex,
      total: total,
      answerObj: ans,
      showDots: false,
      showTimer: state.autoTimerTarget === 'test' && state.autoTimerId !== null,
      canGoNext: state.testIndex < total - 1
    });

    bindCardEvents(stage, 'test');
  }

  function renderMistakesTab() {
    var stage = document.getElementById('mistakes-stage');
    var toolbar = document.getElementById('mistakes-toolbar');
    var counter = document.getElementById('mistakes-counter');
    if (!stage) return;

    var remainingIds = getPriorityMistakeIds();
    var currentAns = state.mistakesAnswers[state.mistakesIndex];
    var showingGraduatedCard = Boolean(currentAns && currentAns.graduated && state.mistakesQueue[state.mistakesIndex]);

    if (remainingIds.length === 0 && !showingGraduatedCard) {
      if (toolbar) toolbar.hidden = true;
      stage.innerHTML =
        '<div class="empty-card">' +
          '<p class="empty-title">لا توجد أخطاء حالياً</p>' +
          '<button type="button" id="go-test-btn" class="nav-btn nav-btn-primary">العودة إلى Assignments</button>' +
        '</div>';
      var goTestBtn = document.getElementById('go-test-btn');
      if (goTestBtn) {
        goTestBtn.addEventListener('click', function () {
          switchTab('test');
        });
      }
      return;
    }

    if (state.mistakesQueue.length === 0) {
      rebuildMistakesQueue();
    }

    if (state.mistakesIndex >= state.mistakesQueue.length) {
      state.mistakesQueue = remainingIds;
      state.mistakesIndex = 0;
      state.mistakesAnswers = {};
    }

    var activeId = state.mistakesQueue[state.mistakesIndex];
    var activeQ = QUESTION_MAP[activeId];
    if (!activeQ) {
      rebuildMistakesQueue();
      renderMistakesTab();
      return;
    }

    if (toolbar) toolbar.hidden = false;
    if (counter) {
      counter.textContent = (state.mistakesIndex + 1) + ' / ' + state.mistakesQueue.length;
    }

    var ans = state.mistakesAnswers[state.mistakesIndex];
    var entry = state.mistakes[activeId];
    var dotsStreak = ans ? ans.streakAfter : (entry ? entry.streak : 0);
    var dotsGraduated = Boolean(ans && ans.graduated);
    var hasNext = state.mistakesIndex < state.mistakesQueue.length - 1 || remainingIds.length > 0 || dotsGraduated;

    stage.innerHTML = renderQuestionCard({
      question: activeQ,
      index: state.mistakesIndex,
      total: state.mistakesQueue.length,
      answerObj: ans,
      showDots: true,
      dotsStreak: dotsStreak,
      dotsGraduated: dotsGraduated,
      showTimer: state.autoTimerTarget === 'mistakes' && state.autoTimerId !== null,
      canGoNext: hasNext
    });

    bindCardEvents(stage, 'mistakes');
  }

  /* ------------------------------------------------------------------------
     Interactions (Select Option, Navigation)
     ------------------------------------------------------------------------ */

  function handleSelect(letter, target) {
    if (target === 'test') {
      var idx = state.testIndex;
      if (state.testAnswers[idx]) return;
      var qId = state.testQueue[idx];
      var q = QUESTION_MAP[qId];
      if (!q) return;

      var isCorrect = letter === q.answer;
      var outcome = recordOutcome(qId, isCorrect, false, idx);
      state.testAnswers[idx] = {
        selected: letter,
        isCorrect: isCorrect,
        streakAfter: outcome.streakAfter,
        graduated: outcome.graduated
      };

      if (isCorrect && idx < state.testQueue.length - 1) {
        startAutoAdvance('test');
      }
      renderTestTab();
    } else if (target === 'mistakes') {
      var mIdx = state.mistakesIndex;
      if (state.mistakesAnswers[mIdx]) return;
      var mId = state.mistakesQueue[mIdx];
      var mQ = QUESTION_MAP[mId];
      if (!mQ) return;

      var mCorrect = letter === mQ.answer;
      var mOutcome = recordOutcome(mId, mCorrect, true, mIdx);
      state.mistakesAnswers[mIdx] = {
        selected: letter,
        isCorrect: mCorrect,
        streakAfter: mOutcome.streakAfter,
        graduated: mOutcome.graduated
      };

      if (mCorrect) {
        startAutoAdvance('mistakes');
      }
      renderMistakesTab();
    }
  }

  function goNextTest(fromTimer) {
    if (!fromTimer) clearAutoAdvance();
    if (state.testIndex >= state.testQueue.length - 1) return;
    state.testIndex += 1;
    renderTestTab();
  }

  function goPrevTest() {
    clearAutoAdvance();
    if (state.testIndex <= 0) return;
    state.testIndex -= 1;
    renderTestTab();
  }

  function goNextMistake(fromTimer) {
    if (!fromTimer) clearAutoAdvance();
    var remaining = getPriorityMistakeIds();

    if (state.mistakesIndex < state.mistakesQueue.length - 1) {
      state.mistakesIndex += 1;
      // Skip any entry that was already graduated earlier in this session
      while (
        state.mistakesIndex < state.mistakesQueue.length &&
        !state.mistakes[state.mistakesQueue[state.mistakesIndex]] &&
        !state.mistakesAnswers[state.mistakesIndex]
      ) {
        state.mistakesIndex += 1;
      }
      if (state.mistakesIndex < state.mistakesQueue.length) {
        renderMistakesTab();
        return;
      }
    }

    if (remaining.length === 0) {
      state.mistakesQueue = [];
      state.mistakesIndex = 0;
      state.mistakesAnswers = {};
      renderMistakesTab();
      return;
    }

    // Start a fresh priority pass for remaining mistakes
    state.mistakesQueue = remaining;
    state.mistakesIndex = 0;
    state.mistakesAnswers = {};
    renderMistakesTab();
  }

  function goPrevMistake() {
    clearAutoAdvance();
    if (state.mistakesIndex <= 0) return;
    state.mistakesIndex -= 1;
    renderMistakesTab();
  }

  function bindCardEvents(stage, target) {
    var optBtns = stage.querySelectorAll('.opt-btn');
    for (var i = 0; i < optBtns.length; i++) {
      optBtns[i].addEventListener('click', function () {
        handleSelect(this.getAttribute('data-letter'), target);
      });
    }

    var prevBtn = stage.querySelector('[data-action="prev"]');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (target === 'test') goPrevTest();
        else goPrevMistake();
      });
    }

    var nextBtn = stage.querySelector('[data-action="next"]');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (target === 'test') goNextTest(false);
        else goNextMistake(false);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Global Toggles & Tabs
     ------------------------------------------------------------------------ */

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyRootAttributes();
    saveStorage();
  }

  function toggleHighlight() {
    state.highlight = !state.highlight;
    applyRootAttributes();
    syncToolbarButtons();
    saveStorage();
  }

  function toggleShuffle() {
    state.shuffle = !state.shuffle;
    saveStorage();
    syncToolbarButtons();
    rebuildTestQueue();
    renderTestTab();
  }

  function resetTest() {
    rebuildTestQueue();
    renderTestTab();
  }

  function clearMistakes() {
    clearAutoAdvance();
    state.mistakes = {};
    state.mistakesQueue = [];
    state.mistakesIndex = 0;
    state.mistakesAnswers = {};
    saveStorage();
    updateMistakesBadge();
    renderMistakesTab();
  }

  function switchTab(tabName) {
    if (state.activeTab === tabName) return;
    clearAutoAdvance();
    state.activeTab = tabName;

    var tabBtns = document.querySelectorAll('.seg-btn');
    for (var i = 0; i < tabBtns.length; i++) {
      var btn = tabBtns[i];
      var isTarget = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('is-active', isTarget);
      btn.setAttribute('aria-selected', String(isTarget));
    }

    var testPanel = document.getElementById('panel-test');
    var mistakesPanel = document.getElementById('panel-mistakes');
    var essayPanel = document.getElementById('panel-essay');

    if (testPanel) testPanel.hidden = tabName !== 'test';
    if (mistakesPanel) mistakesPanel.hidden = tabName !== 'mistakes';
    if (essayPanel) essayPanel.hidden = tabName !== 'essay';

    if (tabName === 'test') {
      renderTestTab();
    } else if (tabName === 'mistakes') {
      rebuildMistakesQueue();
      renderMistakesTab();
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

    if (lower === 'h') {
      e.preventDefault();
      toggleHighlight();
      return;
    }

    if (state.activeTab === 'essay') return;

    var isTest = state.activeTab === 'test';
    var queue = isTest ? state.testQueue : state.mistakesQueue;
    var idx = isTest ? state.testIndex : state.mistakesIndex;
    var activeQ = queue[idx] ? QUESTION_MAP[queue[idx]] : null;
    if (!activeQ) return;

    if (key >= '1' && key <= '6') {
      e.preventDefault();
      var optIndex = parseInt(key, 10) - 1;
      if (activeQ.options[optIndex]) {
        handleSelect(activeQ.options[optIndex].letter, isTest ? 'test' : 'mistakes');
      }
      return;
    }

    if (key === ' ' || key === 'Enter') {
      e.preventDefault();
      if (isTest) goNextTest(false);
      else goNextMistake(false);
      return;
    }

    if (key === 'Backspace') {
      e.preventDefault();
      if (isTest) goPrevTest();
      else goPrevMistake();
    }
  }

  /* ------------------------------------------------------------------------
     Initialization
     ------------------------------------------------------------------------ */

  function init() {
    loadStorage();
    applyRootAttributes();
    rebuildTestQueue();
    syncToolbarButtons();
    updateMistakesBadge();
    renderTestTab();

    var tabBtns = document.querySelectorAll('.seg-btn');
    for (var i = 0; i < tabBtns.length; i++) {
      tabBtns[i].addEventListener('click', function () {
        switchTab(this.getAttribute('data-tab'));
      });
    }

    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    var hlBtn = document.getElementById('highlight-toggle');
    if (hlBtn) hlBtn.addEventListener('click', toggleHighlight);

    var mHlBtn = document.getElementById('mistakes-highlight-toggle');
    if (mHlBtn) mHlBtn.addEventListener('click', toggleHighlight);

    var shuffleBtn = document.getElementById('shuffle-toggle');
    if (shuffleBtn) shuffleBtn.addEventListener('click', toggleShuffle);

    var resetBtn = document.getElementById('reset-test-btn');
    if (resetBtn) resetBtn.addEventListener('click', resetTest);

    var clearBtn = document.getElementById('clear-mistakes-btn');
    if (clearBtn) clearBtn.addEventListener('click', clearMistakes);

    document.addEventListener('keydown', onKeyDown);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
