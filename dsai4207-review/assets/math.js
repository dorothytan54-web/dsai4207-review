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

  // 速记卡里的公式是教学缩写写法，用精确映射转成规范 TeX。
  var CHEAT_TEX = {
    'pθ(x(t+1)|x≤t)': '$p_\\theta(x_{t+1}\\mid x_{\\le t})$',
    'P(x1:T)=∏p(xt|x<t) ; p(xt|x<t)≈p(xt|xt-k:t-1)': '$P(x_{1:T})=\\prod_t p(x_t\\mid x_{<t})$, $p(x_t\\mid x_{<t})\\approx p(x_t\\mid x_{t-k:t-1})$',
    'Offline: build θ ; Online: fixed θ + context': 'Offline: build $\\theta$ ; Online: fixed $\\theta$ + context',
    'L_NLL=-Σ log pθ(xt|x<t)': '$\\mathcal{L}_{\\mathrm{NLL}}=-\\sum_t\\log p_\\theta(x_t\\mid x_{<t})$',
    'PPL=exp(mean NLL)': '$\\mathrm{PPL}=\\exp(\\overline{\\mathrm{NLL}})$',
    'p(w|h)=(C(h,w)+1)/(C(h)+|V|)': '$\\hat p(w\\mid h)=\\frac{C(h,w)+1}{C(h)+|V|}$',
    'P(d|s)=P(s,d)/P(s)': '$P(d\\mid s)=\\frac{P(s,d)}{P(s)}$',
    'P(A|B)=P(B|A)P(A)/P(B)': '$P(A\\mid B)=\\frac{P(B\\mid A)P(A)}{P(B)}$',
    'E[Z]=Σ zP(z)': '$\\mathbb{E}[Z]=\\sum_z zP(z)$',
    'p̂(w|h)=C(h,w)/C(h)': '$\\hat p(w\\mid h)=\\frac{C(h,w)}{C(h)}$',
    'C(h,w)=0 ⇒ p̂(w|h)=0': '$C(h,w)=0\\Rightarrow\\hat p(w\\mid h)=0$',
    'denominator=C(h)+|V|': '$\\text{denominator}=C(h)+|V|$',
    'θ←θ-η∇J': '$\\theta\\leftarrow\\theta-\\eta\\nabla J$',
    'E∈R|V|×d ; E[i]': '$E\\in\\mathbb{R}^{|V|\\times d}$, $E[i]$',
    'W2(W1x)=(W2W1)x': '$W_2(W_1x)=(W_2W_1)x$',
    'pi=e^zi/Σ e^zj': '$p_i=\\frac{e^{z_i}}{\\sum_j e^{z_j}}$',
    '∂L/∂z=p-y': '$\\frac{\\partial\\mathcal{L}}{\\partial z}=p-y$',
    '∇W2=δ2hᵀ ; δ1=(W2ᵀδ2)⊙φ\'(a)': '$\\nabla_{W_2}\\mathcal{L}=\\delta_2h^\\top$, $\\delta_1=(W_2^\\top\\delta_2)\\odot\\phi\'(a)$',
    'ht=tanh(Wh h(t-1)+Wx xt+b)': '$h_t=\\tanh(W_hh_{t-1}+W_xx_t+b)$',
    'Attn=softmax(QKᵀ/√dk)V': '$\\mathrm{Attn}=\\mathrm{softmax}(QK^\\top/\\sqrt{d_k})V$',
    'scores/√dk': '$\\mathrm{scores}/\\sqrt{d_k}$',
    'Aij generally ≠ Aji': '$A_{ij}\\ne A_{ji}$ in general',
    'MHA=Concat(head1..headh)WO': '$\\mathrm{MHA}=\\mathrm{Concat}(\\mathrm{head}_1,\\ldots,\\mathrm{head}_h)W^O$',
    'O(n²d)': '$O(n^2d)$',
    'xi=e(xi)+pi': '$x_i=e(x_i)+p_i$',
    '(Rm q)ᵀ(Rn k)=qᵀR(n-m)k': '$(R_mq)^\\top(R_nk)=q^\\top R_{n-m}k$',
    'FFN=W2σ(W1x)': '$\\mathrm{FFN}=W_2\\sigma(W_1x)$',
    'y=x+F(x) ; RMSNorm=γ⊙x/RMS(x)': '$y=x+F(x)$, $\\mathrm{RMSNorm}(x)=\\gamma\\odot x/\\mathrm{RMS}(x)$',
    'p(·|x<t)=softmax(hfinal WU)': '$p(\\cdot\\mid x_{<t})=\\mathrm{softmax}(h_{\\mathrm{final}}W_U)$',
    'S(Y)=Σ log P(yt|y<t)': '$S(Y)=\\sum_t\\log P(y_t\\mid y_{<t})$',
    'p=softmax(z/T)': '$p=\\mathrm{softmax}(z/T)$',
    'invalid logit=-∞': '$\\mathrm{invalid\\ logit}=-\\infty$',
    'ot=softmax(qtK1:tᵀ/√dk)V1:t': '$o_t=\\mathrm{softmax}(q_tK_{1:t}^\\top/\\sqrt{d_k})V_{1:t}$',
    'MKV=2L n nKV dh b': '$M_{KV}=2Ln n_{KV}d_hb$',
    'L=-(1/|S|)Σ log pθ(yi|ci)': '$L=-\\frac{1}{|S|}\\sum_{i\\in S}\\log p_\\theta(y_i\\mid c_i)$',
    'mt=β1m+1-β1g ; vt=β2v+1-β2g²': '$m_t=\\beta_1m_{t-1}+(1-\\beta_1)g_t$, $v_t=\\beta_2v_{t-1}+(1-\\beta_2)g_t^2$',
    'θ=(1-ηλ)θ-ηd': '$\\theta=(1-\\eta\\lambda)\\theta-\\eta d$',
    'ptrain=Σ αk pk': '$p_{\\mathrm{train}}=\\sum_k\\alpha_kp_k$',
    'C≈6ND ; L=E+A/N^α+B/D^β': '$C\\approx6ND$, $L=E+A/N^\\alpha+B/D^\\beta$',
    'W=W0+α/r BA ; params=r(din+dout)': '$W=W_0+\\frac{\\alpha}{r}BA$, $\\text{params}=r(d_{\\mathrm{in}}+d_{\\mathrm{out}})$',
    'LSFT=-Σ log p(yt|x,y<t)': '$\\mathcal{L}_{\\mathrm{SFT}}=-\\sum_t\\log p_\\theta(y_t\\mid x,y_{<t})$',
    'P(yw≻yl)=σ(rw-rl)': '$P(y_w\\succ y_l)=\\sigma(r(y_w)-r(y_l))$',
    'max E[r]-β KL(πθ||πref)': '$\\max\\ \\mathbb{E}[r]-\\beta\\mathrm{KL}(\\pi_\\theta\\|\\pi_{\\mathrm{ref}})$',
    'A=R-b': '$A=R-b$',
    'L_DPO=-log σ(β[log πθ/πref differences])': '$\\mathcal{L}_{\\mathrm{DPO}}=-\\log\\sigma\\left(\\beta\\left[\\log\\frac{\\pi_\\theta(y_w)}{\\pi_{\\mathrm{ref}}(y_w)}-\\log\\frac{\\pi_\\theta(y_l)}{\\pi_{\\mathrm{ref}}(y_l)}\\right]\\right)$',
    'y~pθ(y|s)': '$y\\sim p_\\theta(y\\mid s)$',
    'F1=2PR/(P+R)': '$F_1=\\frac{2PR}{P+R}$',
    'cos(a,b)=aᵀb/(||a|| ||b||)': '$\\cos(a,b)=\\frac{a^\\top b}{\\|a\\|\\|b\\|}$',
    'Recall@k=|relevant∩top-k|/|relevant|': '$\\mathrm{Recall@}k=\\frac{|\\mathrm{relevant}\\cap\\mathrm{top}\\text{-}k|}{|\\mathrm{relevant}|}$',
    'Agent=LLM+tools+memory+loop': '$\\mathrm{Agent}=\\mathrm{LLM}+\\mathrm{tools}+\\mathrm{memory}+\\mathrm{loop}$'
  };
  function cheatTex(f){ return CHEAT_TEX[f] || f; }

  window.mathify = mathify;
  window.cheatTex = cheatTex;
})();
