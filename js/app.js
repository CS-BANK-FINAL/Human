(function () {
  const DATA = window.APP_DATA;
  const STORE = window.APP_STORE;
  const EXAM = window.APP_EXAM;
  const MINDMAP = window.APP_MINDMAP;

  const TABS = [
    { id: 'practice', label: 'التدريب الذكي' },
    { id: 'exam', label: 'الامتحان المتوقع' },
    { id: 'mindmaps', label: 'الخرائط الذهنية' },
    { id: 'mistakes', label: 'أخطائي' },
  ];

  const FILTER_PILLS = [
    { id: 'all', label: 'الكل' },
    { id: 'frequent', label: 'الأكثر تكراراً ★' },
    { id: 'traps', label: 'فخاخ الدكتور' },
    { id: 'predicted', label: 'متوقع جديد' },
    { id: 'thisYear', label: 'أسئلة السنة دي' },
  ];

  const SUN_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const MOON_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  const state = {
    activeTab: 'practice',

    // Practice view
    practiceFilter: 'all',
    practiceUnit: 'all',
    practiceIdx: 0,
    practiceAnswers: {},
    customQuiz: null,

    // Exam view
    examPhase: 'setup',
    examMode: '50', // '50' | '60' | 'thisYear'
    examTimed: true,
    examQuestions: [],
    examIdx: 0,
    examAnswers: {},
    examSkipped: {},
    examSecondsLeft: 45 * 60,
    examNavOpen: false,
    examTimerId: null,

    // Mind maps view
    activeMapId: DATA.MIND_MAPS[0].id,
    expandedNodes: { [DATA.MIND_MAPS[0].root.nodeId]: true },
    mmFullscreen: false,
    mmToast: null,
    mmToastTimerId: null,
    mmController: null,

    // Mistakes view
    mistakeDrillQueue: null,
    mistakeDrillIdx: 0,
    mistakeSelected: null,
    mistakeStatusNote: null,
    confirmClearMistakes: false,

    // Keyboard tactile press timer
    pressTimerId: null,
  };

  const navEl = document.getElementById('nav-tabs');
  const themeBtnEl = document.getElementById('theme-toggle');
  const mainEl = document.getElementById('main-content');
  const modalRootEl = document.getElementById('modal-root');

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  function stopExamTimer() {
    if (state.examTimerId !== null) {
      window.clearInterval(state.examTimerId);
      state.examTimerId = null;
    }
  }

  function startExamTimer() {
    stopExamTimer();
    if (!state.examTimed || state.examPhase !== 'running') return;
    state.examTimerId = window.setInterval(function () {
      state.examSecondsLeft -= 1;
      if (state.examSecondsLeft <= 0) {
        finishExam();
        return;
      }
      const timerNode = document.getElementById('exam-timer-display');
      if (timerNode) {
        timerNode.textContent = formatTime(state.examSecondsLeft);
      }
    }, 1000);
  }

  function destroyMindMapController() {
    if (state.mmController) {
      state.mmController.destroy();
      state.mmController = null;
    }
  }

  function setModalOpen(open) {
    if (open) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
  }

  // =========================================================
  // TOP BAR RENDERING
  // =========================================================
  function renderTopBar() {
    const mistakeCount = STORE.getMistakeCount();
    navEl.innerHTML = TABS.map(function (tab) {
      const activeClass = state.activeTab === tab.id ? ' is-active' : '';
      const badgeHtml =
        tab.id === 'mistakes' && mistakeCount > 0
          ? '<span class="nav-badge tabular">' + mistakeCount + '</span>'
          : '';
      return (
        '<button type="button" class="nav-tab' +
        activeClass +
        '" data-tab="' +
        tab.id +
        '">' +
        '<span>' +
        esc(tab.label) +
        '</span>' +
        badgeHtml +
        '</button>'
      );
    }).join('');

    const isDark = STORE.getTheme() === 'dark';
    themeBtnEl.innerHTML = isDark
      ? SUN_ICON + '<span>نهاري</span>'
      : MOON_ICON + '<span>ليلي</span>';
    themeBtnEl.setAttribute(
      'aria-label',
      isDark ? 'التبديل إلى الوضع النهاري (T)' : 'التبديل إلى الوضع الليلي (T)'
    );
  }

  // =========================================================
  // SHARED QUESTION CARD TEMPLATE
  // =========================================================
  function renderQuestionCardHtml(opts) {
    const q = opts.question;
    const unit = DATA.UNIT_MAP[q.unitId];
    const isMcq = q.type === 'mcq';
    const selectedIndex = opts.selectedIndex;
    const isAnswered = selectedIndex !== null && selectedIndex !== undefined;
    const reveal = opts.revealAnswer;
    const isWrong = reveal && isAnswered && selectedIndex !== q.correctIndex;

    const correctOptionText = q.options[q.correctIndex];
    const correctionLine =
      reveal && isAnswered && (isWrong || q.correction)
        ? q.correction ||
          (isMcq
            ? DATA.MCQ_LETTERS[q.correctIndex] + ') ' + correctOptionText
            : correctOptionText)
        : null;

    const sourceClass = q.source === 'predicted' ? 'tag tag-solid' : 'tag';
    const thisYearHtml = q.isThisYear
      ? '<span class="tag tag-this-year">السنة دي</span>'
      : '';
    const trapHtml = q.trapType
      ? '<span class="tag tag-muted">فخ: ' + esc(DATA.TRAP_LABELS[q.trapType]) + '</span>'
      : '';
    const extraMetaHtml = opts.extraMetaHtml || '';

    const optionsHtml = q.options
      .map(function (opt, idx) {
        const isSelected = selectedIndex === idx;
        const isCorrectOption = idx === q.correctIndex;

        let cls = 'option-btn';
        let markHtml = '';
        if (reveal && isAnswered) {
          if (isCorrectOption) {
            cls += ' is-correct';
            markHtml = '<span class="option-mark" aria-label="إجابة صحيحة">✓</span>';
          } else if (isSelected && !isCorrectOption) {
            cls += ' is-wrong';
            markHtml = '<span class="option-mark" aria-label="إجابة خاطئة">✕</span>';
          } else {
            cls += ' is-faded';
          }
        } else if (!reveal && isSelected) {
          cls += ' is-selected';
        }

        const keyLabel = isMcq
          ? '[' + (idx + 1) + '] ' + DATA.MCQ_LETTERS[idx]
          : '[' + (idx + 1) + ']';
        const disabledAttr = reveal && isAnswered ? ' disabled' : '';

        return (
          '<button type="button" class="' +
          cls +
          '" data-option-idx="' +
          idx +
          '"' +
          disabledAttr +
          '>' +
          '<span class="option-left">' +
          '<span class="option-key tabular">' +
          esc(keyLabel) +
          '</span>' +
          '<span class="option-text">' +
          esc(opt) +
          '</span>' +
          '</span>' +
          markHtml +
          '</button>'
        );
      })
      .join('');

    const correctionHtml = correctionLine
      ? '<div class="correction-box"><strong>الصواب: </strong><span>' +
        esc(correctionLine) +
        '</span></div>'
      : '';

    const shortcutKeys = isMcq
      ? '<span>[1] أ</span><span>[2] ب</span><span>[3] ج</span><span>[4] د</span>'
      : '<span>[1] صح</span><span>[2] خطأ</span>';

    return (
      '<div class="container-narrow">' +
      '<article class="card">' +
      '<div class="q-meta">' +
      '<div class="q-meta-tags">' +
      '<span class="tag">' +
      esc(unit.shortName) +
      '</span>' +
      '<span class="dot-sep">•</span>' +
      '<span class="muted">' +
      (isMcq ? 'اختر' : 'صح وخطأ') +
      '</span>' +
      '<span class="dot-sep">•</span>' +
      '<span class="' +
      sourceClass +
      '">' +
      esc(DATA.SOURCE_LABELS[q.source]) +
      '</span>' +
      thisYearHtml +
      trapHtml +
      extraMetaHtml +
      '</div>' +
      '<span class="q-progress tabular">' +
      (opts.index + 1) +
      ' / ' +
      opts.total +
      '</span>' +
      '</div>' +
      '<h2 class="q-stem">' +
      esc(q.stem) +
      '</h2>' +
      '<div class="options-grid' +
      (isMcq ? '' : ' is-tf') +
      '">' +
      optionsHtml +
      '</div>' +
      correctionHtml +
      (opts.footerHtml ? '<div class="q-footer">' + opts.footerHtml + '</div>' : '') +
      '</article>' +
      '<div class="shortcut-bar">' +
      shortcutKeys +
      '<span>[Space] تخطي / التالي</span>' +
      '<span>[→ / ⌫] السابق</span>' +
      '<span>[T] نهاري/ليلي</span>' +
      '</div>' +
      '</div>'
    );
  }

  // =========================================================
  // VIEW 1: SMART PRACTICE (التدريب الذكي)
  // =========================================================
  function getPracticeList() {
    if (state.customQuiz) return state.customQuiz.questions;
    return DATA.ALL_QUESTIONS.filter(function (q) {
      if (state.practiceUnit !== 'all' && q.unitId !== state.practiceUnit) {
        return false;
      }
      if (state.practiceFilter === 'frequent') return q.source === 'frequent';
      if (state.practiceFilter === 'traps') return Boolean(q.trapType);
      if (state.practiceFilter === 'predicted') return q.source === 'predicted';
      if (state.practiceFilter === 'thisYear') return Boolean(q.isThisYear);
      return true;
    });
  }

  function renderPracticeView() {
    const list = getPracticeList();
    if (state.practiceIdx >= list.length) state.practiceIdx = 0;
    const current = list[state.practiceIdx] || null;

    let topControlHtml = '';
    if (state.customQuiz) {
      topControlHtml =
        '<div class="container-narrow">' +
        '<div class="banner banner-strong row-between">' +
        '<strong style="font-size:14px">اختبار مركّز: ' +
        esc(state.customQuiz.title) +
        ' (' +
        list.length +
        ' سؤال)</strong>' +
        '<button type="button" class="btn btn-sm btn-ghost" data-action="clear-custom-quiz">عودة للتدريب الشامل</button>' +
        '</div></div>';
    } else {
      const pillsHtml = FILTER_PILLS.map(function (p) {
        const active = state.practiceFilter === p.id ? ' is-active' : '';
        return (
          '<button type="button" class="pill-btn' +
          active +
          '" data-practice-filter="' +
          p.id +
          '">' +
          esc(p.label) +
          '</button>'
        );
      }).join('');

      const unitOpts =
        '<option value="all"' +
        (state.practiceUnit === 'all' ? ' selected' : '') +
        '>كل الوحدات (' +
        DATA.ALL_QUESTIONS.length +
        ')</option>' +
        DATA.UNITS.map(function (u) {
          const sel = state.practiceUnit === u.id ? ' selected' : '';
          return (
            '<option value="' +
            u.id +
            '"' +
            sel +
            '>' +
            esc(u.shortName) +
            ' (' +
            u.weight +
            '%)</option>'
          );
        }).join('');

      topControlHtml =
        '<div class="container-narrow row-between">' +
        '<div class="row-wrap">' +
        pillsHtml +
        '</div>' +
        '<select aria-label="تصفية حسب الوحدة" class="select-unit" id="practice-unit-select">' +
        unitOpts +
        '</select>' +
        '</div>';
    }

    let bodyHtml = '';
    if (!current) {
      bodyHtml =
        '<div class="container-narrow"><div class="empty-box muted">لا توجد أسئلة مطابقة لهذا التصفية.</div></div>';
    } else {
      const selIdx =
        state.practiceAnswers[current.id] !== undefined
          ? state.practiceAnswers[current.id]
          : null;

      let answered = 0;
      let correct = 0;
      for (let i = 0; i < list.length; i++) {
        const ans = state.practiceAnswers[list[i].id];
        if (ans !== undefined) {
          answered += 1;
          if (ans === list[i].correctIndex) correct += 1;
        }
      }

      const nextCls = selIdx !== null ? 'btn btn-primary' : 'btn';
      const footerHtml =
        '<div class="row-wrap">' +
        '<button type="button" class="btn" data-action="practice-prev"' +
        (state.practiceIdx === 0 ? ' disabled' : '') +
        '>السابق</button>' +
        '<button type="button" class="' +
        nextCls +
        '" data-action="practice-next">' +
        (selIdx !== null ? 'التالي' : 'تخطي') +
        '</button>' +
        '</div>' +
        '<div class="row-wrap" style="font-size:12.5px">' +
        (answered > 0
          ? '<span class="muted tabular">الدقة: ' +
            correct +
            '/' +
            answered +
            '</span>' +
            '<button type="button" class="btn-link" data-action="practice-reset">إعادة الجلسة</button>'
          : '') +
        '</div>';

      bodyHtml = renderQuestionCardHtml({
        question: current,
        index: state.practiceIdx,
        total: list.length,
        selectedIndex: selIdx,
        revealAnswer: true,
        footerHtml: footerHtml,
      });
    }

    mainEl.innerHTML = '<section class="stack-md">' + topControlHtml + bodyHtml + '</section>';
  }

  function handlePracticeSelect(optIdx) {
    const list = getPracticeList();
    const current = list[state.practiceIdx];
    if (!current || state.practiceAnswers[current.id] !== undefined) return;
    state.practiceAnswers[current.id] = optIdx;
    if (optIdx !== current.correctIndex) {
      STORE.recordWrong(current.id);
    }
    renderTopBar();
    renderPracticeView();
  }

  function handlePracticeNext() {
    const list = getPracticeList();
    if (list.length === 0) return;
    state.practiceIdx =
      state.practiceIdx < list.length - 1 ? state.practiceIdx + 1 : 0;
    renderPracticeView();
  }

  function handlePracticePrev() {
    if (state.practiceIdx > 0) {
      state.practiceIdx -= 1;
      renderPracticeView();
    }
  }

  // =========================================================
  // VIEW 2: 5-YEAR EXAM SIMULATOR (الامتحان المتوقع)
  // =========================================================
  function startExam() {
    if (state.examMode === 'thisYear') {
      state.examQuestions = EXAM.generateThisYearExam();
      state.examSecondsLeft = 60 * 60;
    } else {
      state.examQuestions = EXAM.generatePredictedExam(Number(state.examMode));
      state.examSecondsLeft = 45 * 60;
    }
    state.examAnswers = {};
    state.examSkipped = {};
    state.examIdx = 0;
    state.examNavOpen = false;
    state.examPhase = 'running';
    startExamTimer();
    render();
  }

  function finishExam() {
    stopExamTimer();
    const qs = state.examQuestions;
    let correct = 0;
    const wrongIds = [];
    for (let i = 0; i < qs.length; i++) {
      const q = qs[i];
      if (state.examAnswers[q.id] === q.correctIndex) {
        correct += 1;
      } else {
        wrongIds.push(q.id);
      }
    }
    STORE.recordWrongBatch(wrongIds);
    const pct = qs.length > 0 ? Math.round((correct / qs.length) * 100) : 0;
    STORE.addExamHistory({
      total: qs.length,
      correct: correct,
      percentage: pct,
      timed: state.examTimed,
    });
    state.examNavOpen = false;
    state.examPhase = 'results';
    render();
  }

  function renderExamView() {
    // PHASE 1: SETUP
    if (state.examPhase === 'setup') {
      const thisYearCount = DATA.ALL_QUESTIONS.filter(function (q) {
        return Boolean(q.isThisYear);
      }).length;
      const isThisYearMode = state.examMode === 'thisYear';
      const timerLabel = isThisYearMode ? 'بمؤقت (60 دقيقة)' : 'بمؤقت (45 دقيقة)';
      const startBtnLabel = isThisYearMode
        ? 'ابدأ امتحان أسئلة السنة دي (' + thisYearCount + ' سؤال)'
        : 'ابدأ الامتحان المتوقع';

      const history = STORE.getExamHistory();
      const lastAttemptHtml =
        history.length > 0
          ? '<div class="row-between" style="margin-top:20px;padding-top:14px;border-top:1px solid var(--border);font-size:12.5px">' +
            '<span class="muted">آخر محاولة</span>' +
            '<strong class="tabular">' +
            history[0].correct +
            ' / ' +
            history[0].total +
            ' — ' +
            history[0].percentage +
            '%</strong></div>'
          : '';

      mainEl.innerHTML =
        '<section class="container-xs" style="padding:12px 0">' +
        '<div class="card">' +
        '<div class="row-between" style="margin-bottom:22px">' +
        '<h1 class="exam-setup-title">الامتحان المتوقع</h1>' +
        '<span class="tag">نمط 5 سنوات • 10 وحدات</span>' +
        '</div>' +
        '<div style="margin-bottom:18px">' +
        '<div class="field-label">نموذج الامتحان</div>' +
        '<div class="two-col">' +
        '<button type="button" class="choice-tile' +
        (state.examMode === '50' ? ' is-active' : '') +
        '" data-exam-mode="50">50 سؤال (نموذج قياسي)</button>' +
        '<button type="button" class="choice-tile' +
        (state.examMode === '60' ? ' is-active' : '') +
        '" data-exam-mode="60">60 سؤال (نموذج شامل)</button>' +
        '</div>' +
        '<button type="button" class="choice-tile choice-tile-full' +
        (isThisYearMode ? ' is-active' : '') +
        '" data-exam-mode="thisYear">امتحان أسئلة السنة دي (' +
        thisYearCount +
        ' سؤال)</button>' +
        '</div>' +
        '<div style="margin-bottom:22px">' +
        '<div class="field-label">نظام الوقت</div>' +
        '<div class="two-col">' +
        '<button type="button" class="choice-tile' +
        (state.examTimed ? ' is-active' : '') +
        '" data-exam-timed="true">' +
        timerLabel +
        '</button>' +
        '<button type="button" class="choice-tile' +
        (!state.examTimed ? ' is-active' : '') +
        '" data-exam-timed="false">بدون مؤقت</button>' +
        '</div></div>' +
        '<button type="button" class="btn btn-primary" style="width:100%;min-height:50px;font-size:16px" data-action="exam-start">' +
        startBtnLabel +
        '</button>' +
        lastAttemptHtml +
        '</div></section>';
      return;
    }

    // PHASE 2: RUNNING
    if (state.examPhase === 'running') {
      const qs = state.examQuestions;
      const current = qs[state.examIdx];
      if (!current) return;

      const answeredCount = Object.keys(state.examAnswers).length;
      const progressPct = Math.round(((state.examIdx + 1) / qs.length) * 100);
      const selIdx =
        state.examAnswers[current.id] !== undefined
          ? state.examAnswers[current.id]
          : null;

      let navDrawerHtml = '';
      if (state.examNavOpen) {
        const squares = qs
          .map(function (q, idx) {
            const isAns = state.examAnswers[q.id] !== undefined;
            const isSkip = Boolean(state.examSkipped[q.id]) && !isAns;
            const isCur = idx === state.examIdx;
            let cls = 'nav-square tabular';
            if (isAns) cls += ' is-answered';
            else if (isSkip) cls += ' is-skipped';
            if (isCur) cls += ' is-current';
            return (
              '<button type="button" class="' +
              cls +
              '" data-exam-jump="' +
              idx +
              '">' +
              (idx + 1) +
              '</button>'
            );
          })
          .join('');

        navDrawerHtml =
          '<div class="nav-drawer-backdrop" data-action="exam-close-nav"></div>' +
          '<div class="container-narrow">' +
          '<div class="nav-drawer-panel">' +
          '<div class="nav-drawer-handle"></div>' +
          '<div class="row-between" style="margin-bottom:12px;font-size:12.5px">' +
          '<strong>خريطة الأسئلة (' +
          answeredCount +
          '/' +
          qs.length +
          ')</strong>' +
          '<div class="row-wrap muted" style="gap:10px;font-size:11.5px">' +
          '<span><span class="legend-dot" style="background:var(--accent)"></span>مُجاب</span>' +
          '<span><span class="legend-dot" style="border:1.5px dashed var(--wrong-fg);background:var(--wrong-bg)"></span>مُتخطى</span>' +
          '<span><span class="legend-dot" style="border:1px solid var(--border);background:var(--surface)"></span>لم يُعرض</span>' +
          '<button type="button" class="btn btn-sm btn-ghost" data-action="exam-close-nav">إغلاق</button>' +
          '</div></div>' +
          '<div class="nav-grid">' +
          squares +
          '</div></div></div>';
      }

      const isLast = state.examIdx === qs.length - 1;
      const nextBtnHtml = isLast
        ? '<button type="button" class="btn btn-primary" data-action="exam-finish">إنهاء وتسليم الامتحان</button>'
        : '<button type="button" class="' +
          (selIdx !== null ? 'btn btn-primary' : 'btn') +
          '" data-action="exam-next">' +
          (selIdx !== null ? 'التالي' : 'تخطي') +
          '</button>';

      const footerHtml =
        '<div class="row-wrap">' +
        '<button type="button" class="btn" data-action="exam-prev"' +
        (state.examIdx === 0 ? ' disabled' : '') +
        '>السابق</button>' +
        nextBtnHtml +
        '</div>' +
        '<span class="muted" style="font-size:12.5px">' +
        (selIdx !== null ? '✓ تم حفظ الإجابة' : 'لم تُجب بعد') +
        '</span>';

      mainEl.innerHTML =
        '<section class="stack-sm">' +
        '<div class="exam-sticky-bar">' +
        '<div class="container-narrow">' +
        '<div class="banner row-between">' +
        '<div class="row-wrap" style="gap:10px;font-size:13px">' +
        '<strong class="tabular">أجبت: ' +
        answeredCount +
        ' / ' +
        qs.length +
        '</strong>' +
        (state.examTimed
          ? '<span id="exam-timer-display" class="timer-pill tabular">' +
            formatTime(state.examSecondsLeft) +
            '</span>'
          : '') +
        '</div>' +
        '<div class="row-wrap">' +
        '<button type="button" class="btn btn-sm' +
        (state.examNavOpen ? ' btn-primary' : ' btn-ghost') +
        '" data-action="exam-toggle-nav">خريطة الأسئلة</button>' +
        '<button type="button" class="btn btn-sm btn-primary" data-action="exam-finish">تسليم</button>' +
        '</div></div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' +
        progressPct +
        '%"></div></div>' +
        '</div></div>' +
        navDrawerHtml +
        renderQuestionCardHtml({
          question: current,
          index: state.examIdx,
          total: qs.length,
          selectedIndex: selIdx,
          revealAnswer: false,
          footerHtml: footerHtml,
        }) +
        '</section>';
      return;
    }

    // PHASE 3: RESULTS DASHBOARD
    if (state.examPhase === 'results') {
      const qs = state.examQuestions;
      let correct = 0;
      const missed = [];
      const byUnit = {};

      for (let i = 0; i < qs.length; i++) {
        const q = qs[i];
        if (!byUnit[q.unitId]) {
          byUnit[q.unitId] = { unitId: q.unitId, total: 0, correct: 0 };
        }
        byUnit[q.unitId].total += 1;
        if (state.examAnswers[q.id] === q.correctIndex) {
          correct += 1;
          byUnit[q.unitId].correct += 1;
        } else {
          missed.push(q);
        }
      }

      const pct = qs.length > 0 ? Math.round((correct / qs.length) * 100) : 0;
      const isReady = pct >= 80;

      const unitRows = Object.keys(byUnit)
        .map(function (uid) {
          const u = byUnit[uid];
          return {
            unitId: u.unitId,
            total: u.total,
            correct: u.correct,
            accuracy: Math.round((u.correct / u.total) * 100),
          };
        })
        .sort(function (a, b) {
          return a.accuracy - b.accuracy;
        });

      const barsHtml = unitRows
        .map(function (row) {
          return (
            '<div style="display:flex;flex-direction:column;gap:5px">' +
            '<div class="row-between" style="font-size:14px">' +
            '<span style="font-weight:600">' +
            esc(DATA.UNIT_MAP[row.unitId].name) +
            '</span>' +
            '<span class="muted tabular" style="font-size:12.5px;font-weight:600">' +
            row.correct +
            '/' +
            row.total +
            ' (' +
            row.accuracy +
            '%)</span>' +
            '</div>' +
            '<div class="acc-track"><div class="acc-fill" style="width:' +
            row.accuracy +
            '%"></div></div>' +
            '</div>'
          );
        })
        .join('');

      const actionsHtml =
        (missed.length > 0
          ? '<button type="button" class="btn btn-primary" style="flex:1;min-height:48px" data-action="exam-review-mistakes">راجع أخطاء هذا الامتحان (' +
            missed.length +
            ')</button>'
          : '') +
        '<button type="button" class="btn' +
        (missed.length === 0 ? ' btn-primary' : '') +
        '" style="flex:1;min-height:48px;border-color:var(--border-strong);font-weight:700" data-action="exam-start">امتحان متوقع جديد</button>';

      mainEl.innerHTML =
        '<section class="container-narrow">' +
        '<div class="card">' +
        '<div class="row-between" style="padding-bottom:20px;border-bottom:1px solid var(--border)">' +
        '<div>' +
        '<div class="muted" style="font-size:12.5px">' +
        (state.examMode === 'thisYear'
          ? 'نتيجة امتحان أسئلة السنة دي'
          : 'نتيجة الامتحان المتوقع') +
        '</div>' +
        '<div class="score-big tabular">' +
        correct +
        ' / ' +
        qs.length +
        ' — ' +
        pct +
        '%</div>' +
        '</div>' +
        '<div class="readiness-badge' +
        (isReady ? ' is-ready' : '') +
        '">' +
        (isReady ? '✓ جاهز للامتحان' : 'تحتاج مراجعة مركزة') +
        '</div></div>' +
        '<div style="margin-top:20px">' +
        '<div class="row-between muted" style="font-size:12.5px;font-weight:600;margin-bottom:12px">' +
        '<span>الأداء حسب الوحدة (من الأضعف إلى الأقوى)</span><span>الدقة</span></div>' +
        '<div class="stack-sm">' +
        barsHtml +
        '</div></div>' +
        '<div class="row-wrap" style="margin-top:24px;padding-top:18px;border-top:1px solid var(--border);gap:10px">' +
        actionsHtml +
        '</div></div></section>';
    }
  }

  function handleExamSelect(optIdx) {
    const q = state.examQuestions[state.examIdx];
    if (!q) return;
    state.examAnswers[q.id] = optIdx;
    delete state.examSkipped[q.id];
    renderExamView();
  }

  function handleExamNext() {
    const q = state.examQuestions[state.examIdx];
    if (!q) return;
    if (state.examAnswers[q.id] === undefined) {
      state.examSkipped[q.id] = true;
    }
    if (state.examIdx < state.examQuestions.length - 1) {
      state.examIdx += 1;
      renderExamView();
    }
  }

  function handleExamPrev() {
    if (state.examIdx > 0) {
      state.examIdx -= 1;
      renderExamView();
    }
  }

  // =========================================================
  // VIEW 3: TRUE INTERACTIVE VISUAL MIND MAPS (الخرائط الذهنية)
  // =========================================================
  function getActiveMap() {
    for (let i = 0; i < DATA.MIND_MAPS.length; i++) {
      if (DATA.MIND_MAPS[i].id === state.activeMapId) return DATA.MIND_MAPS[i];
    }
    return DATA.MIND_MAPS[0];
  }

  function collectExpandableIds(node) {
    const ids = [];
    if (node.children && node.children.length > 0) {
      ids.push(node.nodeId);
      for (let i = 0; i < node.children.length; i++) {
        ids.push.apply(ids, collectExpandableIds(node.children[i]));
      }
    }
    return ids;
  }

  function showMindMapToast(msg) {
    state.mmToast = msg;
    const toastEl = document.getElementById('mm-toast');
    if (toastEl) {
      toastEl.textContent = msg;
      toastEl.style.display = 'block';
    }
    if (state.mmToastTimerId !== null) window.clearTimeout(state.mmToastTimerId);
    state.mmToastTimerId = window.setTimeout(function () {
      state.mmToast = null;
      const el = document.getElementById('mm-toast');
      if (el) el.style.display = 'none';
    }, 2400);
  }

  function buildMindMapViewportHtml(allExpanded, isFullscreen) {
    return (
      '<div class="mm-viewport" id="mm-viewport">' +
      '<div class="mm-hint-badge">اسحب للتنقل • قرّب بإصبعين • اضغط الفرع للتوسيع</div>' +
      '<div class="mm-toast" id="mm-toast" style="display:' +
      (state.mmToast ? 'block' : 'none') +
      '">' +
      esc(state.mmToast || '') +
      '</div>' +
      '<div class="mm-world" id="mm-world"></div>' +
      '<div class="mm-controls" role="toolbar" aria-label="أدوات الخريطة الذهنية">' +
      '<button type="button" class="mm-ctrl-btn" data-action="mm-zoom-in" title="تكبير" aria-label="تكبير">+</button>' +
      '<button type="button" class="mm-ctrl-btn" data-action="mm-zoom-out" title="تصغير" aria-label="تصغير">−</button>' +
      '<button type="button" class="mm-ctrl-btn" data-action="mm-fit">ملاءمة</button>' +
      '<span class="mm-ctrl-sep"></span>' +
      '<button type="button" class="mm-ctrl-btn" data-action="mm-toggle-all">' +
      (allExpanded ? 'طي الكل' : 'توسيع الكل') +
      '</button>' +
      '<span class="mm-ctrl-sep"></span>' +
      '<button type="button" class="mm-ctrl-btn" data-action="mm-fullscreen">' +
      (isFullscreen ? 'إغلاق الملء' : 'ملء الشاشة') +
      '</button>' +
      '<button type="button" class="mm-ctrl-btn is-accent" data-action="mm-save-png">حفظ كصورة</button>' +
      '</div></div>'
    );
  }

  function mountMindMapCanvas(shouldFit) {
    destroyMindMapController();
    const viewportEl = document.getElementById('mm-viewport');
    const worldEl = document.getElementById('mm-world');
    if (!viewportEl || !worldEl) return;

    const map = getActiveMap();
    state.mmController = MINDMAP.createController({
      viewportEl: viewportEl,
      worldEl: worldEl,
      onToggleNode: function (nodeId) {
        state.expandedNodes[nodeId] = !state.expandedNodes[nodeId];
        renderMindMapsView(true);
      },
    });
    state.mmController.renderTree(map, state.expandedNodes, shouldFit !== false);
  }

  function renderMindMapsView(shouldFit) {
    const map = getActiveMap();
    const expandableIds = collectExpandableIds(map.root);
    const allExpanded = expandableIds.every(function (id) {
      return Boolean(state.expandedNodes[id]);
    });

    const selectorHtml = DATA.MIND_MAPS.map(function (m, idx) {
      const cls = m.id === map.id ? 'pill-btn is-active' : 'pill-btn';
      return (
        '<button type="button" class="' +
        cls +
        '" data-map-id="' +
        m.id +
        '">' +
        (idx + 1) +
        '. ' +
        esc(m.title) +
        '</button>'
      );
    }).join('');

    if (state.mmFullscreen) {
      setModalOpen(true);
      mainEl.innerHTML =
        '<section class="stack-md"><div class="mm-selector-strip">' +
        selectorHtml +
        '</div></section>';

      modalRootEl.innerHTML =
        '<div class="mm-fullscreen-modal" role="dialog" aria-modal="true" aria-label="' +
        esc(map.title) +
        '">' +
        '<div class="mm-fullscreen-bar">' +
        '<div>' +
        '<strong style="font-size:15px">' +
        esc(map.title) +
        '</strong>' +
        '<span class="muted" style="font-size:11.5px;margin-right:8px">' +
        esc(map.subtitle) +
        '</span></div>' +
        '<div class="row-wrap">' +
        '<button type="button" class="btn btn-sm btn-primary" data-action="mm-quiz">اختبرني فيها</button>' +
        '<button type="button" class="btn btn-sm btn-ghost" data-action="mm-fullscreen">✕ إغلاق</button>' +
        '</div></div>' +
        buildMindMapViewportHtml(allExpanded, true) +
        '</div>';
    } else {
      setModalOpen(false);
      modalRootEl.innerHTML = '';

      mainEl.innerHTML =
        '<section class="stack-md">' +
        '<div class="mm-selector-strip">' +
        selectorHtml +
        '</div>' +
        '<div class="mm-card">' +
        '<div class="mm-header">' +
        '<div>' +
        '<h2 class="mm-title">' +
        esc(map.title) +
        '</h2>' +
        '<p class="mm-sub">' +
        esc(map.subtitle) +
        '</p>' +
        '</div>' +
        '<button type="button" class="btn btn-sm btn-primary" data-action="mm-quiz">اختبرني في هذه الخريطة</button>' +
        '</div>' +
        buildMindMapViewportHtml(allExpanded, false) +
        '</div></section>';
    }

    requestAnimationFrame(function () {
      mountMindMapCanvas(shouldFit !== false);
    });
  }

  // =========================================================
  // VIEW 4: MISTAKE MASTERY TRACKER (أخطائي)
  // =========================================================
  function getActiveMistakeItems() {
    const mistakes = STORE.getMistakes();
    const list = [];
    const keys = Object.keys(mistakes);
    for (let i = 0; i < keys.length; i++) {
      const rec = mistakes[keys[i]];
      const q = DATA.QUESTION_BY_ID[rec.questionId];
      if (q) list.push({ record: rec, question: q });
    }
    list.sort(function (a, b) {
      return b.record.lastMissedAt - a.record.lastMissedAt;
    });
    return list;
  }

  function renderMistakesView() {
    if (state.mistakeDrillQueue && state.mistakeDrillQueue.length > 0) {
      const q = state.mistakeDrillQueue[state.mistakeDrillIdx];
      if (!q) {
        state.mistakeDrillQueue = null;
        renderMistakesView();
        return;
      }
      const mistakes = STORE.getMistakes();
      const rec = mistakes[q.id];
      const streak = rec ? rec.consecutiveCorrect : 2;
      const isLast = state.mistakeDrillIdx === state.mistakeDrillQueue.length - 1;
      const nextLabel = isLast
        ? 'إنهاء'
        : state.mistakeSelected !== null
        ? 'التالي'
        : 'تخطي';

      const footerHtml =
        '<div class="row-wrap">' +
        '<button type="button" class="btn" data-action="mistake-prev"' +
        (state.mistakeDrillIdx === 0 ? ' disabled' : '') +
        '>السابق</button>' +
        '<button type="button" class="' +
        (state.mistakeSelected !== null ? 'btn btn-primary' : 'btn') +
        '" data-action="mistake-next">' +
        nextLabel +
        '</button>' +
        '</div>' +
        '<button type="button" class="btn btn-sm btn-ghost" data-action="mistake-dismiss-current">تخطي / تم الفهم</button>';

      const statusHtml = state.mistakeStatusNote
        ? '<div class="container-narrow"><div class="status-note">' +
          esc(state.mistakeStatusNote) +
          '</div></div>'
        : '';

      mainEl.innerHTML =
        '<section class="stack-sm">' +
        '<div class="container-narrow">' +
        '<div class="banner row-between">' +
        '<strong style="font-size:13px">جلسة تصفية الأخطاء (الإتقان بعد إجابتين صحيحتين متتاليتين)</strong>' +
        '<button type="button" class="btn btn-sm btn-ghost" data-action="mistake-exit-drill">إنهاء الجلسة</button>' +
        '</div></div>' +
        renderQuestionCardHtml({
          question: q,
          index: state.mistakeDrillIdx,
          total: state.mistakeDrillQueue.length,
          selectedIndex: state.mistakeSelected,
          revealAnswer: true,
          extraMetaHtml:
            '<span class="tag tag-strong tabular">إتقان ' +
            Math.min(streak, 2) +
            '/2</span>',
          footerHtml: footerHtml,
        }) +
        statusHtml +
        '</section>';
      return;
    }

    const items = getActiveMistakeItems();
    const unitCounts = {};
    let topUnit = null;
    let maxCount = 0;
    for (let i = 0; i < items.length; i++) {
      const uid = items[i].question.unitId;
      unitCounts[uid] = (unitCounts[uid] || 0) + 1;
      if (unitCounts[uid] > maxCount) {
        maxCount = unitCounts[uid];
        topUnit = uid;
      }
    }

    const mostMissedHtml = topUnit
      ? '<div class="stat-divider">' +
        '<div class="muted" style="font-size:12px">أكثر وحدة أخطاءً</div>' +
        '<div style="font-size:16px;font-weight:700">' +
        esc(DATA.UNIT_MAP[topUnit].shortName) +
        ' <span class="muted tabular" style="font-size:12px;font-weight:400">(' +
        maxCount +
        ')</span></div></div>'
      : '';

    let controlsHtml = '';
    if (items.length > 0) {
      controlsHtml +=
        '<button type="button" class="btn btn-primary" data-action="mistake-start-drill">ابدأ جلسة تصفية الأخطاء</button>';
      if (!state.confirmClearMistakes) {
        controlsHtml +=
          '<button type="button" class="btn btn-sm muted" data-action="mistake-ask-clear">مسح السجل</button>';
      } else {
        controlsHtml +=
          '<button type="button" class="btn btn-sm btn-primary" data-action="mistake-confirm-clear">تأكيد المسح</button>' +
          '<button type="button" class="btn btn-sm" data-action="mistake-cancel-clear">إلغاء</button>';
      }
    }

    const listHtml =
      items.length === 0
        ? '<div class="empty-box">' +
          '<div style="font-size:16px;font-weight:700">لا توجد أخطاء نشطة حاليًا</div>' +
          '<p class="muted" style="font-size:13px;margin:6px 0 0">أي سؤال تخطئ فيه في التدريب الذكي أو الامتحان المتوقع يُحفظ هنا تلقائيًا حتى تتقنه مرتين متتاليتين.</p>' +
          '</div>'
        : '<div class="stack-sm">' +
          items
            .map(function (it) {
              return (
                '<div class="mistake-row">' +
                '<div style="display:flex;flex-direction:column;gap:5px">' +
                '<div class="row-wrap" style="font-size:12px">' +
                '<span class="tag">' +
                esc(DATA.UNIT_MAP[it.question.unitId].shortName) +
                '</span>' +
                '<span class="muted tabular">إتقان: ' +
                it.record.consecutiveCorrect +
                '/2</span>' +
                (it.record.wrongCount > 1
                  ? '<span class="muted tabular">• أخطأت ×' +
                    it.record.wrongCount +
                    '</span>'
                  : '') +
                '</div>' +
                '<div style="font-size:14.5px;font-weight:500;line-height:1.75">' +
                esc(it.question.stem) +
                '</div></div>' +
                '<button type="button" class="btn btn-sm muted" style="flex-shrink:0" data-dismiss-mistake="' +
                it.question.id +
                '">تم الفهم</button>' +
                '</div>'
              );
            })
            .join('') +
          '</div>';

    mainEl.innerHTML =
      '<section class="container-narrow stack-md">' +
      '<div class="card">' +
      '<div class="row-between">' +
      '<div class="row-wrap" style="gap:20px">' +
      '<div>' +
      '<div class="muted" style="font-size:12px">الأخطاء النشطة</div>' +
      '<div class="tabular" style="font-size:26px;font-weight:700;color:var(--accent)">' +
      items.length +
      '</div></div>' +
      mostMissedHtml +
      '</div>' +
      '<div class="row-wrap">' +
      controlsHtml +
      '</div></div></div>' +
      listHtml +
      '</section>';
  }

  function handleMistakeSelect(optIdx) {
    if (!state.mistakeDrillQueue || state.mistakeSelected !== null) return;
    const q = state.mistakeDrillQueue[state.mistakeDrillIdx];
    if (!q) return;
    state.mistakeSelected = optIdx;
    if (optIdx === q.correctIndex) {
      const outcome = STORE.recordMistakeCorrect(q.id);
      state.mistakeStatusNote =
        outcome === 'mastered'
          ? '✓ إتقان كامل (2/2) — أُزيل من الأخطاء النشطة'
          : '✓ إجابة صحيحة (1/2) — أجب صحيحًا مرة أخرى لإزالته';
    } else {
      STORE.recordWrong(q.id);
      state.mistakeStatusNote = '✕ أُعيد ضبط العداد إلى 0/2 للمراجعة مجددًا';
    }
    renderTopBar();
    renderMistakesView();
  }

  function handleMistakeNext() {
    if (!state.mistakeDrillQueue) return;
    if (state.mistakeDrillIdx < state.mistakeDrillQueue.length - 1) {
      state.mistakeDrillIdx += 1;
      state.mistakeSelected = null;
      state.mistakeStatusNote = null;
    } else {
      state.mistakeDrillQueue = null;
      state.mistakeDrillIdx = 0;
      state.mistakeSelected = null;
      state.mistakeStatusNote = null;
    }
    renderMistakesView();
  }

  function handleMistakePrev() {
    if (!state.mistakeDrillQueue || state.mistakeDrillIdx <= 0) return;
    state.mistakeDrillIdx -= 1;
    state.mistakeSelected = null;
    state.mistakeStatusNote = null;
    renderMistakesView();
  }

  // =========================================================
  // MASTER RENDER
  // =========================================================
  function render() {
    if (state.activeTab !== 'mindmaps') {
      destroyMindMapController();
      if (state.mmFullscreen) {
        state.mmFullscreen = false;
        setModalOpen(false);
        modalRootEl.innerHTML = '';
      }
    }
    renderTopBar();
    if (state.activeTab === 'practice') renderPracticeView();
    else if (state.activeTab === 'exam') renderExamView();
    else if (state.activeTab === 'mindmaps') renderMindMapsView(true);
    else if (state.activeTab === 'mistakes') renderMistakesView();
  }

  // =========================================================
  // SHARED ACTION DISPATCHER (WORKS IN MAIN & FULLSCREEN MODAL)
  // =========================================================
  function handleUiClick(e) {
    // Backdrop click closes mobile exam drawer
    if (e.target && e.target.getAttribute('data-action') === 'exam-close-nav') {
      state.examNavOpen = false;
      renderExamView();
      return;
    }

    const target = e.target.closest('button');
    if (!target) return;

    if (target.hasAttribute('data-option-idx')) {
      const idx = Number(target.getAttribute('data-option-idx'));
      if (state.activeTab === 'practice') handlePracticeSelect(idx);
      else if (state.activeTab === 'exam' && state.examPhase === 'running')
        handleExamSelect(idx);
      else if (state.activeTab === 'mistakes' && state.mistakeDrillQueue)
        handleMistakeSelect(idx);
      return;
    }

    if (target.hasAttribute('data-practice-filter')) {
      state.practiceFilter = target.getAttribute('data-practice-filter');
      state.practiceIdx = 0;
      renderPracticeView();
      return;
    }

    if (target.hasAttribute('data-exam-mode')) {
      state.examMode = target.getAttribute('data-exam-mode');
      renderExamView();
      return;
    }
    if (target.hasAttribute('data-exam-timed')) {
      state.examTimed = target.getAttribute('data-exam-timed') === 'true';
      renderExamView();
      return;
    }
    if (target.hasAttribute('data-exam-jump')) {
      state.examIdx = Number(target.getAttribute('data-exam-jump'));
      state.examNavOpen = false;
      renderExamView();
      return;
    }

    if (target.hasAttribute('data-map-id')) {
      state.activeMapId = target.getAttribute('data-map-id');
      const map = getActiveMap();
      state.expandedNodes = { [map.root.nodeId]: true };
      renderMindMapsView(true);
      return;
    }

    if (target.hasAttribute('data-dismiss-mistake')) {
      STORE.dismissMistake(target.getAttribute('data-dismiss-mistake'));
      renderTopBar();
      renderMistakesView();
      return;
    }

    const action = target.getAttribute('data-action');
    if (!action) return;

    switch (action) {
      case 'clear-custom-quiz':
        state.customQuiz = null;
        state.practiceIdx = 0;
        renderPracticeView();
        break;
      case 'practice-prev':
        handlePracticePrev();
        break;
      case 'practice-next':
        handlePracticeNext();
        break;
      case 'practice-reset':
        state.practiceAnswers = {};
        state.practiceIdx = 0;
        renderPracticeView();
        break;
      case 'exam-start':
        startExam();
        break;
      case 'exam-prev':
        handleExamPrev();
        break;
      case 'exam-next':
        handleExamNext();
        break;
      case 'exam-toggle-nav':
        state.examNavOpen = !state.examNavOpen;
        renderExamView();
        break;
      case 'exam-close-nav':
        state.examNavOpen = false;
        renderExamView();
        break;
      case 'exam-finish':
        finishExam();
        break;
      case 'exam-review-mistakes': {
        const missed = state.examQuestions.filter(function (q) {
          return state.examAnswers[q.id] !== q.correctIndex;
        });
        if (missed.length > 0) {
          state.mistakeDrillQueue = missed;
          state.mistakeDrillIdx = 0;
          state.mistakeSelected = null;
          state.mistakeStatusNote = null;
          state.activeTab = 'mistakes';
          render();
        }
        break;
      }
      case 'mm-zoom-in':
        if (state.mmController) state.mmController.zoomIn();
        break;
      case 'mm-zoom-out':
        if (state.mmController) state.mmController.zoomOut();
        break;
      case 'mm-fit':
        if (state.mmController) state.mmController.fitToView();
        break;
      case 'mm-toggle-all': {
        const map = getActiveMap();
        const ids = collectExpandableIds(map.root);
        const allOpen = ids.every(function (id) {
          return Boolean(state.expandedNodes[id]);
        });
        if (allOpen) {
          state.expandedNodes = { [map.root.nodeId]: true };
        } else {
          const next = {};
          for (let i = 0; i < ids.length; i++) next[ids[i]] = true;
          state.expandedNodes = next;
        }
        renderMindMapsView(true);
        break;
      }
      case 'mm-fullscreen':
        state.mmFullscreen = !state.mmFullscreen;
        renderMindMapsView(true);
        break;
      case 'mm-save-png': {
        const map = getActiveMap();
        const isDark = STORE.getTheme() === 'dark';
        MINDMAP.exportMindMapToPng(map, state.expandedNodes, isDark, function (ok) {
          showMindMapToast(
            ok ? '✓ تم حفظ الخريطة كصورة PNG' : 'تعذر تصدير الصورة'
          );
        });
        break;
      }
      case 'mm-quiz': {
        const map = getActiveMap();
        const unitIds = [map.linkedUnitId].concat(map.secondaryUnitIds || []);
        const quizQs = EXAM.generateMindMapQuiz(unitIds, 15);
        state.mmFullscreen = false;
        setModalOpen(false);
        modalRootEl.innerHTML = '';
        state.customQuiz = { title: map.title, questions: quizQs };
        state.practiceIdx = 0;
        state.activeTab = 'practice';
        render();
        break;
      }
      case 'mistake-start-drill': {
        const items = getActiveMistakeItems();
        if (items.length > 0) {
          state.mistakeDrillQueue = items.map(function (i) {
            return i.question;
          });
          state.mistakeDrillIdx = 0;
          state.mistakeSelected = null;
          state.mistakeStatusNote = null;
          renderMistakesView();
        }
        break;
      }
      case 'mistake-exit-drill':
        state.mistakeDrillQueue = null;
        state.mistakeDrillIdx = 0;
        state.mistakeSelected = null;
        state.mistakeStatusNote = null;
        renderMistakesView();
        break;
      case 'mistake-prev':
        handleMistakePrev();
        break;
      case 'mistake-next':
        handleMistakeNext();
        break;
      case 'mistake-dismiss-current': {
        const q = state.mistakeDrillQueue && state.mistakeDrillQueue[state.mistakeDrillIdx];
        if (q) {
          STORE.dismissMistake(q.id);
          renderTopBar();
          handleMistakeNext();
        }
        break;
      }
      case 'mistake-ask-clear':
        state.confirmClearMistakes = true;
        renderMistakesView();
        break;
      case 'mistake-cancel-clear':
        state.confirmClearMistakes = false;
        renderMistakesView();
        break;
      case 'mistake-confirm-clear':
        STORE.clearMistakes();
        state.confirmClearMistakes = false;
        renderTopBar();
        renderMistakesView();
        break;
    }
  }

  navEl.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    state.activeTab = btn.getAttribute('data-tab');
    state.confirmClearMistakes = false;
    render();
  });

  themeBtnEl.addEventListener('click', function () {
    STORE.toggleTheme();
    renderTopBar();
  });

  mainEl.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'practice-unit-select') {
      state.practiceUnit = e.target.value;
      state.practiceIdx = 0;
      renderPracticeView();
    }
  });

  mainEl.addEventListener('click', handleUiClick);
  modalRootEl.addEventListener('click', handleUiClick);

  // =========================================================
  // GLOBAL LAPTOP KEYBOARD-FIRST ENGINE
  // =========================================================
  function isEditableTarget(el) {
    if (!(el instanceof HTMLElement)) return false;
    const tag = el.tagName;
    return (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      el.isContentEditable
    );
  }

  function getActiveQuestionContext() {
    if (state.activeTab === 'practice') {
      const list = getPracticeList();
      const q = list[state.practiceIdx];
      if (!q) return null;
      return {
        optionCount: q.options.length,
        onSelect: handlePracticeSelect,
        onNext: handlePracticeNext,
        onPrev: handlePracticePrev,
      };
    }
    if (state.activeTab === 'exam' && state.examPhase === 'running') {
      const q = state.examQuestions[state.examIdx];
      if (!q) return null;
      return {
        optionCount: q.options.length,
        onSelect: handleExamSelect,
        onNext: handleExamNext,
        onPrev: handleExamPrev,
      };
    }
    if (state.activeTab === 'mistakes' && state.mistakeDrillQueue) {
      const q = state.mistakeDrillQueue[state.mistakeDrillIdx];
      if (!q) return null;
      return {
        optionCount: q.options.length,
        onSelect: handleMistakeSelect,
        onNext: handleMistakeNext,
        onPrev: handleMistakePrev,
      };
    }
    return null;
  }

  function flashOptionPress(optIdx, callback) {
    const btn = mainEl.querySelector('[data-option-idx="' + optIdx + '"]');
    if (btn && !btn.disabled) {
      btn.classList.add('is-pressed');
      if (state.pressTimerId !== null) window.clearTimeout(state.pressTimerId);
      state.pressTimerId = window.setTimeout(function () {
        btn.classList.remove('is-pressed');
        callback(optIdx);
      }, 95);
    } else {
      callback(optIdx);
    }
  }

  window.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isEditableTarget(e.target)) return;

    // Escape closes Mind-Map Fullscreen or Exam Nav Drawer
    if (e.key === 'Escape') {
      if (state.mmFullscreen) {
        e.preventDefault();
        state.mmFullscreen = false;
        renderMindMapsView(true);
        return;
      }
      if (state.examNavOpen) {
        e.preventDefault();
        state.examNavOpen = false;
        renderExamView();
        return;
      }
    }

    // Global Light/Dark toggle via T (works on EN & AR keyboard layouts)
    if (e.code === 'KeyT' || e.key === 't' || e.key === 'T') {
      e.preventDefault();
      STORE.toggleTheme();
      renderTopBar();
      return;
    }

    const ctx = getActiveQuestionContext();
    if (!ctx) return;

    let optIdx = null;
    if (e.code === 'Digit1' || e.code === 'Numpad1' || e.key === '1' || e.key === '١') {
      optIdx = 0;
    } else if (e.code === 'Digit2' || e.code === 'Numpad2' || e.key === '2' || e.key === '٢') {
      optIdx = 1;
    } else if (e.code === 'Digit3' || e.code === 'Numpad3' || e.key === '3' || e.key === '٣') {
      optIdx = 2;
    } else if (e.code === 'Digit4' || e.code === 'Numpad4' || e.key === '4' || e.key === '٤') {
      optIdx = 3;
    }

    if (optIdx !== null) {
      if (optIdx < ctx.optionCount) {
        e.preventDefault();
        flashOptionPress(optIdx, ctx.onSelect);
      }
      return;
    }

    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      ctx.onNext();
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      ctx.onNext();
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'Backspace') {
      e.preventDefault();
      ctx.onPrev();
    }
  });

  // Initial instantaneous render (zero preloader)
  render();
})();
