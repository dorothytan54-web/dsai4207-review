/* DSAI4207 · 把纯文本数学记号自动转成 KaTeX 行内公式 */
/* 纯前端、无构建步骤；Vercel/静态托管直接可用。 */
(function () {
  'use strict';

  // Unicode 数学符号 -> TeX
  var SYM = {
    'θ': '\\theta', 'λ': '\\lambda', 'η': '\\eta', 'σ': '\\sigma', 'π': '\\pi',
    'Δ': '\\Delta', '∇': '\\nabla', '∏': '\\prod', '∑': '\\sum', '√': '\\sqrt',
    '≤': '\\le', '≥': '\\ge', '≈': '\\approx', '≠': '\\ne', '∞': '\\infty',
    '∈': '\\in', '·': '\\cdot', '×': '\\times', '←': '\\leftarrow', '→': '\\to',
    'ᵀ': '^{\\top}', '₁': '_1', '₂': '_2', '−': '-'
  };

  // 希腊字母（上标常用）
  var GREEK = { 'α': '\\alpha', 'β': '\\beta', 'γ': '\\gamma' };
  function sym(s) {
    return String(s)
      .replace(/<-/g, '\\leftarrow').replace(/->/g, '\\to').replace(/!=/g, '\\ne')
      .replace(/[θλησπΔ∇∏∑√≤≥≈≠∞∈·×←→αβγᵀ₁₂−]/g, function (ch) {
        var v = SYM[ch] || GREEK[ch] || ch;
        return v.charAt(0) === '\\' ? v + ' ' : v;
      });
  }

  // 占位符：用不可见私有字符保护已转换片段，避免规则互相覆盖
  var OPEN = '\u0003', FILL = '\u0005', CLOSE = '\u0004';

  function mathify(input) {
    var s = String(input == null ? '' : input);
    if (!s) return s;
    var saved = [];

    function keep(tex) {
      saved.push(tex);
      return OPEN + FILL.repeat(saved.length - 1) + CLOSE;
    }
    function apply(re, fn) {
      s = s.replace(re, function () { return keep(fn.apply(null, arguments)); });
    }

    // ---- 1. 整段表达式（最长优先） ----
    apply(/p\(x₁:T\)=∏p\(x_t\|x_<t\)/g,
      function () { return 'p(x_{1:T}) = \\prod p(x_t \\mid x_{<t})'; });
    apply(/p_θ\(x_\{t\+1\}\|x₁\.\.x_t\)/g,
      function () { return 'p_\\theta(x_{t+1} \\mid x_1 \\ldots x_t)'; });
    apply(/p\(x_1:T\)\s*=\s*product of\s*p\(x_t\s*\|\s*x_<t\)/g,
      function () { return 'p(x_{1:T}) = \\prod_t p(x_t \\mid x_{<t})'; });
    apply(/product of\s*p\(x_t\s*\|\s*x_<t\)/g,
      function () { return '\\prod_t p(x_t \\mid x_{<t})'; });
    apply(/∏\s*p\(x_t\|x_<t\)/g,
      function () { return '\\prod p(x_t \\mid x_{<t})'; });
    apply(/p\(x_t\s*\|\s*x_<t\)/g,
      function () { return 'p(x_t \\mid x_{<t})'; });
    apply(/x_1\.\.x_t|x₁\.\.x_t/g,
      function () { return 'x_1 \\ldots x_t'; });
    apply(/p\(x₁:T\)|x₁:T/g,
      function (m) { return m.charAt(0) === 'p' ? 'p(x_{1:T})' : 'x_{1:T}'; });
    apply(/product_t|product\s*_\s*t/g, function () { return '\\prod_t'; });
    apply(/sum_t|sum\s*_\s*t|Σ_t/g, function () { return '\\sum_t'; });
    apply(/x_\{t\}\s*\|\s*x_<t/g, function () { return 'x_t \\mid x_{<t}'; });
    apply(/L\(theta\)/g, function () { return 'L(\\theta)'; });
    apply(/- log/g, function () { return '- \\log'; });
    apply(/x_<t/g, function () { return 'x_{<t}'; });
    apply(/p_theta|p_θ/g, function () { return 'p_\\theta'; });
    apply(/L\(θ\)=p\(data\|θ\)/g,
      function () { return 'L(\\theta)=p(\\mathrm{data}\\mid\\theta)'; });
    apply(/L\(N,D\)=E\+A\/N\^α\+B\/D\^β/g,
      function () { return 'L(N,D)=E+A/N^\\alpha+B/D^\\beta'; });
    apply(/E\+A\/N\^alpha\+B\/D\^beta/g,
      function () { return 'E + A/N^\\alpha + B/D^\\beta'; });
    apply(/θ←\(([^)]+)\)θ/g,
      function (m, a) { return '\\theta \\leftarrow (' + sym(a) + ')\\theta'; });
    apply(/C\s*≈\s*6ND/g, function () { return 'C \\approx 6ND'; });
    apply(/W([12])\s*σ\s*\(\s*W([12])\s*x\s*\)/g,
      function (m, a, b) { return 'W_' + a + ' \\sigma(W_' + b + ' x)'; });
    apply(/QK\^T|QKᵀ/g, function () { return 'QK^\\top'; });
    apply(/√\s*d_([A-Za-z0-9]+)/g,
      function (m, a) { return '\\sqrt{d_' + a + '}'; });
    apply(/√\s*v̂/g, function () { return '\\sqrt{\\hat v}'; });
    apply(/sqrt\(([^)]+)\)/g,
      function (m, a) { return '\\sqrt{' + a + '}'; });
    apply(/dL\/dz(?:_i)?/g,
      function (m) { return '\\frac{dL}{dz' + (/_i$/.test(m) ? '_i' : '') + '}'; });
    apply(/dL\/dW([12])/g,
      function (m, a) { return '\\frac{dL}{dW_' + a + '}'; });
    apply(/λθ/g, function () { return '\\lambda\\theta'; });
    apply(/θ'/g, function () { return '\\theta\''; });
    apply(/d_(in|out)\b/g,
      function (m, a) { return 'd_{\\mathrm{' + a + '}}'; });
    apply(/N\^alpha/g, function () { return 'N^\\alpha'; });
    apply(/D\^beta/g, function () { return 'D^\\beta'; });
    apply(/\b([A-Za-z0-9]+)\^([αβγ])/g,
      function (m, a, b) { return a + '^' + GREEK[b]; });
    apply(/e\^\(([^)]+)\)/g, function (m, a) { return 'e^{' + a + '}'; });
    apply(/!=/g, function () { return '\\ne'; });
    apply(/<-/g, function () { return '\\leftarrow'; });
    apply(/->/g, function () { return '\\to'; });

    // ---- 2. 通用下标 / 上标：A_ij、d_k、W_Q、d^2 ... ----
    apply(/\b([A-Za-z]+)_([A-Za-z0-9]+)\b/g,
      function (m, a, b) { return a + '_{' + b + '}'; });
    apply(/\b([A-Za-z0-9]+)\^([A-Za-z0-9]+)\b/g,
      function (m, a, b) { return a + '^{' + b + '}'; });

    // ---- 3. 含 Unicode 数学符号的连续片段整体转换 ----
    var MATHCH = 'A-Za-z0-9_^{}()+\\-*/.,:=<>|\\\\';
    var rx = new RegExp('[' + MATHCH + ']*(?:[θλησπΔ∇∏∑√≤≥≈≠∞∈·×←→ᵀ₁₂−]|<-|->|!=)[' + MATHCH + ']*', 'g');
    s = s.replace(rx, function (m) { return keep(sym(m)); });

    // ---- 4. 还原为 $...$ 行内公式 ----
    s = s.replace(new RegExp(OPEN + '(' + FILL + '*)' + CLOSE, 'g'),
      function (m, fill) { return '$' + saved[fill.length] + '$'; });

    // ---- 5. 合并相邻碎片，避免 $-$$\infty$ 这种割裂显示 ----
    s = s.replace(/\$([+\-])\$\s*(log|ln|exp)\s*\$([^$]+)\$/g,
      function (m, sign, fn, rest) { return '$' + sign + '\\' + fn + ' ' + rest + '$'; });
    var prev;
    do {
      prev = s;
      s = s.replace(/\$([^$]+)\$\$([^$]+)\$/g,
        function (m, a, b) { return '$' + a + b + '$'; });
    } while (s !== prev);
    for (var i = 0; i < 3; i++) {
      s = s.replace(/\$([^$]+)\$\s*([+\-=×·∏∑≤≥≈≠←→|:])\s*\$([^$]+)\$/g,
        function (m, a, op, b) { return '$' + a + ' ' + op + ' ' + b + '$'; });
    }
    s = s.replace(/(?<!\\)(?<![A-Za-z0-9])([A-Za-z0-9]+)\$([^$]+)\$/g,
      function (m, a, b) { return '$' + a + ' ' + b + '$'; });
    s = s.replace(/\$([^$]+)\$([A-Za-z0-9]+)\b/g,
      function (m, a, b) { return '$' + a + ' ' + b + '$'; });
    return s;
  }

  window.mathify = mathify;
})();
