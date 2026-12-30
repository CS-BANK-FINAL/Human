/* ==========================================================================
   Physics II (PHY211) — Complete Verified Question Bank (112 MCQs)
   Sources:
   1. Assignment (1) Answer.pdf        -> 10 questions  (ass1)
   2. Assignment (2) Answer.pdf        -> 30 questions  (ass2)
   3. Assignment 2 Test Bank.pdf       -> 12 questions  (bank2)
   4. Assignments (3,4,) Answer.pdf    -> 20 questions  (ass34)
   5. Assignments (6,7,8,9).pdf        -> 40 questions  (ass69)
   ========================================================================== */

(function (global) {
  'use strict';

  var SVG_ASS2_Q16 =
    '<svg class="q-diagram" viewBox="0 0 280 140" role="img" aria-label="Electric field lines leaving QA and entering QB">' +
      '<defs>' +
        '<marker id="arrow-qa" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
          '<path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="currentColor"></path>' +
        '</marker>' +
      '</defs>' +
      '<g stroke="currentColor" stroke-width="1.5" fill="none" opacity="0.88">' +
        '<path d="M 96 70 L 180 70" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 93 58 C 122 36, 158 36, 187 58" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 93 82 C 122 104, 158 104, 187 82" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 86 54 C 115 12, 165 12, 194 54" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 86 86 C 115 128, 165 128, 194 86" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 68 62 L 24 34" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 66 70 L 18 70" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 68 78 L 24 106" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 76 54 L 54 16" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 76 86 L 54 124" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 256 34 L 214 62" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 262 70 L 216 70" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 256 106 L 214 78" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 226 16 L 206 54" marker-end="url(#arrow-qa)"></path>' +
        '<path d="M 226 124 L 206 86" marker-end="url(#arrow-qa)"></path>' +
      '</g>' +
      '<circle cx="80" cy="70" r="16" class="diag-node"></circle>' +
      '<text x="80" y="75" text-anchor="middle" class="diag-label">Q&#8336;</text>' +
      '<circle cx="200" cy="70" r="16" class="diag-node"></circle>' +
      '<text x="200" y="75" text-anchor="middle" class="diag-label">Q&#8337;</text>' +
    '</svg>';

  var SVG_ASS2_Q28 =
    '<svg class="q-diagram q-diagram-sm" viewBox="0 0 260 110" role="img" aria-label="Two isolated metallic spheres of radius R and 3R each carrying charge Q">' +
      '<circle cx="58" cy="55" r="18" class="diag-sphere"></circle>' +
      '<line x1="58" y1="55" x2="76" y2="55" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2"></line>' +
      '<text x="58" y="51" text-anchor="middle" class="diag-label">Q</text>' +
      '<text x="58" y="96" text-anchor="middle" class="diag-sub">Radius = R</text>' +
      '<circle cx="182" cy="55" r="38" class="diag-sphere"></circle>' +
      '<line x1="182" y1="55" x2="220" y2="55" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2"></line>' +
      '<text x="182" y="51" text-anchor="middle" class="diag-label">Q</text>' +
      '<text x="182" y="104" text-anchor="middle" class="diag-sub">Radius = 3R</text>' +
    '</svg>';

  function fracHtml(num, den) {
    return '<span class="math-frac"><span class="math-num">' + num + '</span><span class="math-den">' + den + '</span></span>';
  }

  global.PHY211_SOURCES = [
    { id: 'all', label: 'الكل', count: 112 },
    { id: 'ass1', label: 'Ass 1', count: 10 },
    { id: 'ass2', label: 'Ass 2', count: 30 },
    { id: 'bank2', label: 'Ass 2 Bank', count: 12 },
    { id: 'ass34', label: 'Ass 3,4', count: 20 },
    { id: 'ass69', label: 'Ass 6–9', count: 40 }
  ];

  global.PHY211_QUESTIONS = [
    /* ======================================================================
       SET 1: Assignment (1) Answer.pdf — 10 Questions
       ====================================================================== */
    {
      id: 'ass1-1',
      source: 'ass1',
      sourceLabel: 'Ass 1',
      num: 1,
      qHtml: 'A plastic rod is <mark class="kw">rubbed</mark> with a piece of animal fur. The plastic rod <mark class="kw">acquires a negative charge</mark> during this process. Which of the following is true about the charge on the piece of fur?',
      options: [
        { letter: 'A', html: 'It acquires a positive charge but greater in magnitude than the rod' },
        { letter: 'B', html: 'It acquires a positive charge but less in magnitude than the rod' },
        { letter: 'C', html: 'It acquires a <mark class="kw">positive charge with the same magnitude</mark> as the rod' },
        { letter: 'D', html: 'Does not acquire any charge' }
      ],
      answer: 'C',
      hook: 'حفظ الشحنة: شحنة موجبة مساوية في المقدار'
    },
    {
      id: 'ass1-2',
      source: 'ass1',
      sourceLabel: 'Ass 1',
      num: 2,
      qHtml: 'Two positive charges with magnitudes <mark class="kw">4Q and Q</mark> are separated by a distance r. Which of the following statements is true?',
      options: [
        { letter: 'A', html: 'The charge with a greater magnitude exerts a larger force on the small charge' },
        { letter: 'B', html: 'The charge with a greater magnitude exerts a smaller force on the small charge' },
        { letter: 'C', html: 'The forces on each charge are the <mark class="kw">same in magnitude and opposite in direction</mark>' },
        { letter: 'D', html: 'The forces on each charge are the same in magnitude and pointing in the same direction' }
      ],
      answer: 'C',
      hook: 'نيوتن الثالث: القوتان متساويتان ومتعاكستان دائماً'
    },
    {
      id: 'ass1-3',
      source: 'ass1',
      sourceLabel: 'Ass 1',
      num: 3,
      qHtml: 'Two positive charges Q<sub>1</sub> and Q<sub>2</sub> are separated by a distance r. The charges repel each other with a force F. If the magnitude of <mark class="kw">each charge is doubled</mark> and the distance stays unchanged what is the new force between the charges?',
      options: [
        { letter: 'A', html: 'F' },
        { letter: 'B', html: '2 F' },
        { letter: 'C', html: '<mark class="kw">4 F</mark>' },
        { letter: 'D', html: 'F/4' }
      ],
      answer: 'C',
      hook: 'F ∝ Q₁Q₂ | مضاعفة الشحنتين = 2×2 = 4F'
    },
    {
      id: 'ass1-4',
      source: 'ass1',
      sourceLabel: 'Ass 1',
      num: 4,
      qHtml: 'Two positive charges Q<sub>1</sub> and Q<sub>2</sub> are separated by a distance r. The charges repel each other with a force F. If the distance between the charges is <mark class="kw">cut to one-fourth</mark> what is the new force acting on each charge?',
      options: [
        { letter: 'A', html: '<mark class="kw">16 F</mark>' },
        { letter: 'B', html: '2 F' },
        { letter: 'C', html: '4 F' },
        { letter: 'D', html: 'F/4' }
      ],
      answer: 'A',
      hook: 'F ∝ 1/r² | ربع المسافة = ×16 قوة'
    },
    {
      id: 'ass1-5',
      source: 'ass1',
      sourceLabel: 'Ass 1',
      num: 5,
      qHtml: 'Two charges Q<sub>1</sub> and −Q<sub>2</sub> are separated by a distance r. The charges attract each other with a force F. What is the new force between the charges if the <mark class="kw">distance is tripled</mark>?',
      options: [
        { letter: 'A', html: '3 F' },
        { letter: 'B', html: '9 F' },
        { letter: 'C', html: 'F/6' },
        { letter: 'D', html: '<mark class="kw">F/9</mark>' }
      ],
      answer: 'D',
      hook: 'F ∝ 1/r² | 3 أضعاف المسافة = F/9'
    },
    {
      id: 'ass1-6',
      source: 'ass1',
      sourceLabel: 'Ass 1',
      num: 6,
      qHtml: 'Two charges Q<sub>1</sub> and −Q<sub>2</sub> are separated by a distance r. The charges attract each other with a force F. What is the new force between the charges if the distance is <mark class="kw">cut to one-fourth</mark> and the magnitude of <mark class="kw">each charge is doubled</mark>?',
      options: [
        { letter: 'A', html: '16 F' },
        { letter: 'B', html: '<mark class="kw">64 F</mark>' },
        { letter: 'C', html: '48 F' },
        { letter: 'D', html: 'F/16' }
      ],
      answer: 'B',
      hook: 'F ∝ Q₁Q₂/r² | (2×2) ÷ (1/4)² = 64F'
    },
    {
      id: 'ass1-7',
      source: 'ass1',
      sourceLabel: 'Ass 1',
      num: 7,
      qHtml: 'A positively charged sphere with a charge of <mark class="kw">+8Q</mark> is separated from a negatively charged sphere <mark class="kw">−2Q</mark> by a distance r. The spheres <mark class="kw">briefly touch</mark> each other and move to the original distance r. What is the new charge on each sphere after they move to the distance r?',
      options: [
        { letter: 'A', html: 'Q' },
        { letter: 'B', html: '2 Q' },
        { letter: 'C', html: '<mark class="kw">3 Q</mark>' },
        { letter: 'D', html: 'Q/4' }
      ],
      answer: 'C',
      hook: 'التلامس = المتوسط | (+8Q − 2Q)/2 = 3Q'
    },
    {
      id: 'ass1-8',
      source: 'ass1',
      sourceLabel: 'Ass 1',
      num: 8,
      qHtml: 'SI unit of <mark class="kw">permittivity of free space</mark> is',
      options: [
        { letter: 'A', html: 'C<sup>2</sup> N<sup>−2</sup> m<sup>−1</sup>' },
        { letter: 'B', html: '<mark class="kw">C<sup>2</sup>N<sup>−1</sup> m<sup>−2</sup></mark>' },
        { letter: 'C', html: 'C<sup>2</sup> N m<sup>2</sup>' },
        { letter: 'D', html: 'C N<sup>−1</sup> m<sup>−2</sup>' }
      ],
      answer: 'B',
      hook: 'ε₀ = q²/(4πFr²) → C²N⁻¹m⁻²'
    },
    {
      id: 'ass1-9',
      source: 'ass1',
      sourceLabel: 'Ass 1',
      num: 9,
      qHtml: 'Where an electric charge <mark class="kw">experiences a force</mark>, there is an …...',
      options: [
        { letter: 'A', html: '<mark class="kw">Electric Field</mark>' },
        { letter: 'B', html: 'Magnetic Field' },
        { letter: 'C', html: 'Electric current' },
        { letter: 'D', html: 'Conventional current' }
      ],
      answer: 'A',
      hook: 'قوة على شحنة ساكنة = Electric Field'
    },
    {
      id: 'ass1-10',
      source: 'ass1',
      sourceLabel: 'Ass 1',
      num: 10,
      qHtml: 'The force between two charges is <mark class="kw">120 N</mark>. If the <mark class="kw">distance between the charges is doubled</mark>, the force will be',
      options: [
        { letter: 'A', html: '60 N' },
        { letter: 'B', html: '<mark class="kw">30 N</mark>' },
        { letter: 'C', html: '40 N' },
        { letter: 'D', html: '15 N' }
      ],
      answer: 'B',
      hook: 'مضاعفة المسافة = ربع القوة | 120÷4 = 30N'
    },

    /* ======================================================================
       SET 2: Assignment (2) Answer.pdf — 30 Questions
       ====================================================================== */
    {
      id: 'ass2-1',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 1,
      qHtml: 'Which one of the following is the <mark class="kw">unit of electric field</mark>?',
      options: [
        { letter: 'A', html: 'Coulomb' },
        { letter: 'B', html: 'Newton' },
        { letter: 'C', html: 'Volt' },
        { letter: 'D', html: '<mark class="kw">N/C</mark>' }
      ],
      answer: 'D',
      hook: 'E = F/q → الوحدة N/C'
    },
    {
      id: 'ass2-2',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 2,
      qHtml: 'Three charges <mark class="kw">+3q, +q, and Q</mark> are placed on a straight line with equal separation. In order to make the <mark class="kw">net force on q to be zero</mark>, the value of Q will be:',
      options: [
        { letter: 'A', html: '<mark class="kw">+3q</mark>' },
        { letter: 'B', html: '+2q' },
        { letter: 'C', html: '−3q' },
        { letter: 'D', html: '−4q' }
      ],
      answer: 'A',
      hook: 'اتزان الشحنة الوسطى بمسافة متساوية ← Q = +3q'
    },
    {
      id: 'ass2-3',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 3,
      qHtml: 'The <mark class="kw">conventional direction</mark> of electric field is…….',
      options: [
        { letter: 'A', html: '<mark class="kw">Positive to negative</mark>' },
        { letter: 'B', html: 'Negative to positive' },
        { letter: 'C', html: 'No specific direction' },
        { letter: 'D', html: 'Direction cannot be determined' }
      ],
      answer: 'A',
      hook: 'الاتجاه الاصطلاحي: من الموجب إلى السالب'
    },
    {
      id: 'ass2-4',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 4,
      qHtml: 'Electric field <mark class="kw">originates</mark> at ………',
      options: [
        { letter: 'A', html: '<mark class="kw">Positive charge</mark>' },
        { letter: 'B', html: 'Negative charge' },
        { letter: 'C', html: 'Neither positive nor negative' },
        { letter: 'D', html: 'Both positive and negative' }
      ],
      answer: 'A',
      hook: 'Originates = ينبع من الشحنة الموجبة'
    },
    {
      id: 'ass2-5',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 5,
      qHtml: 'Electric field <mark class="kw">terminates</mark> at ……',
      options: [
        { letter: 'A', html: 'Positive charge' },
        { letter: 'B', html: '<mark class="kw">Negative charge</mark>' },
        { letter: 'C', html: 'Neither positive nor negative' },
        { letter: 'D', html: 'Both positive and negative' }
      ],
      answer: 'B',
      hook: 'Terminates = ينتهي عند الشحنة السالبة'
    },
    {
      id: 'ass2-6',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 6,
      qHtml: 'Which among the following statements is <mark class="kw">true with regard to electric field lines</mark>?',
      options: [
        { letter: 'A', html: 'Electric field lines always intersect' },
        { letter: 'B', html: 'Electric field lines may or may not intersect' },
        { letter: 'C', html: 'Electric field lines can be seen' },
        { letter: 'D', html: 'Electric field lines <mark class="kw">never intersect</mark>' }
      ],
      answer: 'D',
      hook: 'خطوط المجال لا تتقاطع أبداً (never intersect)'
    },
    {
      id: 'ass2-7',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 7,
      qHtml: 'In <mark class="kw">uniform fields</mark>, all points have ………. field strength.',
      options: [
        { letter: 'A', html: 'Zero' },
        { letter: 'B', html: '<mark class="kw">Same</mark>' },
        { letter: 'C', html: 'Infinity' },
        { letter: 'D', html: 'Different' }
      ],
      answer: 'B',
      hook: 'المجال المنتظم = نفس الشدة (Same)'
    },
    {
      id: 'ass2-8',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 8,
      qHtml: 'Which, among the following is the <mark class="kw">correct expression for an electric field</mark>?',
      options: [
        { letter: 'A', html: 'E=F/C' },
        { letter: 'B', html: 'E=F*C' },
        { letter: 'C', html: '<mark class="kw">E=F/Q</mark>' },
        { letter: 'D', html: 'E=F*Q' }
      ],
      answer: 'C',
      hook: 'المجال = القوة مقسومة على الشحنة (E=F/Q)'
    },
    {
      id: 'ass2-9',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 9,
      qHtml: 'Which of the following statements is <mark class="kw">not true</mark> about Gauss’s law?',
      options: [
        { letter: 'A', html: 'Gauss’s law is true for any closed surface.' },
        { letter: 'B', html: 'The term q on the right side of Gauss’s law includes the sum of all charges enclosed by the surface.' },
        { letter: 'C', html: 'Gauss’s law is <mark class="kw">not much useful</mark> in calculating electrostatic field when the system has some symmetry.' },
        { letter: 'D', html: 'Gauss’s law is based on the inverse square dependence on distance contained in the coulomb’s law.' }
      ],
      answer: 'C',
      hook: 'جاوس مفيد جداً عند التماثل (عكس العبارة)'
    },
    {
      id: 'ass2-10',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 10,
      qHtml: 'Electric field lines <mark class="kw">provide information</mark> about ……………',
      options: [
        { letter: 'A', html: 'field strength' },
        { letter: 'B', html: 'direction' },
        { letter: 'C', html: 'nature of charge' },
        { letter: 'D', html: '<mark class="kw">all of these</mark>' }
      ],
      answer: 'D',
      hook: 'الخطوط تحدد الشدة والاتجاه ونوع الشحنة'
    },
    {
      id: 'ass2-11',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 11,
      qHtml: 'The SI unit of <mark class="kw">electric flux</mark> is …….',
      options: [
        { letter: 'A', html: 'N C<sup>−1</sup> m<sup>−2</sup>' },
        { letter: 'B', html: 'N C m<sup>−2</sup>' },
        { letter: 'C', html: 'N C<sup>−2</sup> m<sup>2</sup>' },
        { letter: 'D', html: '<mark class="kw">N C<sup>−1</sup> m<sup>2</sup></mark>' }
      ],
      answer: 'D',
      hook: 'Φ = E·A → (N/C)·m² = N C⁻¹ m²'
    },
    {
      id: 'ass2-12',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 12,
      qHtml: 'Consider a region inside which, there are various types of charges, but the <mark class="kw">total charge is zero</mark>. At points outside the region',
      options: [
        { letter: 'A', html: 'the electric field is necessarily zero.' },
        { letter: 'B', html: 'the electric field is due to the dipole moment of the charge distribution only.' },
        { letter: 'C', html: 'the dominant electric field is <mark class="kw">inversely proportional to r<sup>3</sup></mark>, (distance from origin).' },
        { letter: 'D', html: 'the work done to move a charged particle along a closed path, away from the region will not be zero.' }
      ],
      answer: 'C',
      hook: 'مجموع الشحنة صفر = ثنائي قطب ← E ∝ 1/r³'
    },
    {
      id: 'ass2-13',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 13,
      qHtml: 'SI unit of <mark class="kw">permittivity of free space</mark> is ……',
      options: [
        { letter: 'A', html: 'Farad' },
        { letter: 'B', html: 'Weber' },
        { letter: 'C', html: '<mark class="kw">C<sup>2</sup>N<sup>−1</sup> m<sup>−2</sup></mark>' },
        { letter: 'D', html: 'N m<sup>2</sup>C<sup>−2</sup>' }
      ],
      answer: 'C',
      hook: 'ε₀ → C²N⁻¹ m⁻² (عكس ثابت كولوم k)'
    },
    {
      id: 'ass2-14',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 14,
      qHtml: 'A point charge Q is far from all other charges. At a distance of 2 m from Q, the electric field is <mark class="kw">20 N/C</mark>. What is the force a charge of <mark class="kw">5 Coulombs</mark> feels?',
      options: [
        { letter: 'A', html: '4 N' },
        { letter: 'B', html: '<mark class="kw">100 N</mark>' },
        { letter: 'C', html: '40 N' },
        { letter: 'D', html: '10 N' }
      ],
      answer: 'B',
      hook: 'F = qE = 5 × 20 = 100 N'
    },
    {
      id: 'ass2-15',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 15,
      qHtml: 'An electrostatic force of <mark class="kw">2 × 10<sup>2</sup></mark> newtons is exerted on a charge of <mark class="kw">4 coulomb</mark> at point P in an electric field. The magnitude of the electric field intensity at P is',
      options: [
        { letter: 'A', html: '8 × 10<sup>2</sup> N/C' },
        { letter: 'B', html: '5 N/C' },
        { letter: 'C', html: '2 × 10<sup>−2</sup> N/C' },
        { letter: 'D', html: '<mark class="kw">50 N/C</mark>' }
      ],
      answer: 'D',
      hook: 'E = F/q = 200 / 4 = 50 N/C'
    },
    {
      id: 'ass2-16',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 16,
      qHtml: 'Q<sub>A</sub> and Q<sub>B</sub> are two charges creating an electric field. <mark class="kw">Based on the electric field lines</mark>, we can conclude',
      diagram: SVG_ASS2_Q16,
      options: [
        { letter: 'A', html: 'Q<sub>A</sub> and Q<sub>B</sub> are both positive' },
        { letter: 'B', html: 'Q<sub>A</sub> and Q<sub>B</sub> are both negative' },
        { letter: 'C', html: '<mark class="kw">Q<sub>A</sub> is positive and Q<sub>B</sub> is negative</mark>' },
        { letter: 'D', html: 'Q<sub>A</sub> is negative and Q<sub>B</sub> is positive' }
      ],
      answer: 'C',
      hook: 'الخطوط تخرج من QA (+) وتدخل QB (−)'
    },
    {
      id: 'ass2-17',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 17,
      qHtml: 'Gauss Law states that the total electric flux out of a closed surface is equal to the <mark class="kw">charge enclosed divided by the permittivity</mark>.',
      options: [
        { letter: 'A', html: '<mark class="kw">True</mark>' },
        { letter: 'B', html: 'False' },
        { letter: 'C', html: 'Can be true or false' },
        { letter: 'D', html: 'Can not say' }
      ],
      answer: 'A',
      hook: 'Φ = q_in / ε₀ ← نص قانون جاوس صحيح'
    },
    {
      id: 'ass2-18',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 18,
      qHtml: 'In Gauss law formula, <mark class="kw">Q stands for</mark>?',
      options: [
        { letter: 'A', html: 'The electric constant' },
        { letter: 'B', html: '<mark class="kw">Total charge within the given surface</mark>' },
        { letter: 'C', html: 'Magnetic field' },
        { letter: 'D', html: 'None of these' }
      ],
      answer: 'B',
      hook: 'Q في جاوس = الشحنة المحصورة داخل السطح'
    },
    {
      id: 'ass2-19',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 19,
      qHtml: 'If there are <mark class="kw">no charges enclosed</mark> by a surface, then the net electric flux?',
      options: [
        { letter: 'A', html: '1' },
        { letter: 'B', html: '−1' },
        { letter: 'C', html: '<mark class="kw">0</mark>' },
        { letter: 'D', html: 'infinite' }
      ],
      answer: 'C',
      hook: 'q_in = 0 ← صافي التدفق = 0'
    },
    {
      id: 'ass2-20',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 20,
      qHtml: 'The Gaussian surface for a <mark class="kw">line charge</mark> will be……',
      options: [
        { letter: 'A', html: 'Sphere' },
        { letter: 'B', html: 'Cube' },
        { letter: 'C', html: '<mark class="kw">Cylinder</mark>' },
        { letter: 'D', html: 'Rectangle' }
      ],
      answer: 'C',
      hook: 'شحنة خطية (Line) ← سطح جاوس أسطوانة'
    },
    {
      id: 'ass2-21',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 21,
      qHtml: 'In Gauss Theorem, Number of electric field lines <mark class="kw">entering the surface</mark> is ……….. the field lines leaving the surface.',
      options: [
        { letter: 'A', html: 'Greater than' },
        { letter: 'B', html: 'Less than' },
        { letter: 'C', html: '<mark class="kw">Equal to</mark>' },
        { letter: 'D', html: 'None of these' }
      ],
      answer: 'C',
      hook: 'دون شحنة محصورة: الخطوط الداخلة = الخارجة'
    },
    {
      id: 'ass2-22',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 22,
      qHtml: 'A uniformly charged conducting sphere of <mark class="kw">4.4 m diameter</mark> has a surface charge density of <mark class="kw">60 μC m<sup>−2</sup></mark>. The charge on the sphere is',
      options: [
        { letter: 'A', html: '7.3 × 10<sup>−3</sup> C' },
        { letter: 'B', html: '3.7 × 10<sup>−6</sup> C' },
        { letter: 'C', html: '7.3 × 10<sup>−6</sup> C' },
        { letter: 'D', html: '<mark class="kw">3.7 × 10<sup>−3</sup> C</mark>' }
      ],
      answer: 'D',
      hook: 'r=2.2m | Q = σ·4πr² = 3.7×10⁻³ C'
    },
    {
      id: 'ass2-23',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 23,
      qHtml: 'A point charge <mark class="kw">2nC</mark> is located at origin. What is the potential at <mark class="kw">(1,0,0)</mark>?',
      options: [
        { letter: 'A', html: '12 V' },
        { letter: 'B', html: '14 V' },
        { letter: 'C', html: '16 V' },
        { letter: 'D', html: '<mark class="kw">18 V</mark>' }
      ],
      answer: 'D',
      hook: 'V = kq/r = 9×10⁹ × 2×10⁻⁹ / 1 = 18V'
    },
    {
      id: 'ass2-24',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 24,
      qHtml: 'How much work is done in moving a charge of <mark class="kw">2C</mark> across two points having a potential difference of <mark class="kw">5V</mark>?',
      options: [
        { letter: 'A', html: '0.4 J' },
        { letter: 'B', html: '2.5 J' },
        { letter: 'C', html: '<mark class="kw">10 J</mark>' },
        { letter: 'D', html: '20 J' }
      ],
      answer: 'C',
      hook: 'W = qΔV = 2 × 5 = 10 J'
    },
    {
      id: 'ass2-25',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 25,
      qHtml: '<mark class="kw">1 volt</mark> is equivalent to ……',
      options: [
        { letter: 'A', html: 'Newton/sec' },
        { letter: 'B', html: 'Newton/ Coulomb' },
        { letter: 'C', html: '<mark class="kw">Joule/ Coulomb</mark>' },
        { letter: 'D', html: 'Joule/sec' }
      ],
      answer: 'C',
      hook: 'V = W/q → Joule / Coulomb'
    },
    {
      id: 'ass2-26',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 26,
      qHtml: 'If the charge is placed <mark class="kw">at infinity</mark>, its potential is',
      options: [
        { letter: 'A', html: '<mark class="kw">zero</mark>' },
        { letter: 'B', html: 'infinite' },
        { letter: 'C', html: '1' },
        { letter: 'D', html: '−1' }
      ],
      answer: 'A',
      hook: 'V = kq/∞ = zero'
    },
    {
      id: 'ass2-27',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 27,
      qHtml: 'If we move a <mark class="kw">positive charge to a positive plate</mark>, then potential energy of charge is…….',
      options: [
        { letter: 'A', html: 'decreased' },
        { letter: 'B', html: '<mark class="kw">increased</mark>' },
        { letter: 'C', html: 'remains constant' },
        { letter: 'D', html: 'dissipated' }
      ],
      answer: 'B',
      hook: 'دفع موجب نحو موجب (ضد التنافر) = يزيد U'
    },
    {
      id: 'ass2-28',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 28,
      qHtml: 'Two isolated metallic spheres, one with a <mark class="kw">radius R</mark> and another with a <mark class="kw">radius 3R</mark>, each carries a charge Q uniformly distributed over the entire surface. Which sphere stores <mark class="kw">more electric energy (U)</mark>?',
      diagram: SVG_ASS2_Q28,
      options: [
        { letter: 'A', html: 'the <mark class="kw">smaller sphere</mark>' },
        { letter: 'B', html: 'the larger sphere' },
        { letter: 'C', html: 'both have the same energy' },
        { letter: 'D', html: 'needs more information' }
      ],
      answer: 'A',
      hook: 'U = kQ²/2R | نصف القطر الأصغر = طاقة أكبر'
    },
    {
      id: 'ass2-29',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 29,
      qHtml: 'The energy a charge-field system gains or loses when a <mark class="kw">charge of magnitude e</mark> is moved through a potential difference of <mark class="kw">1 volt</mark>.',
      options: [
        { letter: 'A', html: 'Potential energy' },
        { letter: 'B', html: 'Kinetic energy' },
        { letter: 'C', html: '<mark class="kw">Electron-volt</mark>' },
        { letter: 'D', html: 'Electrical power' }
      ],
      answer: 'C',
      hook: 'e × 1V = تعريف Electron-volt'
    },
    {
      id: 'ass2-30',
      source: 'ass2',
      sourceLabel: 'Ass 2',
      num: 30,
      qHtml: '<mark class="kw">Gauss’s Law</mark> can be represented as ….',
      options: [
        { letter: 'A', html: '∮ E · dA = <mark class="kw">' + fracHtml('q<sub>in</sub>', 'ε<sub>0</sub>') + '</mark>' },
        { letter: 'B', html: '∮ E · dA = ' + fracHtml('ε<sub>0</sub>', 'q<sub>in</sub>') },
        { letter: 'C', html: '∮ φ · dA = ' + fracHtml('q<sub>in</sub>', 'ε<sub>0</sub>') },
        { letter: 'D', html: '∮ φ · dA = ' + fracHtml('ε<sub>0</sub>', 'q<sub>in</sub>') }
      ],
      answer: 'A',
      hook: 'جاوس: ∮ E·dA = q_in / ε₀ (E بالبسط)'
    },

    /* ======================================================================
       SET 3: Assignment 2 Test Bank.pdf — 12 Questions
       ====================================================================== */
    {
      id: 'bank2-1',
      source: 'bank2',
      sourceLabel: 'Ass 2 Bank',
      num: 1,
      qHtml: 'What is the magnitude of the electric field <mark class="kw">30.0 cm</mark> from a point charge of <mark class="kw">0.35 μC</mark>?',
      options: [
        { letter: 'A', html: '1.2 × 10<sup>−2</sup> N/C' },
        { letter: 'B', html: '9.5 × 10<sup>4</sup> N/C' },
        { letter: 'C', html: '9.5 × 10<sup>−4</sup> N/C' },
        { letter: 'D', html: '<mark class="kw">3.5 × 10<sup>4</sup> N/C</mark>' },
        { letter: 'E', html: '1.1 × 10<sup>4</sup> N/C' }
      ],
      answer: 'D',
      hook: 'E = kq/r² = 9×10⁹×0.35×10⁻⁶ / 0.09 = 3.5×10⁴'
    },
    {
      id: 'bank2-2',
      source: 'bank2',
      sourceLabel: 'Ass 2 Bank',
      num: 2,
      qHtml: 'The electric field has a magnitude of <mark class="kw">3.00 N/C</mark> at a distance of <mark class="kw">60.0 cm</mark> from a point charge. What is the charge?',
      options: [
        { letter: 'A', html: '3.00 nC' },
        { letter: 'B', html: '1.40 nC' },
        { letter: 'C', html: '<mark class="kw">120 pC</mark>' },
        { letter: 'D', html: '12.0 μC' },
        { letter: 'E', html: '36.0 mC' }
      ],
      answer: 'C',
      hook: 'q = Er²/k = 3×0.36 / 9×10⁹ = 120 pC'
    },
    {
      id: 'bank2-3',
      source: 'bank2',
      sourceLabel: 'Ass 2 Bank',
      num: 3,
      qHtml: 'A <mark class="kw">3.7 pC</mark> charge experiences a force of <mark class="kw">8.1 × 10<sup>−7</sup> N</mark> in an electric field. What is the magnitude of the electric field?',
      options: [
        { letter: 'A', html: '1.2 × 10<sup>−3</sup> N/C' },
        { letter: 'B', html: '3.00 × 10<sup>5</sup> N/C' },
        { letter: 'C', html: '12 N/C' },
        { letter: 'D', html: '4.3 × 10<sup>−6</sup> N/C' },
        { letter: 'E', html: '<mark class="kw">2.2 × 10<sup>5</sup> N/C</mark>' }
      ],
      answer: 'E',
      hook: 'E = F/q = 8.1×10⁻⁷ / 3.7×10⁻¹² = 2.2×10⁵'
    },
    {
      id: 'bank2-4',
      source: 'bank2',
      sourceLabel: 'Ass 2 Bank',
      num: 4,
      qHtml: 'In a diagram of electric field lines, what is represented by <mark class="kw">lines that are drawn closer together</mark>?',
      options: [
        { letter: 'A', html: 'a more positive field' },
        { letter: 'B', html: 'a more negative field' },
        { letter: 'C', html: 'nothing (artistic license)' },
        { letter: 'D', html: 'a <mark class="kw">stronger field</mark>' },
        { letter: 'E', html: 'a weaker field' }
      ],
      answer: 'D',
      hook: 'تزاحم وتقارب الخطوط = مجال أقوى'
    },
    {
      id: 'bank2-5',
      source: 'bank2',
      sourceLabel: 'Ass 2 Bank',
      num: 5,
      qHtml: 'In a diagram of electric field lines, q<sub>1</sub> has <mark class="kw">9 lines going into it</mark> and q<sub>2</sub> has <mark class="kw">27 lines going out of it</mark>. If one of the charges is <mark class="kw">−40 mC</mark>, which of the following could be the other one?',
      options: [
        { letter: 'A', html: '18.0 mC' },
        { letter: 'B', html: '<mark class="kw">120 mC</mark>' },
        { letter: 'C', html: '−120 mC' },
        { letter: 'D', html: '−18.0 mC' },
        { letter: 'E', html: 'none of these choices are correct' }
      ],
      answer: 'B',
      hook: '27/9 = 3 أضعاف وإشارة موجبة ← +120 mC'
    },
    {
      id: 'bank2-6',
      source: 'bank2',
      sourceLabel: 'Ass 2 Bank',
      num: 6,
      qHtml: 'A <mark class="kw">proton</mark> is moving in an electric field. The <mark class="kw">direction of the acceleration</mark> of the proton is',
      options: [
        { letter: 'A', html: 'in the direction the proton is moving.' },
        { letter: 'B', html: 'perpendicular to the direction the proton is moving.' },
        { letter: 'C', html: '<mark class="kw">in the direction of the electric field</mark>.' },
        { letter: 'D', html: 'opposite the direction of the electric field.' },
        { letter: 'E', html: 'opposite the direction the proton is moving.' }
      ],
      answer: 'C',
      hook: 'البروتون (+) يتسارع في نفس اتجاه المجال'
    },
    {
      id: 'bank2-7',
      source: 'bank2',
      sourceLabel: 'Ass 2 Bank',
      num: 7,
      qHtml: 'A long wire with uniform <mark class="kw">linear charge density 1.35 nC/m</mark> is surrounded by a concentric cylindrical surface of length 1.60 m and <mark class="kw">radius 23.6 cm</mark>. What is the magnitude of the electric field at the curved surface of the cylinder?',
      options: [
        { letter: 'A', html: '51.5 N/C' },
        { letter: 'B', html: '<mark class="kw">103 N/C</mark>' },
        { letter: 'C', html: '0.0' },
        { letter: 'D', html: '436 N/C' },
        { letter: 'E', html: '135 N/C' }
      ],
      answer: 'B',
      hook: 'E = 2kλ/r = 2×9×10⁹×1.35×10⁻⁹ / 0.236 = 103'
    },
    {
      id: 'bank2-8',
      source: 'bank2',
      sourceLabel: 'Ass 2 Bank',
      num: 8,
      qHtml: 'A conducting sphere of <mark class="kw">radius 10.0 cm</mark> holds a net charge of <mark class="kw">4.4 μC</mark>. What is the surface charge density?',
      options: [
        { letter: 'A', html: '1.1 × 10<sup>−5</sup> C/m<sup>2</sup>' },
        { letter: 'B', html: '5.6 × 10<sup>−3</sup> C/m<sup>2</sup>' },
        { letter: 'C', html: '<mark class="kw">3.5 × 10<sup>−5</sup> C/m<sup>2</sup></mark>' },
        { letter: 'D', html: '0.0' },
        { letter: 'E', html: '2.2 × 10<sup>−4</sup> C/m<sup>2</sup>' }
      ],
      answer: 'C',
      hook: 'σ = Q/(4πr²) = 4.4×10⁻⁶ / (4π×0.01) = 3.5×10⁻⁵'
    },
    {
      id: 'bank2-9',
      source: 'bank2',
      sourceLabel: 'Ass 2 Bank',
      num: 9,
      qHtml: 'What is the total <mark class="kw">electric flux</mark> through a closed surface containing a <mark class="kw">2.0 μC</mark> charge?',
      options: [
        { letter: 'A', html: '0' },
        { letter: 'B', html: '1.8 × 10<sup>4</sup> N·m<sup>2</sup>/C' },
        { letter: 'C', html: '<mark class="kw">2.3 × 10<sup>5</sup> N·m<sup>2</sup>/C</mark>' },
        { letter: 'D', html: '1.4 × 10<sup>5</sup> N·m<sup>2</sup>/C' },
        { letter: 'E', html: '4.5 × 10<sup>3</sup> N·m<sup>2</sup>/C' }
      ],
      answer: 'C',
      hook: 'Φ = q/ε₀ = 2×10⁻⁶ / 8.85×10⁻¹² = 2.3×10⁵'
    },
    {
      id: 'bank2-10',
      source: 'bank2',
      sourceLabel: 'Ass 2 Bank',
      num: 10,
      qHtml: 'We find from Gauss\'s law that the <mark class="kw">flux through a closed surface</mark>',
      options: [
        { letter: 'A', html: 'is zero.' },
        { letter: 'B', html: 'is less the larger the closed surface.' },
        { letter: 'C', html: 'is <mark class="kw">proportional to the net charge enclosed</mark>.' },
        { letter: 'D', html: 'is proportional to the square root of the charge enclosed.' },
        { letter: 'E', html: 'is inversely proportional to the net charge enclosed.' }
      ],
      answer: 'C',
      hook: 'Φ = q_enclosed / ε₀ (طردي مع صافي الشحنة)'
    },
    {
      id: 'bank2-11',
      source: 'bank2',
      sourceLabel: 'Ass 2 Bank',
      num: 11,
      qHtml: 'An <mark class="kw">electric dipole</mark> is surrounded by a closed surface with the surface nearer to the negative end of the dipole than the positive end. The flux through the surface is',
      options: [
        { letter: 'A', html: 'inversely proportional to the positive charge.' },
        { letter: 'B', html: 'negative.' },
        { letter: 'C', html: 'proportional to the negative charge.' },
        { letter: 'D', html: 'positive.' },
        { letter: 'E', html: '<mark class="kw">zero</mark>.' }
      ],
      answer: 'E',
      hook: 'ثنائي القطب (+q و −q) محصلته صفر ← Φ = 0'
    },
    {
      id: 'bank2-12',
      source: 'bank2',
      sourceLabel: 'Ass 2 Bank',
      num: 12,
      qHtml: 'The symbols <mark class="kw">ρ, λ, and σ</mark> are used to represent, respectively, the charge density per unit',
      options: [
        { letter: 'A', html: 'area, length, and volume.' },
        { letter: 'B', html: 'length, volume, and area.' },
        { letter: 'C', html: '<mark class="kw">volume, length, and area</mark>.' },
        { letter: 'D', html: 'volume, area, and length.' },
        { letter: 'E', html: 'area, volume, and length.' }
      ],
      answer: 'C',
      hook: 'ρ حجم | λ طول (Line) | σ مساحة (Surface)'
    },

    /* ======================================================================
       SET 4: Assignments (3,4,) Answer.pdf — 20 Questions
       ====================================================================== */
    {
      id: 'ass34-1',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 1,
      qHtml: '<mark class="kw">Doubling both charges</mark> changes the potential energy for a pair of point charges by a factor of',
      options: [
        { letter: 'A', html: '<mark class="kw">4</mark>.' },
        { letter: 'B', html: '1/4.' },
        { letter: 'C', html: '2.' },
        { letter: 'D', html: '1/2.' },
        { letter: 'E', html: '1 (no change).' }
      ],
      answer: 'A',
      hook: 'U ∝ q₁q₂ | 2 × 2 = 4'
    },
    {
      id: 'ass34-2',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 2,
      qHtml: '<mark class="kw">Tripling the separation</mark> between charges changes the <mark class="kw">potential energy</mark> of a pair of point charges by a factor of',
      options: [
        { letter: 'A', html: '3.' },
        { letter: 'B', html: '9.' },
        { letter: 'C', html: '1 (no change).' },
        { letter: 'D', html: '1/9.' },
        { letter: 'E', html: '<mark class="kw">1/3</mark>.' }
      ],
      answer: 'E',
      hook: 'U ∝ 1/r (بدون تربيع!) ← 1/3'
    },
    {
      id: 'ass34-3',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 3,
      qHtml: 'The potential energy of a <mark class="kw">3.5 pC</mark> charge separated by <mark class="kw">6.2 cm</mark> from a <mark class="kw">1.6 μC</mark> charge is',
      options: [
        { letter: 'A', html: '8.1 × 10<sup>−5</sup> J.' },
        { letter: 'B', html: '1.3 × 10<sup>−7</sup> J.' },
        { letter: 'C', html: '1.2 × 10<sup>−5</sup> J.' },
        { letter: 'D', html: '1.0 × 10<sup>−5</sup> J.' },
        { letter: 'E', html: '<mark class="kw">8.1 × 10<sup>−7</sup> J</mark>.' }
      ],
      answer: 'E',
      hook: 'U = kq₁q₂/r = 9×10⁹×3.5p×1.6μ / 0.062'
    },
    {
      id: 'ass34-4',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 4,
      qHtml: 'The SI unit for <mark class="kw">electric potential energy</mark> is equivalent to',
      options: [
        { letter: 'A', html: 'C·m<sup>2</sup>.' },
        { letter: 'B', html: '<mark class="kw">V·C</mark>.' },
        { letter: 'C', html: 'N·m<sup>2</sup>.' },
        { letter: 'D', html: 'N/m.' },
        { letter: 'E', html: 'none of these choices are correct' }
      ],
      answer: 'B',
      hook: 'U = qV → فولت × كولوم (V·C)'
    },
    {
      id: 'ass34-5',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 5,
      qHtml: 'Three point charges, <mark class="kw">q<sub>1</sub> = 2.0 μC, q<sub>2</sub> = 2.0 μC, and q<sub>3</sub> = −1.0 μC</mark>, are located at the vertices of an equilateral triangle of side length 30 cm. What is the potential energy of this arrangement?',
      options: [
        { letter: 'A', html: '0.12 J' },
        { letter: 'B', html: '0.24 J' },
        { letter: 'C', html: '<mark class="kw">0</mark>' },
        { letter: 'D', html: '−0.12 J' },
        { letter: 'E', html: '−0.24 J' }
      ],
      answer: 'C',
      hook: 'q₁q₂ + q₁q₃ + q₂q₃ = 4 − 2 − 2 = 0'
    },
    {
      id: 'ass34-6',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 6,
      qHtml: 'Three point charges, q<sub>1</sub>, q<sub>2</sub>, and q<sub>3</sub>, are located at the vertices of an equilateral triangle. If <mark class="kw">q<sub>1</sub> = q<sub>2</sub></mark>, what value must q<sub>3</sub> have so that the <mark class="kw">total potential energy of the arrangement is zero</mark>?',
      options: [
        { letter: 'A', html: 'q<sub>1</sub>' },
        { letter: 'B', html: '(q<sub>1</sub> + q<sub>2</sub>)/2' },
        { letter: 'C', html: '<mark class="kw">−0.5 q<sub>1</sub></mark>' },
        { letter: 'D', html: '0.5 q<sub>1</sub>' },
        { letter: 'E', html: 'no value will have this result' }
      ],
      answer: 'C',
      hook: 'q₁² + 2q₁q₃ = 0 ← q₃ = −0.5 q₁'
    },
    {
      id: 'ass34-7',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 7,
      qHtml: 'The <mark class="kw">unit of electric potential, the volt</mark>, is equal to a',
      options: [
        { letter: 'A', html: 'C<sup>2</sup>·N/s.' },
        { letter: 'B', html: 'C·N.' },
        { letter: 'C', html: '<mark class="kw">J/C</mark>.' },
        { letter: 'D', html: 'J/C<sup>2</sup>.' },
        { letter: 'E', html: 'J<sup>2</sup>/C.' }
      ],
      answer: 'C',
      hook: 'V = U/q → J/C'
    },
    {
      id: 'ass34-8',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 8,
      qHtml: 'A 2.5-mC charge is on the y-axis at y = 3.0 m, and a 6.3-mC charge is on the x-axis at x = 3.0 m. What is the <mark class="kw">direction of the electric potential</mark> at the origin?',
      options: [
        { letter: 'A', html: '22.0°' },
        { letter: 'B', html: '332°' },
        { letter: 'C', html: '292°' },
        { letter: 'D', html: '168°' },
        { letter: 'E', html: 'potential has <mark class="kw">no direction</mark>' }
      ],
      answer: 'E',
      hook: 'V = J/C | الجهد قياسي بلا اتجاه'
    },
    {
      id: 'ass34-9',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 9,
      qHtml: 'A <mark class="kw">3.6 μC</mark> charge is moved from a position where its electric potential energy is <mark class="kw">7.2 mJ</mark> to a position where its potential energy is 1.8 mJ. What is the potential at the <mark class="kw">first position</mark>?',
      options: [
        { letter: 'A', html: '1500 V' },
        { letter: 'B', html: '<mark class="kw">2000 V</mark>' },
        { letter: 'C', html: '−1500 V' },
        { letter: 'D', html: '−2000 V' },
        { letter: 'E', html: '3500 V' }
      ],
      answer: 'B',
      hook: 'V₁ = U₁/q = 7.2 mJ / 3.6 μC = 2000 V'
    },
    {
      id: 'ass34-10',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 10,
      qHtml: 'What is the potential at a distance of <mark class="kw">0.0529 nm</mark> from a <mark class="kw">proton</mark>?',
      options: [
        { letter: 'A', html: '−13.6 V' },
        { letter: 'B', html: '−27.2 V' },
        { letter: 'C', html: '13.6 V' },
        { letter: 'D', html: '<mark class="kw">27.2 V</mark>' },
        { letter: 'E', html: '9.11 pC' }
      ],
      answer: 'D',
      hook: 'V = ke/r (ذرة الهيدروجين) = +27.2 V'
    },
    {
      id: 'ass34-11',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 11,
      qHtml: 'How much charge is on a conducting sphere of <mark class="kw">diameter 20 μm</mark> if its surface potential is <mark class="kw">50 mV</mark>?',
      options: [
        { letter: 'A', html: '32 × 10<sup>−16</sup> C' },
        { letter: 'B', html: '14 × 10<sup>−17</sup> C' },
        { letter: 'C', html: '1.6 × 10<sup>−19</sup> C' },
        { letter: 'D', html: '50 × 10<sup>−19</sup> C' },
        { letter: 'E', html: '<mark class="kw">56 × 10<sup>−18</sup> C</mark>' }
      ],
      answer: 'E',
      hook: 'r = 10 μm | q = Vr/k = 56×10⁻¹⁸ C'
    },
    {
      id: 'ass34-12',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 12,
      qHtml: 'An air-filled parallel plate capacitor has plates of area <mark class="kw">100 cm<sup>2</sup></mark> and separation <mark class="kw">0.25 mm</mark>. What is its capacitance?',
      options: [
        { letter: 'A', html: '4.4 μF' },
        { letter: 'B', html: '<mark class="kw">0.35 nF</mark>' },
        { letter: 'C', html: '88 μF' },
        { letter: 'D', html: '40 nF' },
        { letter: 'E', html: '88 pF' }
      ],
      answer: 'B',
      hook: 'C = ε₀A/d = 8.85p × 0.01 / 0.25m = 0.35 nF'
    },
    {
      id: 'ass34-13',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 13,
      qHtml: 'A parallel plate capacitor has a paper dielectric having dielectric strength 8.0 kV/mm and <mark class="kw">dielectric constant 3.0</mark>. The plate area is <mark class="kw">3000 cm<sup>2</sup></mark> and the plate separation is <mark class="kw">0.50 mm</mark>. What is the capacitance?',
      options: [
        { letter: 'A', html: '5.3 nF' },
        { letter: 'B', html: '4.2 pF' },
        { letter: 'C', html: '4.2 nF' },
        { letter: 'D', html: '<mark class="kw">16 nF</mark>' },
        { letter: 'E', html: '1.6 nF' }
      ],
      answer: 'D',
      hook: 'C = κε₀A/d = 3 × 8.85p × 0.3 / 0.5m = 16 nF'
    },
    {
      id: 'ass34-14',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 14,
      qHtml: 'A parallel plate capacitor has a paper dielectric having dielectric strength 8.00 kV/mm and <mark class="kw">dielectric constant 3.00</mark>. The plate area is 3000 cm<sup>2</sup> and the plate separation is 0.500 mm. If <mark class="kw">10.0 V</mark> are applied to this capacitor, what is the charge on the capacitor?',
      options: [
        { letter: 'A', html: '16.0 nC' },
        { letter: 'B', html: '42.0 μC' },
        { letter: 'C', html: '50.0 μC' },
        { letter: 'D', html: '<mark class="kw">159 nC</mark>' },
        { letter: 'E', html: '42.0 nC' }
      ],
      answer: 'D',
      hook: 'Q = CV = 15.9 nF × 10 V = 159 nC'
    },
    {
      id: 'ass34-15',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 15,
      qHtml: 'The <mark class="kw">unit F, the farad</mark>, is equal to which of the following?',
      options: [
        { letter: 'A', html: 'C/V<sup>2</sup>' },
        { letter: 'B', html: 'V/m' },
        { letter: 'C', html: 'V/C' },
        { letter: 'D', html: 'V<sup>2</sup>/C' },
        { letter: 'E', html: '<mark class="kw">C/V</mark>' }
      ],
      answer: 'E',
      hook: 'C = Q/V → كولوم / فولت (C/V)'
    },
    {
      id: 'ass34-16',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 16,
      qHtml: 'If the area of the plates of a parallel plate capacitor is <mark class="kw">tripled</mark> and the plate separation is <mark class="kw">halved</mark>, by what factor does the capacitance change?',
      options: [
        { letter: 'A', html: 'It increases 1.5 times.' },
        { letter: 'B', html: 'It doubles.' },
        { letter: 'C', html: 'It <mark class="kw">increases by a factor of 6</mark>.' },
        { letter: 'D', html: 'It triples.' },
        { letter: 'E', html: 'It decreases to 2/3 the original.' }
      ],
      answer: 'C',
      hook: 'C ∝ A/d | 3 ÷ (1/2) = ×6'
    },
    {
      id: 'ass34-17',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 17,
      qHtml: 'If the plate area, plate separation, and dielectric constant <mark class="kw">all are doubled</mark> for a parallel plate capacitor, what happens to the capacitance?',
      options: [
        { letter: 'A', html: 'It quarters.' },
        { letter: 'B', html: 'It stays the same.' },
        { letter: 'C', html: '<mark class="kw">It doubles</mark>.' },
        { letter: 'D', html: 'It halves.' },
        { letter: 'E', html: 'It quadruples.' }
      ],
      answer: 'C',
      hook: 'C = κε₀A/d | (2 × 2) / 2 = ×2'
    },
    {
      id: 'ass34-18',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 18,
      qHtml: 'If the <mark class="kw">potential difference</mark> across the plates of a capacitor is <mark class="kw">doubled</mark>, what happens to the energy stored?',
      options: [
        { letter: 'A', html: '<mark class="kw">It quadruples</mark>.' },
        { letter: 'B', html: 'It stays the same.' },
        { letter: 'C', html: 'It halves.' },
        { letter: 'D', html: 'It increases by a factor of 1.414.' },
        { letter: 'E', html: 'It doubles.' }
      ],
      answer: 'A',
      hook: 'U = ½CV² | مضاعفة V = ×4 طاقة'
    },
    {
      id: 'ass34-19',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 19,
      qHtml: 'A <mark class="kw">22 μF</mark> capacitor is charged to <mark class="kw">100 V</mark>. What is the energy stored in the capacitor?',
      options: [
        { letter: 'A', html: '0.22 J' },
        { letter: 'B', html: '<mark class="kw">0.11 J</mark>' },
        { letter: 'C', html: '11 J' },
        { letter: 'D', html: '44 mJ' },
        { letter: 'E', html: '22 J' }
      ],
      answer: 'B',
      hook: 'U = ½CV² = 0.5 × 22μ × 10⁴ = 0.11 J'
    },
    {
      id: 'ass34-20',
      source: 'ass34',
      sourceLabel: 'Ass 3,4',
      num: 20,
      qHtml: 'To store <mark class="kw">80 mJ</mark> of energy in a <mark class="kw">100 μF</mark> capacitor, what voltage is necessary?',
      options: [
        { letter: 'A', html: '10 V' },
        { letter: 'B', html: '45 V' },
        { letter: 'C', html: '<mark class="kw">40 V</mark>' },
        { letter: 'D', html: 'more than 120 V' },
        { letter: 'E', html: '4.0 V' }
      ],
      answer: 'C',
      hook: 'V = √(2U/C) = √(0.16 / 10⁻⁴) = 40 V'
    },

    /* ======================================================================
       SET 5: Assignments (6,7,8,9).pdf — 40 Questions
       ====================================================================== */
    {
      id: 'ass69-1',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 1,
      qHtml: 'If <mark class="kw">64 coulombs</mark> flow along a wire in <mark class="kw">4.0 seconds</mark>, what is the average current?',
      options: [
        { letter: 'A', html: '64 A' },
        { letter: 'B', html: '<mark class="kw">16 A</mark>' },
        { letter: 'C', html: '32 A' },
        { letter: 'D', html: '4.0 A' },
        { letter: 'E', html: 'none of these choices are correct' }
      ],
      answer: 'B',
      hook: 'I = Q/t = 64 / 4 = 16 A'
    },
    {
      id: 'ass69-2',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 2,
      qHtml: 'An <mark class="kw">ampere, A</mark>, is equivalent to a',
      options: [
        { letter: 'A', html: 'V·C.' },
        { letter: 'B', html: 'N/V.' },
        { letter: 'C', html: 'V/m.' },
        { letter: 'D', html: '<mark class="kw">C/s</mark>.' },
        { letter: 'E', html: 'C·s.' }
      ],
      answer: 'D',
      hook: 'I = Q/t → كولوم / ثانية (C/s)'
    },
    {
      id: 'ass69-3',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 3,
      qHtml: 'When <mark class="kw">current flows</mark> through a wire',
      options: [
        { letter: 'A', html: 'protons are moving in the direction of the current.' },
        { letter: 'B', html: 'electrons are moving in the direction of the current.' },
        { letter: 'C', html: 'both protons and electrons are moving in the direction of the current.' },
        { letter: 'D', html: '<mark class="kw">electrons are moving opposite</mark> the direction of the current.' },
        { letter: 'E', html: 'protons are moving opposite the direction of the current.' }
      ],
      answer: 'D',
      hook: 'الإلكترونات تتحرك عكس اتجاه التيار الاصطلاحي'
    },
    {
      id: 'ass69-4',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 4,
      qHtml: 'An <mark class="kw">ohm</mark> is equivalent to which of the following?',
      options: [
        { letter: 'A', html: '<mark class="kw">volt/ampere</mark>' },
        { letter: 'B', html: 'ampere/coulomb' },
        { letter: 'C', html: 'ampere·coulomb' },
        { letter: 'D', html: 'coulomb/volt' },
        { letter: 'E', html: 'volt/meter' }
      ],
      answer: 'A',
      hook: 'R = V/I → volt/ampere'
    },
    {
      id: 'ass69-5',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 5,
      qHtml: 'Aluminum has a resistivity of <mark class="kw">2.65 × 10<sup>−8</sup> Ω × m</mark>. What is the resistance of <mark class="kw">15 m</mark> of aluminum wire with cross-sectional area <mark class="kw">1.0 mm<sup>2</sup></mark>?',
      options: [
        { letter: 'A', html: '0.13 Ω' },
        { letter: 'B', html: '1.6 Ω' },
        { letter: 'C', html: '56 Ω' },
        { letter: 'D', html: '1.3 × 10<sup>2</sup> Ω' },
        { letter: 'E', html: '<mark class="kw">0.40 Ω</mark>' }
      ],
      answer: 'E',
      hook: 'R = ρL/A | 2.65×10⁻⁸ × 15 / 10⁻⁶ = 0.40 Ω'
    },
    {
      id: 'ass69-6',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 6,
      qHtml: 'A <mark class="kw">12.0 V</mark> battery is connected across a <mark class="kw">4.00-Ω</mark> resistor. If the current through the resistor is <mark class="kw">2.80 A</mark>, what is the internal resistance of the battery?',
      options: [
        { letter: 'A', html: '0.200 Ω' },
        { letter: 'B', html: '0.800 Ω' },
        { letter: 'C', html: '<mark class="kw">0.286 Ω</mark>' },
        { letter: 'D', html: '3.71 Ω' },
        { letter: 'E', html: '4.29 Ω' }
      ],
      answer: 'C',
      hook: 'r = (ε/I) − R = (12/2.8) − 4 = 0.286 Ω'
    },
    {
      id: 'ass69-7',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 7,
      qHtml: '<mark class="kw">Four 12 Ω resistors</mark> are connected together. What is the <mark class="kw">maximum resistance</mark> that can be attained with these resistors by connecting them in various ways?',
      options: [
        { letter: 'A', html: '24 Ω' },
        { letter: 'B', html: '12 Ω' },
        { letter: 'C', html: '<mark class="kw">48 Ω</mark>' },
        { letter: 'D', html: '36 Ω' },
        { letter: 'E', html: '44 Ω' }
      ],
      answer: 'C',
      hook: 'أقصى مقاومة = توالي | 4 × 12 = 48 Ω'
    },
    {
      id: 'ass69-8',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 8,
      qHtml: '<mark class="kw">Four 12 Ω resistors</mark> are connected together. What is the <mark class="kw">least resistance</mark> that can be attained with these resistors by connecting them in various ways?',
      options: [
        { letter: 'A', html: '6.0 Ω' },
        { letter: 'B', html: '2.0 Ω' },
        { letter: 'C', html: '12 Ω' },
        { letter: 'D', html: '<mark class="kw">3.0 Ω</mark>' },
        { letter: 'E', html: '1.0 Ω' }
      ],
      answer: 'D',
      hook: 'أقل مقاومة = توازي | 12 ÷ 4 = 3.0 Ω'
    },
    {
      id: 'ass69-9',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 9,
      qHtml: 'A <mark class="kw">6.0 Ω</mark> resistor and a <mark class="kw">3.0 Ω</mark> resistor are connected <mark class="kw">in series</mark> to a 1.5 V battery of negligible internal resistance. What is the current in the 3.0 Ω resistor?',
      options: [
        { letter: 'A', html: '<mark class="kw">0.17 A</mark>' },
        { letter: 'B', html: '0.75 A' },
        { letter: 'C', html: '0.25 A' },
        { letter: 'D', html: '0.50 A' },
        { letter: 'E', html: '2.0 A' }
      ],
      answer: 'A',
      hook: 'توالي: R_eq = 9Ω ← I = 1.5 / 9 = 0.17 A'
    },
    {
      id: 'ass69-10',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 10,
      qHtml: 'A 6.0 Ω resistor and a <mark class="kw">3.0 Ω</mark> resistor are connected <mark class="kw">in parallel</mark> to a <mark class="kw">1.5 V</mark> battery of negligible internal resistance. What is the current in the 3.0 Ω resistor?',
      options: [
        { letter: 'A', html: '2.0 A' },
        { letter: 'B', html: '<mark class="kw">0.50 A</mark>' },
        { letter: 'C', html: '0.75 A' },
        { letter: 'D', html: '0.25 A' },
        { letter: 'E', html: '0.17 A' }
      ],
      answer: 'B',
      hook: 'توازي: نفس الجهد ← I = 1.5 / 3.0 = 0.50 A'
    },
    {
      id: 'ass69-11',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 11,
      qHtml: 'The SI unit of magnetic field is the <mark class="kw">tesla</mark>, which is equivalent to a',
      options: [
        { letter: 'A', html: 'magnon.' },
        { letter: 'B', html: 'A/m.' },
        { letter: 'C', html: '<mark class="kw">N/(A·m)</mark>.' },
        { letter: 'D', html: 'N/C.' },
        { letter: 'E', html: 'None of these choices are correct.' }
      ],
      answer: 'C',
      hook: 'F = ILB → B = N/(A·m)'
    },
    {
      id: 'ass69-12',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 12,
      qHtml: 'The <mark class="kw">magnitude</mark> of the magnetic force on a charge depends on all of the following <mark class="kw">except</mark> for which one?',
      options: [
        { letter: 'A', html: 'the magnitude of the magnetic field' },
        { letter: 'B', html: 'the magnitude of the velocity' },
        { letter: 'C', html: 'the magnitude of the charge' },
        { letter: 'D', html: 'the <mark class="kw">sign of the charge</mark>' },
        { letter: 'E', html: 'the angle between the velocity and the magnetic field' },
        { letter: 'F', html: 'the velocity component perpendicular to the magnetic field' }
      ],
      answer: 'D',
      hook: 'المقدار F = |q|vB sinθ لا يتأثر بإشارة الشحنة'
    },
    {
      id: 'ass69-13',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 13,
      qHtml: 'A <mark class="kw">proton</mark> is moving perpendicular to a magnetic field at <mark class="kw">3.0 × 10<sup>6</sup> m/s</mark> and experiences a magnetic force of magnitude <mark class="kw">2.5 × 10<sup>−16</sup> N</mark>. What is the magnitude of the magnetic field?',
      options: [
        { letter: 'A', html: '3.8 × 10<sup>−2</sup> T' },
        { letter: 'B', html: '2.6 × 10<sup>−4</sup> T' },
        { letter: 'C', html: '0.52 T' },
        { letter: 'D', html: '1.9 × 10<sup>−3</sup> T' },
        { letter: 'E', html: '<mark class="kw">5.2 × 10<sup>−4</sup> T</mark>' }
      ],
      answer: 'E',
      hook: 'B = F/(ev) = 2.5×10⁻¹⁶ / (1.6×10⁻¹⁹×3×10⁶)'
    },
    {
      id: 'ass69-14',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 14,
      qHtml: 'An <mark class="kw">electron</mark> is moving at <mark class="kw">2.5 × 10<sup>6</sup> m/s</mark> perpendicular to a uniform <mark class="kw">3.5 mT</mark> magnetic field. What is the <mark class="kw">radius</mark> of its path?',
      options: [
        { letter: 'A', html: '3.9 cm' },
        { letter: 'B', html: '2.0 mm' },
        { letter: 'C', html: '5.1 cm' },
        { letter: 'D', html: '<mark class="kw">4.1 mm</mark>' },
        { letter: 'E', html: '1.6 cm' }
      ],
      answer: 'D',
      hook: 'r = mv/(eB) = 4.1 mm'
    },
    {
      id: 'ass69-15',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 15,
      qHtml: 'An <mark class="kw">electron</mark> is moving at <mark class="kw">3.0 × 10<sup>6</sup> m/s</mark> perpendicular to a uniform magnetic field. If the <mark class="kw">radius of the motion is 18 mm</mark>, what is the magnitude of the magnetic field?',
      options: [
        { letter: 'A', html: '1.6 μT' },
        { letter: 'B', html: '8.9 nT' },
        { letter: 'C', html: '70 mT' },
        { letter: 'D', html: '9.3 mT' },
        { letter: 'E', html: '<mark class="kw">0.95 mT</mark>' }
      ],
      answer: 'E',
      hook: 'B = mv/(er) = 0.95 mT'
    },
    {
      id: 'ass69-16',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 16,
      qHtml: 'An <mark class="kw">electron</mark> is moving at <mark class="kw">3.0 × 10<sup>6</sup> m/s</mark> at an <mark class="kw">angle of 40°</mark> to a <mark class="kw">0.80 T</mark> magnetic field. What is the magnitude of the force on the electron?',
      options: [
        { letter: 'A', html: '2.9 × 10<sup>−13</sup> N' },
        { letter: 'B', html: '1.2 × 10<sup>−13</sup> N' },
        { letter: 'C', html: '4.8 × 10<sup>−13</sup> N' },
        { letter: 'D', html: '3.8 × 10<sup>−13</sup> N' },
        { letter: 'E', html: '<mark class="kw">2.5 × 10<sup>−13</sup> N</mark>' }
      ],
      answer: 'E',
      hook: 'F = evB sin(40°) = 2.5×10⁻¹³ N'
    },
    {
      id: 'ass69-17',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 17,
      qHtml: 'If a charged particle is moving through a magnetic field with its velocity at an angle of 45 degrees with respect to the field, what happens to the magnetic force on it if <mark class="kw">both the speed and magnetic field are doubled</mark>?',
      options: [
        { letter: 'A', html: 'It stays the same.' },
        { letter: 'B', html: 'It halves.' },
        { letter: 'C', html: 'It increases by a factor of 5.66.' },
        { letter: 'D', html: '<mark class="kw">It quadruples</mark>.' },
        { letter: 'E', html: 'It doubles.' }
      ],
      answer: 'D',
      hook: 'F = qvB sinθ | 2 × 2 = ×4'
    },
    {
      id: 'ass69-18',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 18,
      qHtml: 'A <mark class="kw">3.0 cm</mark> section of a horizontal wire, carrying a <mark class="kw">6.7 A</mark> current from <mark class="kw">east to west</mark>, is placed in a horizontal <mark class="kw">north-to-south 0.42 T</mark> uniform magnetic field in the lab. What is the magnitude of the force on the 3.0 cm section of the wire?',
      options: [
        { letter: 'A', html: '0.17 N' },
        { letter: 'B', html: '<mark class="kw">0.084 N</mark>' },
        { letter: 'C', html: '0.0017 N' },
        { letter: 'D', html: '0.0025 N' },
        { letter: 'E', html: '0.25 N' }
      ],
      answer: 'B',
      hook: 'متعامدان (90°) | F = ILB = 6.7×0.03×0.42'
    },
    {
      id: 'ass69-19',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 19,
      qHtml: 'The emf produced by an ac generator is given by ε = ωNBA sin ωt. In SI units, what is the <mark class="kw">value of ω</mark> for a frequency of <mark class="kw">60.0 Hz</mark>?',
      options: [
        { letter: 'A', html: '2.00π rad/s' },
        { letter: 'B', html: '60.0 Hz' },
        { letter: 'C', html: '377 Hz' },
        { letter: 'D', html: '120 rad/s' },
        { letter: 'E', html: '<mark class="kw">377 rad/s</mark>' }
      ],
      answer: 'E',
      hook: 'ω = 2πf = 2π(60) = 377 rad/s'
    },
    {
      id: 'ass69-20',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 20,
      qHtml: 'The SI unit <mark class="kw">H (the henry)</mark> is equal to a',
      options: [
        { letter: 'A', html: 'V·s.' },
        { letter: 'B', html: 'V/m.' },
        { letter: 'C', html: '<mark class="kw">V·s/A</mark>.' },
        { letter: 'D', html: 'V·A/s.' },
        { letter: 'E', html: 'V/A.' }
      ],
      answer: 'C',
      hook: 'ε = L(dI/dt) → H = V·s/A'
    },
    {
      id: 'ass69-21',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 21,
      qHtml: '<mark class="kw">Faraday\'s law of induction</mark> states that the emf induced in a rectangular loop of wire is proportional to',
      options: [
        { letter: 'A', html: 'the <mark class="kw">rate of change of the magnetic flux</mark>.' },
        { letter: 'B', html: 'the magnetic flux density times the area of the loop.' },
        { letter: 'C', html: 'the magnetic flux.' },
        { letter: 'D', html: 'current divided by the time.' }
      ],
      answer: 'A',
      hook: 'فاراداي: ε = −N(dΦ/dt) معدل تغير التدفق'
    },
    {
      id: 'ass69-22',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 22,
      qHtml: 'A <mark class="kw">20 turn</mark> coil of area <mark class="kw">10 cm<sup>2</sup></mark> is placed in a magnetic field so that the normal to the coil\'s area is in the same direction as the field. If the field has a value of <mark class="kw">0.25 T</mark>, what is the total flux through the coil?',
      options: [
        { letter: 'A', html: '<mark class="kw">5.0 × 10<sup>−3</sup> T·m<sup>2</sup></mark>' },
        { letter: 'B', html: '25 × 10<sup>−5</sup> T·m<sup>2</sup>' },
        { letter: 'C', html: '50 T·m<sup>2</sup>' },
        { letter: 'D', html: '25 T·m<sup>2</sup>' },
        { letter: 'E', html: '0.0' }
      ],
      answer: 'A',
      hook: 'Φ_total = NBA = 20 × 0.25 × 10⁻³ = 5×10⁻³'
    },
    {
      id: 'ass69-23',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 23,
      qHtml: 'A <mark class="kw">33 mH</mark> inductor has a current going through it that is increasing at a rate of <mark class="kw">2.3 A/s</mark>. What is the magnitude of the induced emf in this coil?',
      options: [
        { letter: 'A', html: '2.5 V' },
        { letter: 'B', html: '95 mV' },
        { letter: 'C', html: '33 mV' },
        { letter: 'D', html: '13 mV' },
        { letter: 'E', html: '<mark class="kw">76 mV</mark>' }
      ],
      answer: 'E',
      hook: 'ε = L(ΔI/Δt) = 33 mH × 2.3 = 76 mV'
    },
    {
      id: 'ass69-24',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 24,
      qHtml: 'A generator is designed to produce a maximum emf of <mark class="kw">170 V</mark> while rotating at <mark class="kw">3200 rpm</mark>. The <mark class="kw">1531 coils</mark> of the generator are circular with <mark class="kw">diameter 7.5 cm</mark>. What is the necessary magnetic field for the generator?',
      options: [
        { letter: 'A', html: '0.30 T' },
        { letter: 'B', html: '0.24 T' },
        { letter: 'C', html: '0.0079 T' },
        { letter: 'D', html: '<mark class="kw">0.075 T</mark>' }
      ],
      answer: 'D',
      hook: 'B = ε_max / (NBAω) = 0.075 T'
    },
    {
      id: 'ass69-25',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 25,
      qHtml: 'What is the <mark class="kw">period</mark> for a frequency of <mark class="kw">60 Hz</mark>?',
      options: [
        { letter: 'A', html: '120 s' },
        { letter: 'B', html: '60 s' },
        { letter: 'C', html: '<mark class="kw">(1/60) s</mark>' },
        { letter: 'D', html: '(1/120) s' },
        { letter: 'E', html: '(1/377) s' }
      ],
      answer: 'C',
      hook: 'T = 1/f = (1/60) s'
    },
    {
      id: 'ass69-26',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 26,
      qHtml: 'The voltage supplied to an ac circuit is given by <mark class="kw">v(t) = (120 V) sin (377t)</mark>. What is the voltage at <mark class="kw">t = 3.00 × 10<sup>−3</sup> s</mark>?',
      options: [
        { letter: 'A', html: '0.00 V' },
        { letter: 'B', html: '2.37 V' },
        { letter: 'C', html: '119 V' },
        { letter: 'D', html: '<mark class="kw">109 V</mark>' },
        { letter: 'E', html: '63.0 V' }
      ],
      answer: 'D',
      hook: 'بالراديان: 120 × sin(377×0.003) = 109 V'
    },
    {
      id: 'ass69-27',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 27,
      qHtml: 'The voltage supplied to an ac circuit is given by <mark class="kw">v(t) = (120 V) sin (60t)</mark>. What are the <mark class="kw">rms voltage</mark> and the <mark class="kw">frequency</mark>?',
      options: [
        { letter: 'A', html: '<mark class="kw">85 V, 9.5 Hz</mark>' },
        { letter: 'B', html: '120 V, 60 Hz' },
        { letter: 'C', html: '170 V, 9.5 Hz' },
        { letter: 'D', html: '240 V, 30 Hz' },
        { letter: 'E', html: '120 V, 380 Hz' }
      ],
      answer: 'A',
      hook: 'V_rms = 120/√2 = 85V | f = 60/2π = 9.5Hz'
    },
    {
      id: 'ass69-28',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 28,
      qHtml: 'What is the <mark class="kw">capacitive reactance</mark> of an <mark class="kw">8.00 μF</mark> capacitor attached to 120 V rms at <mark class="kw">60.0 Hz</mark>?',
      options: [
        { letter: 'A', html: '<mark class="kw">332 Ω</mark>' },
        { letter: 'B', html: '166 Ω' },
        { letter: 'C', html: '960 Ω' },
        { letter: 'D', html: '480 Ω' },
        { letter: 'E', html: '663 Ω' }
      ],
      answer: 'A',
      hook: 'X_C = 1/(2πfC) = 332 Ω'
    },
    {
      id: 'ass69-29',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 29,
      qHtml: 'What is the <mark class="kw">rms current</mark> for an <mark class="kw">8.0 μF</mark> capacitor attached to a <mark class="kw">120 V rms 60 Hz</mark> source?',
      options: [
        { letter: 'A', html: '<mark class="kw">0.36 A</mark>' },
        { letter: 'B', html: '0.18 A' },
        { letter: 'C', html: '1.4 A' },
        { letter: 'D', html: '2.8 A' },
        { letter: 'E', html: '0.72 A' }
      ],
      answer: 'A',
      hook: 'I_rms = V_rms / X_C = 120 / 332 = 0.36 A'
    },
    {
      id: 'ass69-30',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 30,
      qHtml: 'In an ac circuit, the <mark class="kw">current in a capacitor</mark>',
      options: [
        { letter: 'A', html: '<mark class="kw">leads the voltage by 90°</mark>.' },
        { letter: 'B', html: 'lags the voltage by π radians.' },
        { letter: 'C', html: 'leads the voltage by π radians.' },
        { letter: 'D', html: 'is in phase with the voltage.' },
        { letter: 'E', html: 'lags the voltage by 90°.' }
      ],
      answer: 'A',
      hook: 'ICE: في المكثف التيار I يسبق الجهد 90°'
    },
    {
      id: 'ass69-31',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 31,
      qHtml: 'At what <mark class="kw">frequency</mark> is the reactance of a <mark class="kw">20.0 mH</mark> inductor equal to <mark class="kw">18.8 Ω</mark>?',
      options: [
        { letter: 'A', html: '<mark class="kw">150 Hz</mark>' },
        { letter: 'B', html: '75.0 Hz' },
        { letter: 'C', html: '1500 Hz' },
        { letter: 'D', html: '15.0 Hz' }
      ],
      answer: 'A',
      hook: 'f = X_L / (2πL) = 18.8 / (2π×0.02) = 150 Hz'
    },
    {
      id: 'ass69-32',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 32,
      qHtml: 'What is the <mark class="kw">rms current</mark> in a <mark class="kw">200 mH</mark> inductor attached to a <mark class="kw">120 V rms, 60.0 Hz</mark> source?',
      options: [
        { letter: 'A', html: '1.00 A' },
        { letter: 'B', html: '600 A' },
        { letter: 'C', html: '12.0 A' },
        { letter: 'D', html: '100 A' },
        { letter: 'E', html: '<mark class="kw">1.59 A</mark>' }
      ],
      answer: 'E',
      hook: 'X_L = 2πfL = 75.4Ω ← I = 120/75.4 = 1.59 A'
    },
    {
      id: 'ass69-33',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 33,
      qHtml: 'A series RLC ac circuit has a <mark class="kw">capacitive reactance of 55 Ω</mark>, an <mark class="kw">inductive reactance of 25 Ω</mark>, and a <mark class="kw">resistance of 40 Ω</mark>. What is the <mark class="kw">impedance</mark> of this circuit?',
      options: [
        { letter: 'A', html: '<mark class="kw">50 Ω</mark>' },
        { letter: 'B', html: '12 Ω' },
        { letter: 'C', html: '10 Ω' },
        { letter: 'D', html: '70 Ω' },
        { letter: 'E', html: '95 Ω' }
      ],
      answer: 'A',
      hook: 'مثلث 3-4-5 | √(40² + (25−55)²) = 50 Ω'
    },
    {
      id: 'ass69-34',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 34,
      qHtml: 'A series RLC ac circuit has a <mark class="kw">capacitive reactance of 55 Ω</mark>, an <mark class="kw">inductive reactance of 25 Ω</mark>, and a <mark class="kw">resistance of 40 Ω</mark>. What is the <mark class="kw">phase constant</mark> of this circuit?',
      options: [
        { letter: 'A', html: '37°' },
        { letter: 'B', html: '<mark class="kw">−37°</mark>' },
        { letter: 'C', html: '66°' },
        { letter: 'D', html: '53°' },
        { letter: 'E', html: '−53°' }
      ],
      answer: 'B',
      hook: 'tanφ = (X_L − X_C)/R = −30/40 ← −37°'
    },
    {
      id: 'ass69-35',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 35,
      qHtml: '<mark class="kw">Specular reflection</mark> occurs whenever',
      options: [
        { letter: 'A', html: 'rays reflect in all directions from a surface.' },
        { letter: 'B', html: '<mark class="kw">parallel rays all reflect at the same angle</mark> from a surface.' },
        { letter: 'C', html: 'rays reflect from a surface.' },
        { letter: 'D', html: 'rays reflect at only one angle from a surface.' },
        { letter: 'E', html: 'visible light rays reflect.' }
      ],
      answer: 'B',
      hook: 'الانعكاس المنتظم: أشعة متوازية تنعكس بنفس الزاوية'
    },
    {
      id: 'ass69-36',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 36,
      qHtml: 'A light ray reflects from a surface. If the angle of incidence is <mark class="kw">24°</mark>, what is the <mark class="kw">angle between the reflected ray and the incident ray</mark> at the surface?',
      options: [
        { letter: 'A', html: '<mark class="kw">48°</mark>' },
        { letter: 'B', html: '66°' },
        { letter: 'C', html: '102°' },
        { letter: 'D', html: '24°' },
        { letter: 'E', html: '12°' }
      ],
      answer: 'A',
      hook: 'بين الساقط والمنعكس = 2θ = 2 × 24 = 48°'
    },
    {
      id: 'ass69-37',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 37,
      qHtml: 'What is the <mark class="kw">critical angle</mark> for diamond (<mark class="kw">n = 2.42</mark>) in air?',
      options: [
        { letter: 'A', html: '65.6°' },
        { letter: 'B', html: '67.5°' },
        { letter: 'C', html: '37.1°' },
        { letter: 'D', html: '2.42°' },
        { letter: 'E', html: '<mark class="kw">24.4°</mark>' }
      ],
      answer: 'E',
      hook: 'sinθ_c = 1/n = 1/2.42 ← θ_c = 24.4°'
    },
    {
      id: 'ass69-38',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 38,
      qHtml: 'A <mark class="kw">convex mirror</mark> has a <mark class="kw">radius of 10 cm</mark>. What is its focal length?',
      options: [
        { letter: 'A', html: '20 cm' },
        { letter: 'B', html: '−10 cm' },
        { letter: 'C', html: '5.0 cm' },
        { letter: 'D', html: '10 cm' },
        { letter: 'E', html: '<mark class="kw">−5.0 cm</mark>' }
      ],
      answer: 'E',
      hook: 'مرآة محدبة ← f سالب | f = −R/2 = −5cm'
    },
    {
      id: 'ass69-39',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 39,
      qHtml: 'A mirror has a <mark class="kw">focal length −20 cm</mark>. If an object is placed <mark class="kw">10 cm</mark> in front of the mirror, where will the image form?',
      options: [
        { letter: 'A', html: '<mark class="kw">6.7 behind the mirror</mark>' },
        { letter: 'B', html: '20 cm in front of the mirror' },
        { letter: 'C', html: '6.7 in front of the mirror' },
        { letter: 'D', html: '20 cm behind the mirror' },
        { letter: 'E', html: 'no image will form' }
      ],
      answer: 'A',
      hook: '1/xᵢ = −1/20 − 1/10 ← xᵢ = −6.7 (خلف المرآة)'
    },
    {
      id: 'ass69-40',
      source: 'ass69',
      sourceLabel: 'Ass 6–9',
      num: 40,
      qHtml: 'An object is placed <mark class="kw">60 cm</mark> in front of a mirror and the image is <mark class="kw">upright and ¼ the size</mark> of the object. What is the focal length of the mirror?',
      options: [
        { letter: 'A', html: '−75 cm' },
        { letter: 'B', html: '<mark class="kw">−20 cm</mark>' },
        { letter: 'C', html: '−45 cm' },
        { letter: 'D', html: '−12 cm' },
        { letter: 'E', html: 'some positive value not given' }
      ],
      answer: 'B',
      hook: 'M=+1/4 ← xᵢ=−15cm | 1/60 − 1/15 = −1/20'
    }
  ];
})(window);
