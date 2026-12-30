/* ==========================================================================
   Physics II (PHY211) — Essay Engine (5 Marks — Lecture 10 Geometric Optics)
   Includes:
   - Example 4 (p. 26) & Example 3 (p. 25) from Lecture_10.pdf
   - Visual Sign Code Chunking Card
   - 4-Line Ideal Solution Formatter
   - Interactive Muscle Memory ("اختبر إيدك") Mode
   - Instant Clean-Number Problem Generator
   ========================================================================== */

(function (global) {
  'use strict';

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      var t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }

  function buildProblemData(id, badge, title, xo, f) {
    var den = lcm(f, xo);
    var nf = den / f;
    var nxo = den / xo;
    var diff = nf - nxo; // numerator of 1/xi
    var xi = den / diff;
    var M = -xi / xo;
    var isReal = xi > 0;
    var isUpright = M > 0;

    return {
      id: id,
      badge: badge,
      title: title,
      xo: xo,
      f: f,
      den: den,
      nf: nf,
      nxo: nxo,
      diff: diff,
      xi: xi,
      M: M,
      isReal: isReal,
      isUpright: isUpright,
      typeEn: isReal ? 'Real Image' : 'Virtual Image',
      typeAr: isReal ? 'حقيقية' : 'تخيلية',
      orientEn: isUpright ? 'Upright (erect)' : 'Inverted',
      orientAr: isUpright ? 'معتدلة' : 'مقلوبة',
      prompt:
        'An object is placed ' +
        xo +
        ' cm to the left of a lens with focal length f = ' +
        f +
        ' cm. Find image location, magnification, and image characteristics.'
    };
  }

  var MODEL_PROBLEMS = [
    buildProblemData('ex4', 'Example 4 · ص 26', 'مسألة 1 (الأخيرة حرفياً)', 6, 8),
    buildProblemData('ex3', 'Example 3 · ص 25', 'مسألة 2 (الحالة المكملة)', 12, 8)
  ];

  // Clean integer pairs alternating Virtual (xo < f) and Real (xo > f)
  var GENERATOR_PAIRS = [
    { xo: 4, f: 6 },   // Virtual: xi = -12, M = +3
    { xo: 9, f: 6 },   // Real:    xi = +18, M = -2
    { xo: 5, f: 10 },  // Virtual: xi = -10, M = +2
    { xo: 15, f: 10 }, // Real:    xi = +30, M = -2
    { xo: 8, f: 12 },  // Virtual: xi = -24, M = +3
    { xo: 16, f: 12 }, // Real:    xi = +48, M = -3
    { xo: 10, f: 15 }, // Virtual: xi = -30, M = +3
    { xo: 20, f: 15 }, // Real:    xi = +60, M = -3
    { xo: 9, f: 12 },  // Virtual: xi = -36, M = +4
    { xo: 18, f: 12 }, // Real:    xi = +36, M = -2
    { xo: 6, f: 9 },   // Virtual: xi = -18, M = +3
    { xo: 20, f: 10 }, // Real:    xi = +20, M = -1
    { xo: 15, f: 20 }, // Virtual: xi = -60, M = +4
    { xo: 6, f: 4 }    // Real:    xi = +12, M = -2
  ];

  var state = {
    activePreset: 'ex4', // 'ex4' | 'ex3' | 'gen'
    genIndex: 0,
    genProblem: buildProblemData('gen', 'مولّد فوري', 'مسألة تدريبية', 8, 12),
    mode: 'study', // 'study' | 'practice'
    showGenSolution: true,
    practiceInputs: {
      xi: '',
      type: '',
      M: '',
      orient: ''
    },
    practiceChecked: false
  };

  function getCurrentProblem() {
    if (state.activePreset === 'ex4') return MODEL_PROBLEMS[0];
    if (state.activePreset === 'ex3') return MODEL_PROBLEMS[1];
    return state.genProblem;
  }

  function formatSigned(n) {
    return n > 0 ? '+' + n : String(n);
  }

  function parseNumericInput(val) {
    if (typeof val !== 'string') return NaN;
    var cleaned = val.trim().replace(/\s+/g, '').replace(/cm$/i, '').replace(/^\+/, '');
    if (!cleaned) return NaN;
    return Number(cleaned);
  }

  function renderSolutionLines(p) {
    var diffSign = p.diff > 0 ? '+' : '−';
    var absDiff = Math.abs(p.diff);
    var xiSignStr = formatSigned(p.xi);
    var mSignStr = formatSigned(p.M);
    var typeClass = p.isReal ? 'sig-pos' : 'sig-neg';
    var orientClass = p.isUpright ? 'sig-pos' : 'sig-neg';

    return (
      '<div class="essay-solution" dir="ltr">' +
        '<div class="sol-line">' +
          '<span class="sol-step-tag" dir="rtl">1. القانون</span>' +
          '<code class="sol-math">1/x<sub>o</sub> + 1/x<sub>i</sub> = 1/f</code>' +
        '</div>' +
        '<div class="sol-line">' +
          '<span class="sol-step-tag" dir="rtl">2. موضع الصورة</span>' +
          '<div class="sol-math-wrap">' +
            '<code class="sol-math">1/x<sub>i</sub> = 1/' + p.f + ' − 1/' + p.xo + ' = (' + p.nf + ' − ' + p.nxo + ')/' + p.den + ' = ' + diffSign + absDiff + '/' + p.den + '</code>' +
            '<span class="sol-arrow">⇒</span>' +
            '<strong class="sol-result ' + typeClass + '">x<sub>i</sub> = ' + xiSignStr + ' cm</strong>' +
            '<span class="sol-badge ' + typeClass + '">' + p.typeEn + ' <span dir="rtl">(' + p.typeAr + ')</span></span>' +
          '</div>' +
        '</div>' +
        '<div class="sol-line">' +
          '<span class="sol-step-tag" dir="rtl">3. التكبير</span>' +
          '<div class="sol-math-wrap">' +
            '<code class="sol-math">M = −x<sub>i</sub> / x<sub>o</sub> = −(' + p.xi + ') / ' + p.xo + ' = </code>' +
            '<strong class="sol-result ' + orientClass + '">M = ' + mSignStr + '</strong>' +
          '</div>' +
        '</div>' +
        '<div class="sol-line">' +
          '<span class="sol-step-tag" dir="rtl">4. الاتجاه</span>' +
          '<div class="sol-math-wrap">' +
            '<code class="sol-math">' + (p.M > 0 ? 'M &gt; 0' : 'M &lt; 0') + '</code>' +
            '<span class="sol-arrow">⇒</span>' +
            '<span class="sol-badge ' + orientClass + '">' + p.orientEn + ' <span dir="rtl">(' + p.orientAr + ')</span></span>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderPracticeForm(p) {
    var xiVal = parseNumericInput(state.practiceInputs.xi);
    var mVal = parseNumericInput(state.practiceInputs.M);

    var xiCorrect = state.practiceChecked && !isNaN(xiVal) && Math.abs(xiVal - p.xi) < 0.01;
    var typeCorrect = state.practiceChecked && state.practiceInputs.type === (p.isReal ? 'real' : 'virtual');
    var mCorrect = state.practiceChecked && !isNaN(mVal) && Math.abs(mVal - p.M) < 0.01;
    var orientCorrect = state.practiceChecked && state.practiceInputs.orient === (p.isUpright ? 'upright' : 'inverted');

    var allCorrect = xiCorrect && typeCorrect && mCorrect && orientCorrect;

    function fieldStateClass(isOk) {
      if (!state.practiceChecked) return '';
      return isOk ? 'is-ok' : 'is-bad';
    }

    return (
      '<div class="practice-box">' +
        '<div class="practice-hint-row">' +
          '<span class="practice-law-pill" dir="ltr">1/x<sub>o</sub> + 1/x<sub>i</sub> = 1/f &nbsp;|&nbsp; M = −x<sub>i</sub>/x<sub>o</sub></span>' +
          '<span class="practice-sub">أدخل الناتج بالإشارة (+ أو −) ثم اختر الخصائص</span>' +
        '</div>' +
        '<div class="practice-grid">' +
          '<div class="practice-field ' + fieldStateClass(xiCorrect) + '">' +
            '<label for="essay-input-xi">1) موضع الصورة <span dir="ltr">x<sub>i</sub> (cm)</span></label>' +
            '<input id="essay-input-xi" type="text" inputmode="text" dir="ltr" placeholder="e.g. ' + (p.isReal ? '+24' : '-24') + '" value="' + escapeAttr(state.practiceInputs.xi) + '">' +
            (state.practiceChecked && !xiCorrect
              ? '<div class="field-feedback">الصحيح: <strong dir="ltr">' + formatSigned(p.xi) + ' cm</strong></div>'
              : '') +
          '</div>' +

          '<div class="practice-field ' + fieldStateClass(typeCorrect) + '">' +
            '<label>2) نوع الصورة (من إشارة <span dir="ltr">x<sub>i</sub></span>)</label>' +
            '<div class="choice-pair">' +
              '<button type="button" class="pair-btn ' + (state.practiceInputs.type === 'real' ? 'is-selected' : '') + '" data-field="type" data-val="real">Real (حقيقية)</button>' +
              '<button type="button" class="pair-btn ' + (state.practiceInputs.type === 'virtual' ? 'is-selected' : '') + '" data-field="type" data-val="virtual">Virtual (تخيلية)</button>' +
            '</div>' +
            (state.practiceChecked && !typeCorrect
              ? '<div class="field-feedback">الصحيح: <strong>' + p.typeEn + ' (' + p.typeAr + ')</strong></div>'
              : '') +
          '</div>' +

          '<div class="practice-field ' + fieldStateClass(mCorrect) + '">' +
            '<label for="essay-input-m">3) التكبير <span dir="ltr">M</span></label>' +
            '<input id="essay-input-m" type="text" inputmode="text" dir="ltr" placeholder="e.g. ' + (p.isUpright ? '+4' : '-2') + '" value="' + escapeAttr(state.practiceInputs.M) + '">' +
            (state.practiceChecked && !mCorrect
              ? '<div class="field-feedback">الصحيح: <strong dir="ltr">' + formatSigned(p.M) + '</strong></div>'
              : '') +
          '</div>' +

          '<div class="practice-field ' + fieldStateClass(orientCorrect) + '">' +
            '<label>4) الاتجاه (من إشارة <span dir="ltr">M</span>)</label>' +
            '<div class="choice-pair">' +
              '<button type="button" class="pair-btn ' + (state.practiceInputs.orient === 'upright' ? 'is-selected' : '') + '" data-field="orient" data-val="upright">Upright (معتدلة)</button>' +
              '<button type="button" class="pair-btn ' + (state.practiceInputs.orient === 'inverted' ? 'is-selected' : '') + '" data-field="orient" data-val="inverted">Inverted (مقلوبة)</button>' +
            '</div>' +
            (state.practiceChecked && !orientCorrect
              ? '<div class="field-feedback">الصحيح: <strong>' + p.orientEn + ' (' + p.orientAr + ')</strong></div>'
              : '') +
          '</div>' +
        '</div>' +

        '<div class="practice-actions">' +
          '<button type="button" id="essay-check-btn" class="primary-btn">تحقق من الحل</button>' +
          '<button type="button" id="essay-reset-practice-btn" class="ctrl-btn">إعادة المحاولة</button>' +
          (state.practiceChecked && allCorrect
            ? '<span class="practice-win">إجابة كاملة 5/5 — جاهز للامتحان</span>'
            : '') +
        '</div>' +
      '</div>'
    );
  }

  function escapeAttr(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderEssayTab(container) {
    if (!container) return;
    var p = getCurrentProblem();

    var html =
      '<div class="essay-shell">' +
        '<!-- 1. Chunking Card: Sign Code -->' +
        '<section class="chunk-card" aria-label="شفرة الإشارات">' +
          '<div class="chunk-header">' +
            '<span class="chunk-title">شفرة الإشارات البصرية (تُحفظ في 5 ثوانٍ)</span>' +
            '<span class="chunk-sub">Lecture 10 · Geometric Optics</span>' +
          '</div>' +
          '<div class="chunk-grid" dir="ltr">' +
            '<div class="chunk-item is-pos">' +
              '<span class="chunk-var">x<sub>i</sub> <span class="sign-pill sign-pos">(+)</span></span>' +
              '<span class="chunk-eq">=</span>' +
              '<span class="chunk-meaning">Real <span dir="rtl">(حقيقية)</span></span>' +
            '</div>' +
            '<div class="chunk-item is-neg">' +
              '<span class="chunk-var">x<sub>i</sub> <span class="sign-pill sign-neg">(−)</span></span>' +
              '<span class="chunk-eq">=</span>' +
              '<span class="chunk-meaning">Virtual <span dir="rtl">(تخيلية)</span></span>' +
            '</div>' +
            '<div class="chunk-item is-pos">' +
              '<span class="chunk-var">M <span class="sign-pill sign-pos">(+)</span></span>' +
              '<span class="chunk-eq">=</span>' +
              '<span class="chunk-meaning">Upright <span dir="rtl">(معتدلة)</span></span>' +
            '</div>' +
            '<div class="chunk-item is-neg">' +
              '<span class="chunk-var">M <span class="sign-pill sign-neg">(−)</span></span>' +
              '<span class="chunk-eq">=</span>' +
              '<span class="chunk-meaning">Inverted <span dir="rtl">(مقلوبة)</span></span>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<!-- 2. Problem Selector & Mode Switcher -->' +
        '<div class="essay-toolbar">' +
          '<div class="essay-presets" role="group" aria-label="اختيار مسألة المقالي">' +
            '<button type="button" class="filter-pill ' + (state.activePreset === 'ex4' ? 'is-active' : '') + '" data-essay-preset="ex4">مسألة 1 (Ex 4)</button>' +
            '<button type="button" class="filter-pill ' + (state.activePreset === 'ex3' ? 'is-active' : '') + '" data-essay-preset="ex3">مسألة 2 (Ex 3)</button>' +
            '<button type="button" class="filter-pill ' + (state.activePreset === 'gen' ? 'is-active' : '') + '" data-essay-preset="gen">مسألة جديدة</button>' +
          '</div>' +

          '<div class="essay-modes">' +
            '<button type="button" class="ctrl-btn ' + (state.mode === 'study' ? 'is-active' : '') + '" data-essay-mode="study">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>' +
              '<span>الحل المختصر</span>' +
            '</button>' +
            '<button type="button" class="ctrl-btn ' + (state.mode === 'practice' ? 'is-active' : '') + '" data-essay-mode="practice">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>' +
              '<span>اختبر إيدك</span>' +
            '</button>' +
          '</div>' +
        '</div>' +

        '<!-- 3. Active Essay Card -->' +
        '<article class="essay-card">' +
          '<div class="essay-card-head">' +
            '<div class="essay-badges">' +
              '<span class="source-pill">' + p.badge + '</span>' +
              '<span class="essay-case-pill ' + (p.xo < p.f ? 'is-neg' : 'is-pos') + '" dir="ltr">' +
                'x<sub>o</sub> = ' + p.xo + ' cm ' + (p.xo < p.f ? '&lt;' : '&gt;') + ' f = ' + p.f + ' cm' +
              '</span>' +
            '</div>' +
            (state.activePreset === 'gen'
              ? '<div class="essay-gen-actions">' +
                  '<button type="button" id="essay-new-gen-btn" class="ctrl-btn">' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path><path d="M16 16h5v5"></path></svg>' +
                    '<span>توليد رقم جديد</span>' +
                  '</button>' +
                  (state.mode === 'study'
                    ? '<button type="button" id="essay-toggle-sol-btn" class="ctrl-btn">' +
                        '<span>' + (state.showGenSolution ? 'إخفاء الحل' : 'عرض الحل المختصر') + '</span>' +
                      '</button>'
                    : '') +
                '</div>'
              : '') +
          '</div>' +

          '<div class="essay-prompt" dir="ltr">' + p.prompt + '</div>' +

          (state.mode === 'study'
            ? (state.activePreset !== 'gen' || state.showGenSolution
                ? renderSolutionLines(p)
                : '<div class="essay-hidden-sol"><button type="button" id="essay-reveal-sol-btn" class="primary-btn">عرض الحل المختصر (4 سطور)</button></div>')
            : renderPracticeForm(p)) +
        '</article>' +
      '</div>';

    container.innerHTML = html;
    bindEssayEvents(container);
  }

  function resetPractice() {
    state.practiceInputs = { xi: '', type: '', M: '', orient: '' };
    state.practiceChecked = false;
  }

  function generateNextProblem() {
    var pair = GENERATOR_PAIRS[state.genIndex % GENERATOR_PAIRS.length];
    state.genIndex += 1;
    state.genProblem = buildProblemData(
      'gen-' + state.genIndex,
      'مولّد فوري #' + state.genIndex,
      'مسألة تدريبية',
      pair.xo,
      pair.f
    );
    resetPractice();
  }

  function bindEssayEvents(container) {
    var presetBtns = container.querySelectorAll('[data-essay-preset]');
    for (var i = 0; i < presetBtns.length; i++) {
      presetBtns[i].addEventListener('click', function () {
        var preset = this.getAttribute('data-essay-preset');
        if (preset === 'gen' && state.activePreset === 'gen') {
          generateNextProblem();
        } else if (preset === 'gen') {
          state.activePreset = 'gen';
          state.showGenSolution = false;
          resetPractice();
        } else {
          state.activePreset = preset;
          resetPractice();
        }
        renderEssayTab(container);
      });
    }

    var modeBtns = container.querySelectorAll('[data-essay-mode]');
    for (var j = 0; j < modeBtns.length; j++) {
      modeBtns[j].addEventListener('click', function () {
        state.mode = this.getAttribute('data-essay-mode');
        renderEssayTab(container);
      });
    }

    var newGenBtn = container.querySelector('#essay-new-gen-btn');
    if (newGenBtn) {
      newGenBtn.addEventListener('click', function () {
        generateNextProblem();
        state.showGenSolution = false;
        renderEssayTab(container);
      });
    }

    var toggleSolBtn = container.querySelector('#essay-toggle-sol-btn');
    if (toggleSolBtn) {
      toggleSolBtn.addEventListener('click', function () {
        state.showGenSolution = !state.showGenSolution;
        renderEssayTab(container);
      });
    }

    var revealSolBtn = container.querySelector('#essay-reveal-sol-btn');
    if (revealSolBtn) {
      revealSolBtn.addEventListener('click', function () {
        state.showGenSolution = true;
        renderEssayTab(container);
      });
    }

    var xiInput = container.querySelector('#essay-input-xi');
    if (xiInput) {
      xiInput.addEventListener('input', function () {
        state.practiceInputs.xi = this.value;
      });
      xiInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          state.practiceChecked = true;
          renderEssayTab(container);
        }
      });
    }

    var mInput = container.querySelector('#essay-input-m');
    if (mInput) {
      mInput.addEventListener('input', function () {
        state.practiceInputs.M = this.value;
      });
      mInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          state.practiceChecked = true;
          renderEssayTab(container);
        }
      });
    }

    var pairBtns = container.querySelectorAll('.pair-btn');
    for (var k = 0; k < pairBtns.length; k++) {
      pairBtns[k].addEventListener('click', function () {
        var field = this.getAttribute('data-field');
        var val = this.getAttribute('data-val');
        state.practiceInputs[field] = val;
        renderEssayTab(container);
      });
    }

    var checkBtn = container.querySelector('#essay-check-btn');
    if (checkBtn) {
      checkBtn.addEventListener('click', function () {
        state.practiceChecked = true;
        renderEssayTab(container);
      });
    }

    var resetBtn = container.querySelector('#essay-reset-practice-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        resetPractice();
        renderEssayTab(container);
      });
    }
  }

  global.PHY211_ESSAY = {
    render: renderEssayTab,
    getModelProblems: function () {
      return MODEL_PROBLEMS;
    }
  };
})(window);
