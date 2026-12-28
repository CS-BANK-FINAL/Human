/* ==========================================================================
   Application Engine — Introduction to Law & Human Rights (NMU)
   - Dynamic Answer Pattern Algorithm Bar («خوارزمية الإجابات»)
   - Fast Memorization Test Bank (120 Qs, Filter, Shuffle, Score)
   - 10-Second Auto-Vanishing Arabic Translation Engine
   - Ultra-Smart Adaptive Mistake Mastery System (Worst-First + Re-Queue + 2x Rule)
   - Laptop Keyboard-First Controller
   ========================================================================== */

(function () {
  'use strict';

  var ALL_QUESTIONS = Array.isArray(window.HR_QUESTIONS) ? window.HR_QUESTIONS : [];
  var QUESTION_MAP = {};
  for (var i = 0; i < ALL_QUESTIONS.length; i++) {
    QUESTION_MAP[ALL_QUESTIONS[i].id] = ALL_QUESTIONS[i];
  }

  var Store = window.HRStore;

  /* ---------------------------- App State ---------------------------- */
  var state = {
    activeTab: 'bank',           // 'bank' | 'mistakes'
    algoOpen: false,

    // Test Bank state
    bankFilter: 'all',           // 'all' | 'mcq' | 'tf'
    bankShuffled: false,
    bankQueue: [],
    bankIndex: 0,
    bankAnswers: {},             // { [questionId]: { selected, isCorrect } }

    // Mistakes Engine state
    mistakesMode: 'drill',       // 'drill' | 'list'
    drillQueue: [],              // Array of question IDs
    drillIndex: 0,
    drillCurrentResult: null,    // { selected, isCorrect, streakAfter, justMastered, requeuedIn }
    drillHistory: []             // Array of { index, qid, result } for Backspace/ArrowLeft
  };

  // Single active 10-second translation timer
  var translationTimer = {
    timeoutId: null,
    fadeTimeoutId: null,
    intervalId: null,
    activeQuestionId: null,
    context: null,
    expiresAt: 0
  };

  /* ---------------------------- DOM Refs ---------------------------- */
  var dom = {
    tabBtnBank: document.getElementById('tab-btn-bank'),
    tabBtnMistakes: document.getElementById('tab-btn-mistakes'),
    panelBank: document.getElementById('panel-bank'),
    panelMistakes: document.getElementById('panel-mistakes'),
    mistakesBadge: document.getElementById('mistakes-badge'),
    themeToggle: document.getElementById('theme-toggle'),
    themeLabel: document.getElementById('theme-label'),

    algoCard: document.querySelector('.algo-card'),
    algoToggle: document.getElementById('algo-toggle'),
    algoSummaryPill: document.getElementById('algo-summary-pill'),
    algoDrawer: document.getElementById('algo-drawer'),

    filterPills: document.querySelectorAll('.filter-pill'),
    shuffleToggle: document.getElementById('shuffle-toggle'),
    shuffleLabel: document.getElementById('shuffle-label'),
    sessionScore: document.getElementById('session-score'),
    resetBankBtn: document.getElementById('reset-bank-btn'),
    bankStage: document.getElementById('bank-stage'),

    mistakesStats: document.getElementById('mistakes-stats'),
    modeDrillBtn: document.getElementById('mode-drill-btn'),
    modeListBtn: document.getElementById('mode-list-btn'),
    clearMistakesBtn: document.getElementById('clear-mistakes-btn'),
    mistakesStage: document.getElementById('mistakes-stage')
  };

  /* ---------------------------- Utilities ---------------------------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var idx = copy.length - 1; idx > 0; idx--) {
      var rand = Math.floor(Math.random() * (idx + 1));
      var tmp = copy[idx];
      copy[idx] = copy[rand];
      copy[rand] = tmp;
    }
    return copy;
  }

  function getOptionText(q, key) {
    for (var idx = 0; idx < q.options.length; idx++) {
      if (q.options[idx].key === key) {
        return q.options[idx].text;
      }
    }
    return key;
  }

  function formatCorrectLabel(q) {
    var txt = getOptionText(q, q.answer);
    if (q.type === 'mcq') {
      return q.answer.toUpperCase() + ') ' + txt;
    }
    return txt;
  }

  function svgCheck() {
    return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  }

  function svgX() {
    return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
  }

  function svgTranslate() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 8 6 6"></path><path d="m4 14 6-6 2-3"></path><path d="M2 5h12"></path><path d="M7 2h1"></path><path d="m22 22-5-10-5 10"></path><path d="M14 18h6"></path></svg>';
  }

  function svgClock() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>';
  }

  /* ---------------------------- Theme & Badges ---------------------------- */
  function updateThemeUI() {
    var theme = Store.getTheme();
    document.documentElement.setAttribute('data-theme', theme);
    if (dom.themeLabel) {
      dom.themeLabel.textContent = theme === 'dark' ? 'وضع أبيض' : 'وضع أسود';
    }
  }

  function updateMistakesBadge() {
    var count = Store.getActiveMistakes().length;
    dom.mistakesBadge.textContent = String(count);
    if (count > 0) {
      dom.mistakesBadge.classList.add('has-items');
    } else {
      dom.mistakesBadge.classList.remove('has-items');
    }
  }

  /* ---------------------------- Answer Pattern Algorithm ---------------------------- */
  function computeAlgorithmStats() {
    var mcqTotal = 0;
    var tfTotal = 0;
    var mcqCounts = { c: 0, b: 0, a: 0, d: 0 };
    var mcqExamples = { a: [], d: [] };
    var tfCounts = { true: 0, false: 0 };

    for (var idx = 0; idx < ALL_QUESTIONS.length; idx++) {
      var q = ALL_QUESTIONS[idx];
      if (q.type === 'mcq') {
        mcqTotal++;
        if (Object.prototype.hasOwnProperty.call(mcqCounts, q.answer)) {
          mcqCounts[q.answer]++;
        }
        if (q.answer === 'a' || q.answer === 'd') {
          mcqExamples[q.answer].push('Q' + q.num + ': ' + getOptionText(q, q.answer));
        }
      } else {
        tfTotal++;
        if (Object.prototype.hasOwnProperty.call(tfCounts, q.answer)) {
          tfCounts[q.answer]++;
        }
      }
    }

    var pct = function (count, total) {
      return total > 0 ? ((count / total) * 100).toFixed(1) : '0.0';
    };

    var cbCount = mcqCounts.c + mcqCounts.b;

    return {
      mcqTotal: mcqTotal,
      tfTotal: tfTotal,
      mcqCounts: mcqCounts,
      mcqExamples: mcqExamples,
      cbPct: pct(cbCount, mcqTotal),
      tfCounts: tfCounts,
      pct: pct
    };
  }

  function renderAlgorithmStats() {
    var stats = computeAlgorithmStats();
    dom.algoSummaryPill.textContent = stats.cbPct + '% من الاختياري C أو B';

    var mcqRows = [
      { key: 'c', label: 'C', tag: 'الأغلب!', cls: 'is-top', fillCls: '', count: stats.mcqCounts.c, note: '' },
      { key: 'b', label: 'B', tag: 'الثاني مباشرة!', cls: 'is-top', fillCls: 'is-secondary', count: stats.mcqCounts.b, note: '' },
      { key: 'a', label: 'A', tag: '', cls: '', fillCls: 'is-minor', count: stats.mcqCounts.a, note: stats.mcqExamples.a.join('، ') },
      { key: 'd', label: 'D', tag: '', cls: '', fillCls: 'is-minor', count: stats.mcqCounts.d, note: stats.mcqExamples.d.join('، ') }
    ];

    var mcqHtml = mcqRows.map(function (row) {
      var p = stats.pct(row.count, stats.mcqTotal);
      return (
        '<div class="algo-row">' +
          '<div class="algo-row-top">' +
            '<span class="algo-key-group">' +
              '<span class="algo-letter ' + row.cls + '">' + row.label + '</span>' +
              (row.tag ? '<span class="algo-tag">' + escapeHtml(row.tag) + '</span>' : '') +
              (row.note ? '<span class="algo-note" dir="ltr">' + escapeHtml(row.note) + '</span>' : '') +
            '</span>' +
            '<span class="algo-stat">' + p + '% <span>(' + row.count + ' سؤال)</span></span>' +
          '</div>' +
          '<div class="algo-track">' +
            '<div class="algo-fill ' + row.fillCls + '" style="width:' + p + '%"></div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var truePct = stats.pct(stats.tfCounts.true, stats.tfTotal);
    var falsePct = stats.pct(stats.tfCounts.false, stats.tfTotal);

    dom.algoDrawer.innerHTML =
      '<div class="algo-callout">' +
        '<span>قاعدة الحسم السريع: <strong>' + stats.cbPct + '% من أسئلة الاختيار إجابتها C أو B</strong></span>' +
        '<span class="algo-note">محسوبة لحظياً من ' + ALL_QUESTIONS.length + ' سؤال</span>' +
      '</div>' +
      '<div class="algo-grid">' +
        '<div class="algo-panel">' +
          '<h3 class="algo-panel-title"><span>توزيع الاختيار من متعدد</span><span>' + stats.mcqTotal + ' سؤال</span></h3>' +
          '<div class="algo-rows">' + mcqHtml + '</div>' +
        '</div>' +
        '<div class="algo-panel">' +
          '<h3 class="algo-panel-title"><span>توزيع الصح والخطأ</span><span>' + stats.tfTotal + ' سؤال</span></h3>' +
          '<div class="algo-rows">' +
            '<div class="algo-row">' +
              '<div class="algo-row-top">' +
                '<span class="algo-key-group">' +
                  '<span class="algo-letter is-top" style="min-width:44px">True</span>' +
                  '<span class="algo-tag">صح</span>' +
                '</span>' +
                '<span class="algo-stat">' + truePct + '% <span>(' + stats.tfCounts.true + ' سؤال)</span></span>' +
              '</div>' +
              '<div class="algo-track"><div class="algo-fill" style="width:' + truePct + '%"></div></div>' +
            '</div>' +
            '<div class="algo-row">' +
              '<div class="algo-row-top">' +
                '<span class="algo-key-group">' +
                  '<span class="algo-letter" style="min-width:44px">False</span>' +
                  '<span class="algo-note">خطأ</span>' +
                '</span>' +
                '<span class="algo-stat">' + falsePct + '% <span>(' + stats.tfCounts.false + ' سؤال)</span></span>' +
              '</div>' +
              '<div class="algo-track"><div class="algo-fill is-secondary" style="width:' + falsePct + '%"></div></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* ---------------------------- 10-Second Auto-Vanishing Translation ---------------------------- */
  function clearTranslationTimer() {
    if (translationTimer.timeoutId) {
      clearTimeout(translationTimer.timeoutId);
      translationTimer.timeoutId = null;
    }
    if (translationTimer.fadeTimeoutId) {
      clearTimeout(translationTimer.fadeTimeoutId);
      translationTimer.fadeTimeoutId = null;
    }
    if (translationTimer.intervalId) {
      clearInterval(translationTimer.intervalId);
      translationTimer.intervalId = null;
    }
    translationTimer.activeQuestionId = null;
    translationTimer.context = null;
    translationTimer.expiresAt = 0;

    var openBoxes = document.querySelectorAll('.translation-box');
    for (var idx = 0; idx < openBoxes.length; idx++) {
      openBoxes[idx].remove();
    }
  }

  function triggerTranslation(question, context) {
    if (!question) return;

    var stage = context === 'bank' ? dom.bankStage : dom.mistakesStage;
    var slot = stage.querySelector('[data-translation-slot="' + question.id + '"]');
    if (!slot) return;

    clearTranslationTimer();

    var DURATION_MS = 10000;
    var FADE_MS = 300;
    var expiresAt = Date.now() + DURATION_MS;

    translationTimer.activeQuestionId = question.id;
    translationTimer.context = context;
    translationTimer.expiresAt = expiresAt;

    var box = document.createElement('div');
    box.className = 'translation-box';
    box.setAttribute('dir', 'rtl');
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    box.innerHTML =
      '<div class="translation-head">' +
        '<span class="translation-label">' + svgClock() + '<span>ترجمة السؤال والإجابة الصحيحة</span></span>' +
        '<span class="translation-timer-pill" data-countdown>10 ث</span>' +
      '</div>' +
      '<p class="translation-text">' + escapeHtml(question.arTranslation) + '</p>' +
      '<div class="translation-bar-track"><div class="translation-bar-fill"></div></div>';

    slot.innerHTML = '';
    slot.appendChild(box);

    var bar = box.querySelector('.translation-bar-fill');
    var countdownEl = box.querySelector('[data-countdown]');

    // Trigger smooth 10s linear shrinking bar from 100% -> 0%
    if (bar) {
      bar.style.width = '100%';
      void bar.offsetWidth;
      bar.style.transition = 'width ' + DURATION_MS + 'ms linear';
      bar.style.width = '0%';
    }

    translationTimer.intervalId = setInterval(function () {
      var remainingMs = Math.max(0, translationTimer.expiresAt - Date.now());
      var secs = Math.ceil(remainingMs / 1000);
      if (countdownEl) {
        countdownEl.textContent = secs + ' ث';
      }
      if (remainingMs <= 0 && translationTimer.intervalId) {
        clearInterval(translationTimer.intervalId);
        translationTimer.intervalId = null;
      }
    }, 200);

    translationTimer.fadeTimeoutId = setTimeout(function () {
      if (box.parentNode) {
        box.classList.add('is-fading');
      }
    }, DURATION_MS - FADE_MS);

    translationTimer.timeoutId = setTimeout(function () {
      if (box.parentNode) {
        box.remove();
      }
      clearTranslationTimer();
    }, DURATION_MS);
  }

  /* ---------------------------- Shared Question Card Renderer ---------------------------- */
  function buildQuestionCardHtml(opts) {
    var q = opts.question;
    var index = opts.index;
    var total = opts.total;
    var answerRecord = opts.answerRecord; // null or { selected, isCorrect }
    var context = opts.context;           // 'bank' | 'mistakes'
    var mistakeMeta = opts.mistakeMeta;   // optional store record
    var extraFeedbackHtml = opts.extraFeedbackHtml || '';
    var showRemoveBtn = Boolean(opts.showRemoveBtn);
    var canGoPrev = Boolean(opts.canGoPrev);
    var nextLabel = opts.nextLabel || 'التالي';

    var progressPct = total > 0 ? Math.round(((index + 1) / total) * 100) : 0;
    var typeLabel = q.type === 'mcq' ? 'اختيار من متعدد' : 'صح وخطأ';
    var sourceCode = (q.type === 'mcq' ? 'MCQ #' : 'T/F #') + q.num;

    var badgesHtml =
      '<span class="badge badge-type">' + typeLabel + '</span>' +
      '<span class="badge badge-source" dir="ltr">' + sourceCode + '</span>';

    if (context === 'mistakes' && mistakeMeta) {
      badgesHtml += '<span class="badge badge-wrong">أخطأت ×' + mistakeMeta.wrongCount + '</span>';
      var streak = opts.displayStreak != null ? opts.displayStreak : (mistakeMeta.streak || 0);
      var masteryClass = streak >= 2 ? 'is-done' : (streak === 0 ? 'is-zero' : '');
      var masteryText = streak >= 2 ? 'إتقان: 2/2 ✓ تم الحفظ' : 'إتقان: ' + streak + '/2';
      badgesHtml += '<span class="badge badge-mastery ' + masteryClass + '">' + masteryText + '</span>';
    }

    var optionsHtml = q.options.map(function (opt, i) {
      var keyBadge = q.type === 'mcq' ? opt.key : (i === 0 ? 'T' : 'F');
      var classes = ['option-btn'];
      var statusIcon = '';

      if (answerRecord) {
        if (opt.key === q.answer) {
          classes.push('is-correct');
          statusIcon = '<span class="option-status-icon">' + svgCheck() + '</span>';
        } else if (opt.key === answerRecord.selected && !answerRecord.isCorrect) {
          classes.push('is-wrong');
          statusIcon = '<span class="option-status-icon">' + svgX() + '</span>';
        } else {
          classes.push('is-dimmed');
        }
      }

      return (
        '<button type="button" class="' + classes.join(' ') + '" data-option-key="' + opt.key + '" ' +
        (answerRecord ? 'disabled' : '') + '>' +
          '<span class="option-left">' +
            '<span class="option-key">' + keyBadge + '</span>' +
            '<span class="option-text">' + escapeHtml(opt.text) + '</span>' +
          '</span>' +
          (statusIcon || '<span class="option-shortcut keycap">' + (i + 1) + '</span>') +
        '</button>'
      );
    }).join('');

    var feedbackHtml = '';
    if (answerRecord) {
      var isCorrect = answerRecord.isCorrect;
      var bannerTitle = isCorrect
        ? 'إجابة صحيحة ✓'
        : 'إجابة خاطئة — الصحيح: <span dir="ltr">' + escapeHtml(formatCorrectLabel(q)) + '</span>';

      var translateBtn = '';
      if (!isCorrect) {
        translateBtn =
          '<button type="button" class="translate-trigger" data-translate-btn="' + q.id + '">' +
            svgTranslate() +
            '<span>ترجمة الإجابة الصحيحة (10 ثوانٍ)</span>' +
            '<kbd class="keycap">R</kbd>' +
          '</button>' +
          '<div data-translation-slot="' + q.id + '"></div>';
      }

      feedbackHtml =
        '<div class="feedback-row">' +
          '<div class="feedback-banner ' + (isCorrect ? 'is-correct' : 'is-wrong') + '">' +
            '<span>' + bannerTitle + '</span>' +
            extraFeedbackHtml +
          '</div>' +
          translateBtn +
        '</div>';
    }

    var removeBtnHtml = showRemoveBtn
      ? '<button type="button" class="remove-mistake-btn" data-remove-mistake="' + q.id + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path></svg>' +
          '<span>إزالة من الأخطاء</span>' +
        '</button>'
      : '';

    return (
      '<article class="q-card" data-question-id="' + q.id + '">' +
        '<div class="q-progress-track"><div class="q-progress-fill" style="width:' + progressPct + '%"></div></div>' +
        '<div class="q-meta-row">' +
          '<div class="q-badges">' + badgesHtml + '</div>' +
          '<div class="q-counter" dir="ltr"><strong>' + (index + 1) + '</strong> / ' + total + '</div>' +
        '</div>' +

        '<div class="q-english-wrap" dir="ltr">' +
          '<h2 class="q-stem">' + escapeHtml(q.question) + '</h2>' +
          '<div class="options-grid ' + (q.type === 'tf' ? 'is-tf' : '') + '">' +
            optionsHtml +
          '</div>' +
        '</div>' +

        feedbackHtml +

        '<div class="q-footer">' +
          '<div class="q-nav-group">' +
            '<button type="button" class="nav-btn" data-nav="prev" ' + (canGoPrev ? '' : 'disabled') + '>' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>' +
              '<span>السابق</span>' +
            '</button>' +
            '<button type="button" class="nav-btn nav-btn-primary" data-nav="next">' +
              '<span>' + escapeHtml(nextLabel) + '</span>' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>' +
            '</button>' +
          '</div>' +
          removeBtnHtml +
        '</div>' +
      '</article>'
    );
  }

  /* ---------------------------- TAB 1: Test Bank Engine ---------------------------- */
  function buildBankQueue() {
    var filtered = ALL_QUESTIONS.filter(function (q) {
      if (state.bankFilter === 'all') return true;
      return q.type === state.bankFilter;
    });
    state.bankQueue = state.bankShuffled ? shuffleArray(filtered) : filtered;
    state.bankIndex = 0;
  }

  function updateSessionScore() {
    var ok = 0;
    var bad = 0;
    for (var id in state.bankAnswers) {
      if (Object.prototype.hasOwnProperty.call(state.bankAnswers, id)) {
        if (state.bankAnswers[id].isCorrect) ok++;
        else bad++;
      }
    }
    dom.sessionScore.innerHTML =
      '<span class="score-ok">صح ' + ok + '</span>' +
      '<span class="score-sep">•</span>' +
      '<span class="score-bad">خطأ ' + bad + '</span>';
  }

  function renderBank() {
    updateSessionScore();

    if (state.bankQueue.length === 0) {
      dom.bankStage.innerHTML =
        '<div class="empty-card">' +
          '<h3 class="empty-title">لا توجد أسئلة</h3>' +
        '</div>';
      return;
    }

    var q = state.bankQueue[state.bankIndex];
    var ans = state.bankAnswers[q.id] || null;
    var extraFeedback = '';
    if (ans && !ans.isCorrect) {
      extraFeedback = '<span class="feedback-sub">أُضيف تلقائياً إلى «أخطائي»</span>';
    }

    dom.bankStage.innerHTML = buildQuestionCardHtml({
      question: q,
      index: state.bankIndex,
      total: state.bankQueue.length,
      answerRecord: ans,
      context: 'bank',
      extraFeedbackHtml: extraFeedback,
      canGoPrev: state.bankIndex > 0,
      nextLabel: state.bankIndex < state.bankQueue.length - 1 ? 'التالي' : 'البداية من جديد'
    });

    bindBankCardEvents(q);
  }

  function bindBankCardEvents(q) {
    var optBtns = dom.bankStage.querySelectorAll('[data-option-key]');
    for (var i = 0; i < optBtns.length; i++) {
      optBtns[i].addEventListener('click', function () {
        handleBankAnswer(q, this.getAttribute('data-option-key'));
      });
    }

    var translateBtn = dom.bankStage.querySelector('[data-translate-btn]');
    if (translateBtn) {
      translateBtn.addEventListener('click', function () {
        triggerTranslation(q, 'bank');
      });
    }

    var prevBtn = dom.bankStage.querySelector('[data-nav="prev"]');
    var nextBtn = dom.bankStage.querySelector('[data-nav="next"]');
    if (prevBtn) prevBtn.addEventListener('click', goBankPrev);
    if (nextBtn) nextBtn.addEventListener('click', goBankNext);
  }

  function handleBankAnswer(q, selectedKey) {
    if (state.bankAnswers[q.id]) return;

    var isCorrect = selectedKey === q.answer;
    state.bankAnswers[q.id] = { selected: selectedKey, isCorrect: isCorrect };

    if (!isCorrect) {
      Store.recordWrong(q.id);
      updateMistakesBadge();
    }

    renderBank();
  }

  function goBankNext() {
    clearTranslationTimer();
    if (state.bankQueue.length === 0) return;
    if (state.bankIndex < state.bankQueue.length - 1) {
      state.bankIndex++;
    } else {
      state.bankIndex = 0;
    }
    renderBank();
  }

  function goBankPrev() {
    clearTranslationTimer();
    if (state.bankIndex > 0) {
      state.bankIndex--;
      renderBank();
    }
  }

  /* ---------------------------- TAB 2: Adaptive Mistakes Engine ---------------------------- */
  function buildMistakeDrillQueue(startQuestionId) {
    var active = Store.getActiveMistakes();
    var ids = active.map(function (m) { return m.id; });

    if (startQuestionId) {
      var idx = ids.indexOf(startQuestionId);
      if (idx > 0) {
        ids.splice(idx, 1);
        ids.unshift(startQuestionId);
      }
    }

    state.drillQueue = ids;
    state.drillIndex = 0;
    state.drillCurrentResult = null;
    state.drillHistory = [];
  }

  function renderMistakesStats() {
    var active = Store.getActiveMistakes();
    var mastered = Store.getMasteredMistakes();
    var most = Store.getMostMissed();
    var mostQ = most ? QUESTION_MAP[most.id] : null;
    var mostActive = most && !most.mastered;

    dom.clearMistakesBtn.hidden = (active.length === 0 && mastered.length === 0);

    var mostCardContent = mostQ
      ? '<span class="stat-label">أكثر سؤال بيتكرر خطؤه</span>' +
        '<span class="stat-value-sm" dir="ltr">' + (mostQ.type === 'mcq' ? 'MCQ #' : 'T/F #') + mostQ.num + ' — ' + escapeHtml(mostQ.question) + '</span>' +
        '<span class="stat-meta">تكرر خطؤه ×' + most.wrongCount + (mostActive ? ' • اضغط للتدريب' : ' • تم إتقانه ✓') + '</span>'
      : '<span class="stat-label">أكثر سؤال بيتكرر خطؤه</span>' +
        '<span class="stat-value-sm">—</span>' +
        '<span class="stat-meta" style="color:var(--text-muted)">لا توجد أخطاء مسجلة بعد</span>';

    dom.mistakesStats.innerHTML =
      '<div class="stat-card">' +
        '<span class="stat-label">أخطاء نشطة</span>' +
        '<span class="stat-value is-crimson">' + active.length + '</span>' +
      '</div>' +
      '<div class="stat-card">' +
        '<span class="stat-label">تم إتقانها</span>' +
        '<span class="stat-value is-success">' + mastered.length + '</span>' +
      '</div>' +
      '<button type="button" class="stat-card" id="most-missed-btn" ' + (mostActive ? '' : 'disabled') + '>' +
        mostCardContent +
      '</button>';

    var mostBtn = document.getElementById('most-missed-btn');
    if (mostBtn && mostActive && mostQ) {
      mostBtn.addEventListener('click', function () {
        jumpToMistakeDrill(mostQ.id);
      });
    }
  }

  function renderMistakes() {
    updateMistakesBadge();
    renderMistakesStats();

    dom.modeDrillBtn.classList.toggle('is-active', state.mistakesMode === 'drill');
    dom.modeListBtn.classList.toggle('is-active', state.mistakesMode === 'list');

    if (state.mistakesMode === 'list') {
      renderMistakesList();
    } else {
      renderMistakesDrill();
    }
  }

  function renderMistakesDrill() {
    var active = Store.getActiveMistakes();

    // If no current result and queue empty/exhausted, rebuild or show celebratory empty state
    if (!state.drillCurrentResult && (state.drillQueue.length === 0 || state.drillIndex >= state.drillQueue.length)) {
      if (active.length === 0) {
        var masteredCount = Store.getMasteredMistakes().length;
        dom.mistakesStage.innerHTML =
          '<div class="empty-card">' +
            '<div class="empty-icon">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>' +
            '</div>' +
            '<h3 class="empty-title">' + (masteredCount > 0 ? 'ممتاز! أتقنت جميع أخطائك ✓' : 'سجل أخطائك نظيف تماماً') + '</h3>' +
            '<p class="empty-desc">' +
              (masteredCount > 0
                ? 'نجحت في إتقان ' + masteredCount + ' سؤال بقاعدة الإجابتين المتتاليتين الصحيحتين (2/2). استمر في المراجعة السريعة من بنك الأسئلة.'
                : 'أي سؤال تجاوبه خطأ في بنك الأسئلة سيظهر هنا تلقائياً مرتباً من الأكثر خطأً، ومع قاعدة الإتقان مرتين متتاليتين.') +
            '</p>' +
            '<button type="button" class="nav-btn nav-btn-primary" id="go-bank-from-empty">الانتقال إلى بنك الأسئلة</button>' +
          '</div>';
        var goBtn = document.getElementById('go-bank-from-empty');
        if (goBtn) {
          goBtn.addEventListener('click', function () {
            switchTab('bank');
          });
        }
        return;
      }

      buildMistakeDrillQueue();
    }

    var qid = state.drillQueue[state.drillIndex];
    var q = QUESTION_MAP[qid];
    if (!q) {
      buildMistakeDrillQueue();
      if (state.drillQueue.length === 0) {
        renderMistakesDrill();
        return;
      }
      qid = state.drillQueue[state.drillIndex];
      q = QUESTION_MAP[qid];
    }

    var meta = Store.getMistake(qid) || { id: qid, wrongCount: 1, streak: 0, mastered: false };
    var res = state.drillCurrentResult;
    var extraFeedback = '';

    if (res) {
      if (res.isCorrect) {
        if (res.justMastered) {
          extraFeedback = '<span class="feedback-sub">إتقان: 2/2 ✓ تم الحفظ والخروج من الأخطاء</span>';
        } else {
          extraFeedback = '<span class="feedback-sub">إتقان: ' + res.streakAfter + '/2 — إجابة صحيحة أخرى لإتقانه</span>';
        }
      } else {
        extraFeedback = '<span class="feedback-sub">أُعيد السؤال تلقائياً خلال ' + res.requeuedIn + ' أسئلة لتثبيت الإجابة</span>';
      }
    }

    var hasMore = state.drillIndex < state.drillQueue.length - 1 || Store.getActiveMistakes().length > 0;

    dom.mistakesStage.innerHTML = buildQuestionCardHtml({
      question: q,
      index: state.drillIndex,
      total: state.drillQueue.length,
      answerRecord: res,
      context: 'mistakes',
      mistakeMeta: meta,
      displayStreak: res ? res.streakAfter : meta.streak,
      extraFeedbackHtml: extraFeedback,
      showRemoveBtn: !meta.mastered,
      canGoPrev: state.drillHistory.length > 0,
      nextLabel: hasMore ? 'التالي' : 'إنهاء الجولة'
    });

    bindMistakeCardEvents(q);
  }

  function bindMistakeCardEvents(q) {
    var optBtns = dom.mistakesStage.querySelectorAll('[data-option-key]');
    for (var i = 0; i < optBtns.length; i++) {
      optBtns[i].addEventListener('click', function () {
        handleMistakeAnswer(q, this.getAttribute('data-option-key'));
      });
    }

    var translateBtn = dom.mistakesStage.querySelector('[data-translate-btn]');
    if (translateBtn) {
      translateBtn.addEventListener('click', function () {
        triggerTranslation(q, 'mistakes');
      });
    }

    var removeBtn = dom.mistakesStage.querySelector('[data-remove-mistake]');
    if (removeBtn) {
      removeBtn.addEventListener('click', function () {
        removeMistakeAndAdvance(q.id);
      });
    }

    var prevBtn = dom.mistakesStage.querySelector('[data-nav="prev"]');
    var nextBtn = dom.mistakesStage.querySelector('[data-nav="next"]');
    if (prevBtn) prevBtn.addEventListener('click', goMistakePrev);
    if (nextBtn) nextBtn.addEventListener('click', goMistakeNext);
  }

  function handleMistakeAnswer(q, selectedKey) {
    if (state.drillCurrentResult) return;

    var isCorrect = selectedKey === q.answer;
    var result;

    if (!isCorrect) {
      Store.recordWrong(q.id);

      // In-Session Re-Queue Loop: re-insert 2–3 slots ahead in current session
      var remaining = state.drillQueue.length - 1 - state.drillIndex;
      var insertAt;
      var slotsAhead;
      if (remaining >= 2) {
        insertAt = Math.min(state.drillIndex + 3, state.drillQueue.length);
        slotsAhead = insertAt - state.drillIndex;
      } else {
        insertAt = state.drillQueue.length;
        slotsAhead = Math.max(1, remaining + 1);
      }
      state.drillQueue.splice(insertAt, 0, q.id);

      result = {
        selected: selectedKey,
        isCorrect: false,
        streakAfter: 0,
        justMastered: false,
        requeuedIn: slotsAhead
      };
    } else {
      var outcome = Store.recordCorrectInMistakes(q.id);
      var streakAfter = outcome.record ? outcome.record.streak : 2;

      if (outcome.justMastered) {
        // Purge all future copies of this mastered question from current drill queue
        var head = state.drillQueue.slice(0, state.drillIndex + 1);
        var tail = state.drillQueue.slice(state.drillIndex + 1).filter(function (id) {
          return id !== q.id;
        });
        state.drillQueue = head.concat(tail);
      } else {
        // Ensure question appears again later in session to complete 2/2 streak
        var alreadyLater = state.drillQueue.slice(state.drillIndex + 1).indexOf(q.id) !== -1;
        if (!alreadyLater) {
          var pos = Math.min(state.drillIndex + 3, state.drillQueue.length);
          state.drillQueue.splice(pos, 0, q.id);
        }
      }

      result = {
        selected: selectedKey,
        isCorrect: true,
        streakAfter: streakAfter,
        justMastered: outcome.justMastered,
        requeuedIn: 0
      };
    }

    state.drillCurrentResult = result;
    renderMistakes();
  }

  function goMistakeNext() {
    clearTranslationTimer();
    if (state.drillQueue.length === 0) {
      renderMistakes();
      return;
    }

    // Save current step to history for Backspace/ArrowLeft review
    state.drillHistory.push({
      index: state.drillIndex,
      qid: state.drillQueue[state.drillIndex],
      result: state.drillCurrentResult
    });

    state.drillIndex++;
    state.drillCurrentResult = null;

    if (state.drillIndex >= state.drillQueue.length) {
      var active = Store.getActiveMistakes();
      if (active.length > 0) {
        buildMistakeDrillQueue();
      }
    }

    renderMistakes();
  }

  function goMistakePrev() {
    clearTranslationTimer();
    if (state.drillHistory.length === 0) return;

    var prev = state.drillHistory.pop();
    state.drillIndex = prev.index;
    if (state.drillQueue[state.drillIndex] !== prev.qid) {
      state.drillQueue.splice(state.drillIndex, 0, prev.qid);
    }
    state.drillCurrentResult = prev.result;
    renderMistakes();
  }

  function removeMistakeAndAdvance(qid) {
    clearTranslationTimer();
    Store.removeMistake(qid);

    state.drillQueue = state.drillQueue.filter(function (id) {
      return id !== qid;
    });
    state.drillHistory = state.drillHistory.filter(function (item) {
      return item.qid !== qid;
    });
    state.drillCurrentResult = null;

    if (state.drillIndex >= state.drillQueue.length) {
      state.drillIndex = Math.max(0, state.drillQueue.length - 1);
    }

    renderMistakes();
  }

  function jumpToMistakeDrill(qid) {
    clearTranslationTimer();
    state.mistakesMode = 'drill';
    buildMistakeDrillQueue(qid);
    renderMistakes();
  }

  function renderMistakesList() {
    var active = Store.getActiveMistakes();

    if (active.length === 0) {
      dom.mistakesStage.innerHTML =
        '<div class="empty-card">' +
          '<div class="empty-icon">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>' +
          '</div>' +
          '<h3 class="empty-title">لا توجد أخطاء نشطة حالياً</h3>' +
          '<p class="empty-desc">كل سؤال تجاوبه خطأ سيُحفظ هنا مع عدد مرات الخطأ والإجابة الصحيحة وترجمتها للمراجعة السريعة.</p>' +
        '</div>';
      return;
    }

    var rowsHtml = active.map(function (rec) {
      var q = QUESTION_MAP[rec.id];
      if (!q) return '';
      var sourceCode = (q.type === 'mcq' ? 'MCQ #' : 'T/F #') + q.num;
      var streak = rec.streak || 0;

      return (
        '<article class="mistake-row">' +
          '<div class="mistake-row-head">' +
            '<div class="q-badges">' +
              '<span class="badge badge-source" dir="ltr">' + sourceCode + '</span>' +
              '<span class="badge badge-wrong">أخطأت ×' + rec.wrongCount + '</span>' +
              '<span class="badge badge-mastery ' + (streak === 0 ? 'is-zero' : '') + '">إتقان: ' + streak + '/2</span>' +
            '</div>' +
            '<div class="mistake-row-actions">' +
              '<button type="button" class="mini-btn mini-btn-primary" data-drill-jump="' + q.id + '">تدرّب الآن</button>' +
              '<button type="button" class="mini-btn mini-btn-danger" data-list-remove="' + q.id + '">إزالة</button>' +
            '</div>' +
          '</div>' +
          '<p class="mistake-row-q" dir="ltr">' + escapeHtml(q.question) + '</p>' +
          '<div class="mistake-row-ans" dir="ltr">' + svgCheck() + '<span>' + escapeHtml(formatCorrectLabel(q)) + '</span></div>' +
          '<p class="mistake-row-ar">' + escapeHtml(q.arTranslation) + '</p>' +
        '</article>'
      );
    }).join('');

    dom.mistakesStage.innerHTML = '<div class="mistake-list">' + rowsHtml + '</div>';

    var jumpBtns = dom.mistakesStage.querySelectorAll('[data-drill-jump]');
    for (var i = 0; i < jumpBtns.length; i++) {
      jumpBtns[i].addEventListener('click', function () {
        jumpToMistakeDrill(this.getAttribute('data-drill-jump'));
      });
    }

    var rmBtns = dom.mistakesStage.querySelectorAll('[data-list-remove]');
    for (var j = 0; j < rmBtns.length; j++) {
      rmBtns[j].addEventListener('click', function () {
        Store.removeMistake(this.getAttribute('data-list-remove'));
        buildMistakeDrillQueue();
        renderMistakes();
      });
    }
  }

  /* ---------------------------- Navigation & Tabs ---------------------------- */
  function switchTab(tab) {
    if (tab !== 'bank' && tab !== 'mistakes') return;
    clearTranslationTimer();
    state.activeTab = tab;

    var isBank = tab === 'bank';
    dom.tabBtnBank.classList.toggle('is-active', isBank);
    dom.tabBtnBank.setAttribute('aria-selected', String(isBank));
    dom.panelBank.hidden = !isBank;

    dom.tabBtnMistakes.classList.toggle('is-active', !isBank);
    dom.tabBtnMistakes.setAttribute('aria-selected', String(!isBank));
    dom.panelMistakes.hidden = isBank;

    if (isBank) {
      renderBank();
    } else {
      buildMistakeDrillQueue();
      renderMistakes();
    }
  }

  /* ---------------------------- Global Keyboard Controller ---------------------------- */
  function handleKeydown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) {
      return;
    }

    // T -> Toggle Theme (works on Arabic & English keyboard layouts)
    if (e.code === 'KeyT' || e.key === 't' || e.key === 'T') {
      e.preventDefault();
      Store.toggleTheme();
      updateThemeUI();
      return;
    }

    var inBank = state.activeTab === 'bank';
    var inMistakeDrill = state.activeTab === 'mistakes' && state.mistakesMode === 'drill';
    if (!inBank && !inMistakeDrill) return;

    var currentQ = null;
    var currentAns = null;

    if (inBank) {
      currentQ = state.bankQueue[state.bankIndex] || null;
      currentAns = currentQ ? (state.bankAnswers[currentQ.id] || null) : null;
    } else if (inMistakeDrill) {
      var qid = state.drillQueue[state.drillIndex];
      currentQ = qid ? QUESTION_MAP[qid] : null;
      currentAns = state.drillCurrentResult;
    }

    // 1..4 -> Select option
    var digitMap = { '1': 0, '2': 1, '3': 2, '4': 3 };
    var optIndex = null;
    if (Object.prototype.hasOwnProperty.call(digitMap, e.key)) {
      optIndex = digitMap[e.key];
    } else if (e.code === 'Digit1' || e.code === 'Numpad1') optIndex = 0;
    else if (e.code === 'Digit2' || e.code === 'Numpad2') optIndex = 1;
    else if (e.code === 'Digit3' || e.code === 'Numpad3') optIndex = 2;
    else if (e.code === 'Digit4' || e.code === 'Numpad4') optIndex = 3;

    if (optIndex !== null && currentQ && !currentAns) {
      if (optIndex < currentQ.options.length) {
        e.preventDefault();
        var chosenKey = currentQ.options[optIndex].key;
        if (inBank) handleBankAnswer(currentQ, chosenKey);
        else handleMistakeAnswer(currentQ, chosenKey);
      }
      return;
    }

    // R -> 10-second Arabic translation (when current question is answered WRONG)
    if (e.code === 'KeyR' || e.key === 'r' || e.key === 'R') {
      if (currentQ && currentAns && !currentAns.isCorrect) {
        e.preventDefault();
        triggerTranslation(currentQ, inBank ? 'bank' : 'mistakes');
      }
      return;
    }

    // Space / Enter -> Next / Skip question
    if (e.code === 'Space' || e.key === 'Enter') {
      if (!currentQ) return;
      e.preventDefault();
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      if (inBank) goBankNext();
      else goMistakeNext();
      return;
    }

    // Backspace / ArrowLeft -> Previous question
    if (e.key === 'Backspace' || e.key === 'ArrowLeft') {
      e.preventDefault();
      if (inBank) goBankPrev();
      else goMistakePrev();
    }
  }

  /* ---------------------------- Event Wiring ---------------------------- */
  function bindStaticEvents() {
    dom.tabBtnBank.addEventListener('click', function () {
      switchTab('bank');
    });

    dom.tabBtnMistakes.addEventListener('click', function () {
      switchTab('mistakes');
    });

    dom.themeToggle.addEventListener('click', function () {
      Store.toggleTheme();
      updateThemeUI();
    });

    dom.algoToggle.addEventListener('click', function () {
      state.algoOpen = !state.algoOpen;
      dom.algoCard.classList.toggle('is-open', state.algoOpen);
      dom.algoToggle.setAttribute('aria-expanded', String(state.algoOpen));
      dom.algoDrawer.hidden = !state.algoOpen;
    });

    for (var i = 0; i < dom.filterPills.length; i++) {
      dom.filterPills[i].addEventListener('click', function () {
        var nextFilter = this.getAttribute('data-filter');
        if (nextFilter === state.bankFilter) return;
        clearTranslationTimer();
        state.bankFilter = nextFilter;

        for (var j = 0; j < dom.filterPills.length; j++) {
          dom.filterPills[j].classList.toggle(
            'is-active',
            dom.filterPills[j].getAttribute('data-filter') === nextFilter
          );
        }

        buildBankQueue();
        renderBank();
      });
    }

    dom.shuffleToggle.addEventListener('click', function () {
      clearTranslationTimer();
      state.bankShuffled = !state.bankShuffled;
      dom.shuffleToggle.classList.toggle('is-active', state.bankShuffled);
      dom.shuffleToggle.setAttribute('aria-pressed', String(state.bankShuffled));
      dom.shuffleLabel.textContent = state.bankShuffled ? 'ترتيب عشوائي' : 'بالترتيب';
      buildBankQueue();
      renderBank();
    });

    dom.resetBankBtn.addEventListener('click', function () {
      clearTranslationTimer();
      state.bankAnswers = {};
      buildBankQueue();
      renderBank();
    });

    dom.modeDrillBtn.addEventListener('click', function () {
      if (state.mistakesMode === 'drill') return;
      clearTranslationTimer();
      state.mistakesMode = 'drill';
      buildMistakeDrillQueue();
      renderMistakes();
    });

    dom.modeListBtn.addEventListener('click', function () {
      if (state.mistakesMode === 'list') return;
      clearTranslationTimer();
      state.mistakesMode = 'list';
      renderMistakes();
    });

    dom.clearMistakesBtn.addEventListener('click', function () {
      clearTranslationTimer();
      if (window.confirm('هل تريد مسح كل سجل الأخطاء والمُتقن؟')) {
        Store.clearAllMistakes();
        buildMistakeDrillQueue();
        renderMistakes();
      }
    });

    document.addEventListener('keydown', handleKeydown);
  }

  /* ---------------------------- Init ---------------------------- */
  function init() {
    updateThemeUI();
    renderAlgorithmStats();
    updateMistakesBadge();
    buildBankQueue();
    bindStaticEvents();
    renderBank();
  }

  init();
})();
