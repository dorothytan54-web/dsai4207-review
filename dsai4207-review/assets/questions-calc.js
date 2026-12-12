/* DSAI4207 计算与简答题库：全部为 Practice Exam 改写题或基于 Lecture 的扩充题 */
/* 简答题采用 self-grade：用户对照参考答案自评 */
window.QBANK_CALC = [
  /* ---------- L1 ---------- */
  {id:"CA01",lec:1,topic:"序列概率与困惑度",src:"改写",
   q:"A three-token sequence has conditional probabilities 1/2, 1/8 and 1/4, all of which are scored. Compute (a) the sequence probability P, (b) the mean NLL, and (c) the perplexity.",
   qzh:"某三词序列的条件概率为 1/2、1/8、1/4，三者都计分。求 (a) 序列概率 P；(b) 平均 NLL；(c) 困惑度 PPL。",
   answer:"P = 1/2 × 1/8 × 1/4 = 1/64；(a) P=1/64；(b) L = −(1/3)ln(1/64) = (6 ln 2)/3 = 2 ln 2 ≈ 1.386；(c) PPL = e^L = e^(2 ln 2) = 4",
   hint:{en:"Chain rule; mean NLL = -(1/N) ln P; PPL = exp(mean NLL).",zh:"链式法则；平均 NLL=−(1/N)ln P；PPL=exp(平均 NLL)。"},
   ex:{en:"(a) P = (1/2)(1/8)(1/4) = 1/64. (b) Mean NLL = -(1/3) ln(1/64) = (1/3) ln 64 = (1/3)(6 ln 2) = 2 ln 2 ≈ 1.386. (c) PPL = exp(2 ln 2) = 4. This is the geometric-mean branching factor: on average the model is as uncertain as choosing among 4 equally likely tokens.",zh:"(a) P=(1/2)(1/8)(1/4)=1/64。(b) 平均 NLL=−(1/3)ln(1/64)=(1/3)ln64=2ln2≈1.386。(c) PPL=exp(2ln2)=4。可理解为“等效等概率候选数”为 4。"}},

  {id:"CA02",lec:1,topic:"预训练-微调-对齐分工",src:"扩充",
   q:"In two or three sentences, explain what each stage (pretraining, SFT, alignment) contributes and what would go wrong if you skipped SFT and applied RLHF directly to the base model.",
   qzh:"用两三句话说明预训练、SFT、对齐各阶段的贡献；若跳过 SFT 直接对基座模型做 RLHF，会出现什么问题？",
   answer:"预训练从海量文本学到通用语言与知识；SFT 用示范数据教会模型遵循指令与输出格式；对齐（偏好优化）再按人类偏好调整行为。跳过 SFT 时基座模型不会稳定遵循指令，采样出的回答大多不合格式，偏好数据信号稀疏且奖励模型难以训练，RLHF 效果差甚至不稳定。",
   hint:{en:"Pretraining gives capability, SFT gives instruction-following behaviour, alignment refines preferences.",zh:"预训练给能力，SFT 给指令跟随行为，对齐再按偏好微调。"},
   ex:{en:"Pretraining on raw text builds general language competence and world knowledge but produces a text completer, not an assistant. SFT on curated instruction-response pairs teaches the model to follow instructions and adopt the desired response format. Alignment (RLHF/DPO) then shapes behaviour according to human preferences. If SFT is skipped, the base model rarely produces well-formed instruction-following answers, so preference comparisons are noisy and the reward model gets little useful signal; policy optimisation becomes unstable and may exploit the weak reward.",zh:"原始文本预训练给出通用语言能力与知识，但产出的是“续写器”而非助手。SFT 用指令-回答示范教会模型遵循指令和格式；对齐再按人类偏好调整行为。跳过 SFT，基座模型很少产出合规的指令回答，偏好比较噪声大、奖励模型学不到有用信号，策略优化不稳定且容易利用弱奖励。"}},

  /* ---------- L2 ---------- */
  {id:"CA03",lec:2,topic:"加一平滑计算",src:"改写",
   q:"For a context h, next-token counts over {a,b,c,d} are (5,1,0,0). Compute (a) the unsmoothed p(a|h) and p(c|h), then (b) the add-one smoothed distribution with |V|=4. Explain what changed and why.",
   qzh:"上下文 h 的下一词计数在 {a,b,c,d} 上为 (5,1,0,0)。求 (a) 未平滑的 p(a|h)、p(c|h)；(b) |V|=4 的加一平滑分布。解释变化及原因。",
   answer:"(a) C(h)=6，未平滑 p(a|h)=5/6≈0.833，p(c|h)=0；(b) 平滑后计数 (6,2,1,1)，分母 6+4=10，分布 (3/5, 1/5, 1/10, 1/10)。高频词概率下降，未见词从 0 变为正值：平滑用少量概率质量换取对未见事件的鲁棒性。",
   hint:{en:"p(w|h) = (C(h,w)+1)/(C(h)+|V|).",zh:"p(w|h)=(计数+1)/(总计数+词表大小)。"},
   ex:{en:"Total C(h)=5+1+0+0=6. Unsmoothed: p(a|h)=5/6≈0.833, p(c|h)=0. Add-one with |V|=4: add 1 to every count -> (6,2,1,1); denominator = 6+4=10. Distribution = (0.6, 0.2, 0.1, 0.1). p(a|h) drops from 0.833 to 0.6 while p(c|h) rises from 0 to 0.1. Smoothing trades a little accuracy on seen events for non-zero probability on unseen ones, avoiding zero-probability catastrophic penalties.",zh:"计数和 C(h)=6。未平滑：p(a|h)=5/6≈0.833，p(c|h)=0。加一平滑（|V|=4）：每个计数加 1 得 (6,2,1,1)，分母 6+4=10，分布 (0.6,0.2,0.1,0.1)。p(a|h) 从 0.833 降到 0.6，p(c|h) 从 0 升到 0.1。平滑牺牲少量已见事件概率，换取未见事件的非零概率，避免零概率导致的灾难性后果。"}},

  {id:"CA04",lec:2,topic:"NLL 与 PPL 换算",src:"扩充",
   q:"A model has mean NLL 1.609 per token. (a) Compute its perplexity. (b) Another model has PPL = 12; roughly how many times higher in perplexity is it, and is higher PPL better or worse?",
   qzh:"某模型平均 NLL=1.609。(a) 求困惑度；(b) 另一模型 PPL=12，其困惑度约为几倍？PPL 更高是更好还是更差？",
   answer:"(a) ln5≈1.609，故 PPL=e^1.609≈5；(b) 12/5≈2.4 倍，PPL 更高表示更差（等效候选数更多、对测试文本拟合更差）。",
   hint:{en:"PPL = exp(mean NLL); ln 5 ≈ 1.609.",zh:"PPL=exp(平均 NLL)；ln5≈1.609。"},
   ex:{en:"(a) PPL = e^{1.609} ≈ 5 because ln5 ≈ 1.6094. (b) 12/5 = 2.4, so the second model's perplexity is about 2.4x higher. Lower perplexity is better: it means the model assigns higher probability to the test tokens, equivalent to a smaller effective number of equally likely choices.",zh:"(a) ln5≈1.6094，故 PPL≈5。(b) 12/5=2.4，第二个模型困惑度约高 2.4 倍。PPL 越低越好：表示给测试词的概率越高，等效等概率候选数越少。"}},

  {id:"CA05",lec:2,topic:"MLE 推导",src:"扩充",
   q:"Derive why maximising the corpus likelihood under an autoregressive model is equivalent to minimising the sum of per-token negative log-likelihoods. Write the algebra in three lines.",
   qzh:"推导为何自回归模型下最大化语料似然等价于最小化逐词负对数似然之和。写三行代数式。",
   answer:"L = ∏_t p(x_t | x_<t)；log L = Σ_t log p(x_t | x_<t)；由于 log 单调，argmax L = argmax log L = argmin Σ_t [−log p(x_t | x_<t)] = argmin NLL 总和。",
   hint:{en:"log turns products into sums and is monotone; -log flips maximisation to minimisation.",zh:"log 把连乘变求和且单调；−log 把最大化翻成最小化。"},
   ex:{en:"(1) Likelihood: L(theta) = product_t p_theta(x_t | x_<t). (2) Take logs: log L = sum_t log p_theta(x_t | x_<t). (3) Since log is monotonically increasing, argmax L = argmax log L; multiplying by -1 gives argmin sum_t [-log p_theta(x_t|x_<t)], the total NLL. Dividing by the number of tokens gives mean NLL, which differs only by a constant factor.",zh:"(1) 似然 L(θ)=∏_t p_θ(x_t|x_<t)。(2) 取对数：logL=Σ_t log p_θ(x_t|x_<t)。(3) log 单调递增，故 argmaxL=argmaxlogL；乘 −1 得 argmin Σ_t[−log p_θ(x_t|x_<t)]，即 NLL 总和。除以词数得平均 NLL，只差一个常数因子。"}},

  /* ---------- L3 ---------- */
  {id:"CA06",lec:3,topic:"softmax 交叉熵梯度",src:"改写",
   q:"At one position, softmax probabilities are (0.1, 0.6, 0.3) and the target is the second class, y=(0,1,0). (a) Compute dL/dz. (b) If eta=0.2, how much does a gradient step add to the target logit? (c) Explain the sign.",
   qzh:"某位置 softmax 概率 (0.1,0.6,0.3)，目标是第二类 y=(0,1,0)。(a) 求 dL/dz；(b) η=0.2 时一步梯度更新给目标 logit 加多少？(c) 解释符号。",
   answer:"(a) dL/dz = p−y = (0.1, −0.4, 0.3)；(b) 更新 z←z−η(p−y)，目标分量增加 η×0.4=0.08；(c) 目标分量为负，沿负梯度走即抬高目标 logit，使目标概率上升、损失下降。",
   hint:{en:"For softmax + cross-entropy, dL/dz = p - y.",zh:"softmax + 交叉熵的梯度恒为 p−y。"},
   ex:{en:"(a) dL/dz = (0.1,0.6,0.3) - (0,1,0) = (0.1,-0.4,0.3). Note the components sum to zero. (b) z <- z - eta*(p-y) adds -0.2*(-0.4) = +0.08 to z_2. (c) The target component is negative because p_target < 1; subtracting a negative gradient raises the target logit. Non-target logits are lowered. This is exactly what cross-entropy should do.",zh:"(a) dL/dz=(0.1,0.6,0.3)−(0,1,0)=(0.1,−0.4,0.3)，分量和为 0。(b) z←z−η(p−y)，目标分量增加 −0.2×(−0.4)=+0.08。(c) 目标分量为负（因 p_target<1）；减去负梯度即抬高目标 logit，同时压低非目标 logit，正是交叉熵期望的行为。"}},

  {id:"CA07",lec:3,topic:"无非线性导致坍缩",src:"改写",
   q:"Write out the algebra showing why three linear layers z = W3(W2(W1 x)) can be replaced by a single matrix. Then state in one sentence what ReLU changes.",
   qzh:"写出代数式说明三层线性层 z=W3(W2(W1x)) 为何可替换为单个矩阵；再用一句话说明 ReLU 改变了什么。",
   answer:"z = W3(W2(W1x)) = (W3W2W1)x = Wx，其中 W=W3W2W1 仍是矩阵，三层坍缩为单层（若有偏置则合并为一个仿射变换）。ReLU 引入非线性，使各层复合不再坍缩，深度才带来额外表达能力。",
   hint:{en:"Matrix multiplication is associative; composition of affine maps is affine.",zh:"矩阵乘法满足结合律；仿射映射的复合仍是仿射。"},
   ex:{en:"By associativity, W3(W2(W1 x)) = (W3 W2 W1) x. Define W = W3 W2 W1; W is just another matrix of compatible shape, so the three-layer network is a single linear map. With biases, z = W3(W2(W1 x + b1) + b2) + b3 = W x + b with W = W3W2W1 and b = W3W2b1 + W3b2 + b3. Inserting ReLU between layers breaks the equality: ReLU is not linear, so the composition is no longer an affine map and depth becomes useful.",zh:"由结合律 W3(W2(W1x))=(W3W2W1)x。令 W=W3W2W1，W 仍是同形矩阵，三层网络等价于单层线性映射。带偏置时 z=Wx+b，其中 W=W3W2W1、b=W3W2b1+W3b2+b3。层间插入 ReLU 后等式不再成立：ReLU 非线性，复合不再是仿射变换，深度才有意义。"}},

  {id:"CA08",lec:3,topic:"死亡 ReLU 单元",src:"改写",
   q:"In a two-layer network h = ReLU(W1 x), z = W2 h, a particular input makes the third pre-activation negative so h3 = 0. (a) Which column of W2 has zero gradient from this example? (b) What happens to the gradient flowing to the third row of W1? (c) Name one consequence for training.",
   qzh:"两层网络 h=ReLU(W1x)、z=W2h 中，某输入使第三个激活前值为负，故 h3=0。(a) W2 的哪一列梯度为 0？(b) 流到 W1 第三行的梯度如何？(c) 说出对训练的一个后果。",
   answer:"(a) W2 第三列：h3=0，输出不依赖它，∂L/∂W2[:,3]=0；(b) ReLU 在负区导数为 0，链式法则使 ∂L/∂(W1[3,:]) 也为 0；(c) 该单元此后可能持续不被激活（“死亡 ReLU”），参数不再更新，相当于永久失活；可用 LeakyReLU 等缓解。",
   hint:{en:"ReLU has zero derivative for negative pre-activation; chain rule then kills upstream gradients too.",zh:"ReLU 在负区导数为 0，链式法则使上游梯度也为 0。"},
   ex:{en:"(a) The third column of W2: z does not depend on h3 when h3=0, so dL/dW2[:,3] = (dL/dz) * h3 = 0. (b) ReLU'(negative) = 0, so by the chain rule dL/d(W1[3,:]) = dL/dh3 * ReLU'(a3) * x = 0. (c) If this persists, the unit never activates and never receives gradients — a 'dead ReLU'. Large parts of a network can become inactive; LeakyReLU/GELU or careful initialization mitigate this.",zh:"(a) W2 第三列：h3=0 时 z 不依赖它，dL/dW2[:,3]=(dL/dz)·h3=0。(b) ReLU 在负区导数为 0，链式法则给 dL/d(W1[3,:])=dL/dh3·ReLU'(a3)·x=0。(c) 若持续如此，该单元永不激活、永不更新，即“死亡 ReLU”，网络可能大范围失活；可用 LeakyReLU/GELU 或合适初始化缓解。"}},

  {id:"CA09",lec:3,topic:"BPE 编码过程",src:"扩充",
   q:"BPE merge rules in priority order are [('a','b') -> 'ab', ('ab','c') -> 'abc', ('d','e') -> 'de']. Trace the encoding of the string 'abcde' step by step and give the final token sequence.",
   qzh:"BPE 合并规则按优先级为 [('a','b')→'ab', ('ab','c')→'abc', ('d','e')→'de']。逐步追踪字符串 'abcde' 的编码并给出最终 token 序列。",
   answer:"初始 a,b,c,d,e → 应用 a+b→ab 得 ab,c,d,e → 应用 ab+c→abc 得 abc,d,e → 应用 d+e→de 得 abc,de。最终 token 序列为 [abc, de]。",
   hint:{en:"Replay learned merges in priority order until no rule applies.",zh:"按学习到的优先级顺序反复应用合并规则，直到无可合并项。"},
   ex:{en:"Start from characters: [a,b,c,d,e]. Highest-priority merge a+b -> ab gives [ab,c,d,e]. Next rule ab+c -> abc gives [abc,d,e]. Next applicable rule d+e -> de gives [abc,de]. No further rules apply. The final encoding is [abc, de]. Encoding applies only learned merges in learned order; it never creates a new merge.",zh:"从字符 [a,b,c,d,e] 出发：a+b→ab 得 [ab,c,d,e]；ab+c→abc 得 [abc,d,e]；d+e→de 得 [abc,de]。无规则可再用，最终编码 [abc,de]。编码只应用已学到的合并及其顺序，不会创造新规则。"}},

  {id:"CA10",lec:3,topic:"嵌入与 LM head 参数量",src:"扩充",
   q:"A model has vocabulary |V| = 32,000 and hidden dimension d = 4,096. (a) How many parameters are in the embedding table? (b) How many in an untied LM head? (c) What fraction of a 7B-parameter model do the two together represent?",
   qzh:"模型词表 |V|=32,000，隐藏维度 d=4,096。(a) 嵌入表有多少参数？(b) 不共享权重的 LM head 有多少？(c) 两者合计约占 7B 参数模型的多少比例？",
   answer:"(a) 32,000×4,096 = 131,072,000 ≈ 1.31×10⁸；(b) 同样 131,072,000；(c) 合计 262,144,000 ≈ 0.262B，约占 7B 的 3.7%。",
   hint:{en:"Embedding table is |V| x d; an untied LM head is another matrix of the same shape.",zh:"嵌入表 |V|×d；不共享的 LM head 是同样大小的矩阵。"},
   ex:{en:"(a) Embedding parameters = 32,000 * 4,096 = 131,072,000. (b) An untied LM head maps d -> |V|, i.e. another |V| x d matrix = 131,072,000 parameters. (c) Total = 262,144,000 ≈ 0.262B, which is 0.262/7 ≈ 3.7% of a 7B model. Tying the LM head to the embedding table halves this cost, which is why small models often do it.",zh:"(a) 嵌入参数=32,000×4,096=131,072,000。(b) 不共享的 LM head 是 d→|V| 的矩阵，同样 131,072,000 参数。(c) 合计 262,144,000≈0.262B，占 7B 的约 3.7%。 tying（共享）可省一半，因此小模型常用共享权重。"}},

  /* ---------- L4 ---------- */
  {id:"CA11",lec:4,topic:"掩码注意力权重与输出",src:"改写",
   q:"In one attention head, V1=(2,0), V2=(0,6), V3=(1,1). The scaled scores to keys 1,2,3 are 0, ln2, and -inf (position 3 is masked). (a) Compute the attention weights. (b) Compute the head output o.",
   qzh:"单注意力头中 V1=(2,0)、V2=(0,6)、V3=(1,1)，缩放分数为 0、ln2、−∞（位置 3 被掩码）。(a) 求注意力权重；(b) 求输出 o。",
   answer:"(a) exp 分数 = (1, 2, 0)，和为 3，权重 = (1/3, 2/3, 0)；(b) o = (1/3)(2,0) + (2/3)(0,6) = (2/3, 4)。",
   hint:{en:"exp(0)=1, exp(ln2)=2, exp(-inf)=0; normalise, then weighted-sum the V vectors.",zh:"指数化 (1,2,0)，归一化后对 V 加权求和。"},
   ex:{en:"Masked scores: (0, ln2, -inf). Exponentiating gives (1, 2, 0); sum = 3. Weights = (1/3, 2/3, 0). Output o = (1/3)(2,0) + (2/3)(0,6) + 0*(1,1) = (2/3, 0) + (0, 4) = (2/3, 4). Ignoring the mask would give weights (1,2,1)/4 and a different answer.",zh:"掩码后分数 (0,ln2,−∞)，指数化 (1,2,0)，和为 3，权重 (1/3,2/3,0)。输出 o=(1/3)(2,0)+(2/3)(0,6)=(2/3,0)+(0,4)=(2/3,4)。忽略掩码会得到 (1,2,1)/4 的错误权重。"}},

  {id:"CA12",lec:4,topic:"注意力复杂度估算",src:"扩充",
   q:"For a sequence of n=4096 tokens and model dimension d=128, estimate (a) the number of entries in the attention score matrix and (b) the order of multiply-add operations for QK^T (use n^2 d). Explain why this motivates efficient attention.",
   qzh:"n=4096、d=128 时，估算 (a) 注意力分数矩阵元素数；(b) QKᵀ 的乘加量级（用 n²d）。解释为何这催生高效注意力。",
   answer:"(a) n² = 4096² = 16,777,216 ≈ 1.68×10⁷ 个分数；(b) n²d = 16,777,216×128 ≈ 2.15×10⁹ 次乘加。序列长度翻倍，计算与显存约变 4 倍，长上下文因此昂贵，需稀疏/线性注意力或 FlashAttention 等优化。",
   hint:{en:"The score matrix is n x n; each entry costs d multiply-adds.",zh:"分数矩阵 n×n，每项需 d 次乘加。"},
   ex:{en:"(a) The score matrix has n^2 = 4096^2 = 16,777,216 entries ≈ 16.8 million. Stored in fp16 that is ~32 MB per head per layer. (b) QK^T costs about n^2 d = 16,777,216 * 128 ≈ 2.15e9 multiply-adds, and the same order again for multiplying by V. Both scale quadratically in n, so doubling context roughly quadruples attention cost — motivating sparse/linear attention, FlashAttention and KV-cache optimisations.",zh:"(a) 分数矩阵有 n²=4096²=16,777,216 项≈1680 万；fp16 每层每头约 32 MB。(b) QKᵀ 约 n²d=2.15×10⁹ 次乘加，乘 V 同量级。两者对 n 都是二次，上下文翻倍成本约变四倍，因此催生稀疏/线性注意力、FlashAttention 与缓存优化。"}},

  {id:"CA13",lec:4,topic:"多头注意力参数量",src:"扩充",
   q:"A multi-head attention layer has d_model=512, h=8 heads, with d_k=d_v=64. Compute the parameter counts for (a) the Q,K,V projections together and (b) the output projection W^O. (c) Give the total for one layer.",
   qzh:"多头注意力层 d_model=512、h=8、d_k=d_v=64。求 (a) Q、K、V 投影合计参数；(b) 输出投影 W^O 参数；(c) 单层总计。",
   answer:"(a) 每个投影 512×512=262,144，三个共 786,432；(b) W^O 为 512×512=262,144；(c) 合计 1,048,576 ≈ 1.05M 参数（不含偏置）。",
   hint:{en:"Each projection maps d_model to h*d_k; with h*d_k = d_model each is d_model x d_model.",zh:"每个投影 d_model→h·d_k；此处 h·d_k=512，故每个都是 512×512。"},
   ex:{en:"Each of Q, K, V has shape (d_model, h*d_k) = (512, 8*64) = (512, 512), so 262,144 parameters each. (a) Three projections: 3 * 262,144 = 786,432. (b) W^O maps h*d_v = 512 back to d_model = 512, another 262,144. (c) Total = 1,048,576 ≈ 1.05M parameters, excluding biases. Note that h heads with d_k=d_model/h keep the parameter count the same as a single head.",zh:"Q、K、V 各为 (512, 8×64)=(512,512)，各 262,144 参数。(a) 三个合计 786,432。(b) W^O 把 512 映回 512，也是 262,144。(c) 总计 1,048,576≈1.05M（不含偏置）。当 d_k=d_model/h 时，头数增加不改变参数总量。"}},

  /* ---------- L5 ---------- */
  {id:"CA14",lec:5,topic:"RoPE 相对位置分数",src:"改写",
   q:"With RoPE angle step theta = pi/3 and unit vectors q=k=(1,0), compute the attention score (before scaling) for position pairs (m,n) = (1,3) and (2,4). Explain why the two are equal.",
   qzh:"RoPE 角度步长 θ=π/3，单位向量 q=k=(1,0)。求位置对 (1,3) 与 (2,4) 的注意力分数（不缩放），并解释为何相等。",
   answer:"s(m,n) = (R_m q)ᵀ(R_n k) = qᵀR_{(n−m)θ}k = cos((n−m)θ)。两对都有 n−m=2，故 s=cos(2π/3)=−1/2。分数只依赖相对偏移，与绝对位置无关。",
   hint:{en:"Rotations compose: (R_m q)^T (R_n k) = q^T R_{(n-m)theta} k.",zh:"旋转可复合：点积只依赖 n−m。"},
   ex:{en:"Rotating q by m*theta and k by n*theta, (R_m q)^T (R_n k) = q^T R_{(n-m)theta} k. For q=k=(1,0), this equals cos((n-m)*theta). With theta = pi/3 and n-m = 2: s = cos(2pi/3) = -1/2 for both (1,3) and (2,4). Explicitly, R(1*theta)(1,0) = (cos theta, sin theta) and R(3*theta)(1,0) = (cos 3theta, sin 3theta); their dot product is cos(3theta - theta) by the cosine difference identity. Same offset, same score.",zh:"q 旋转 mθ、k 旋转 nθ 后，(R_mq)ᵀ(R_nk)=qᵀR_{(n−m)θ}k；q=k=(1,0) 时为 cos((n−m)θ)。θ=π/3、n−m=2，两对都为 cos(2π/3)=−1/2。用余弦差角公式直接展开旋转后的向量也得到同一结果：相同偏移必得相同分数。"}},

  {id:"CA15",lec:5,topic:"因果掩码矩阵",src:"扩充",
   q:"Write the 4x4 causal attention mask M (entries 0 for allowed, -inf for blocked) for positions 1..4. State which positions the query at position 3 can attend to, and why the diagonal must be 0.",
   qzh:"写出位置 1..4 的 4×4 因果注意力掩码 M（允许为 0，禁止为 −∞）。说明位置 3 的 query 能关注哪些位置，以及对角线为何必须是 0。",
   answer:"M（行=query，列=key）：第1行 [0, −∞, −∞, −∞]；第2行 [0, 0, −∞, −∞]；第3行 [0, 0, 0, −∞]；第4行 [0, 0, 0, 0]。位置 3 可关注 1、2、3，不能看未来位置 4。对角线必须为 0，否则词无法使用自身表示，自注意力会失去恒等路径。",
   hint:{en:"Causal mask allows j <= i and blocks j > i.",zh:"因果掩码允许 j≤i，屏蔽 j>i。"},
   ex:{en:"M[i][j] = 0 if j <= i, else -inf. Rows (query positions 1..4): [0,-inf,-inf,-inf], [0,0,-inf,-inf], [0,0,0,-inf], [0,0,0,0]. The query at position 3 can read keys 1, 2 and 3 but not the future key 4. The diagonal must be 0: if a token could not attend to itself, even the identity mapping would be lost and each layer would be forced to mix information from other positions, which is not the intended autoregressive behaviour.",zh:"M[i][j]=0（若 j≤i），否则 −∞。四行依次为 [0,−∞,−∞,−∞]、[0,0,−∞,−∞]、[0,0,0,−∞]、[0,0,0,0]。位置 3 可读 1、2、3，不能看未来的 4。对角线必须为 0：否则词无法关注自身，连恒等映射都丢失，每层被迫混入其他位置信息，不符合自回归设定。"}},

  /* ---------- L6 ---------- */
  {id:"CA16",lec:6,topic:"温度与 argmax",src:"改写",
   q:"Given logits z=(3,1,0), show that greedy decoding picks the same token at T=1 and T=2, and compute the actual probability of the top token under each temperature.",
   qzh:"给定 logits z=(3,1,0)，说明 T=1 与 T=2 时贪心解码选中同一词，并计算两种温度下首位词的真实概率。",
   answer:"argmax 不变：对 T>0，softmax(z/T) 对 z_i 单调，z₁=3 最大。T=1：p₁=e³/(e³+e+1)≈20.085/23.803≈0.844；T=2：z/T=(1.5,0.5,0)，p₁≈4.482/7.131≈0.628。温度改变概率分布形状（多样性），但不改变排序。",
   hint:{en:"Dividing all logits by a positive T preserves their ordering but changes the softmax gaps.",zh:"T>0 缩放不改变 logit 排序，但改变 softmax 差距。"},
   ex:{en:"For any T>0, z_1=3 remains the largest logit and softmax is monotone in each component, so argmax is token 1 for both temperatures. T=1: exp(3)=20.085, exp(1)=2.718, exp(0)=1, sum=23.803, p_1≈0.844. T=2: z/T=(1.5,0.5,0), exp=(4.482,1.649,1), sum=7.131, p_1≈0.628. Greedy decoding is unchanged; sampling is more diverse at T=2 because the distribution is flatter.",zh:"对 T>0，z₁=3 始终是最大 logit，softmax 各分量单调，故两种温度 argmax 都是第 1 类。T=1：exp=(20.085,2.718,1)，和 23.803，p₁≈0.844；T=2：z/T=(1.5,0.5,0)，exp=(4.482,1.649,1)，和 7.131，p₁≈0.628。贪心解码不变，但 T=2 分布更平、采样更多样。"}},

  {id:"CA17",lec:6,topic:"KV cache 显存估算",src:"改写",
   q:"Estimate the KV cache size in elements for L=24 layers, n=4096 tokens, n_kv=4 KV heads, d_h=128, batch=1, using M = 2 L n n_kv d_h b. Then state how M changes if the model switches from GQA (4 KV heads) to MHA (32 KV heads).",
   qzh:"用 M=2L·n·n_kv·d_h·b 估算 L=24、n=4096、n_kv=4、d_h=128、b=1 的 KV cache 元素数；若从 GQA（4 KV 头）改为 MHA（32 KV 头），M 如何变化？",
   answer:"M = 2×24×4096×4×128×1 = 100,663,296 ≈ 1.0×10⁸ 个元素；fp16 下约 2.0×10⁸ 字节 ≈ 192 MiB。改为 32 个 KV 头后 n_kv 乘 8，缓存也乘 8，约 8.05×10⁸ 元素。",
   hint:{en:"The factor 2 is for K and V; cache size is linear in n_kv.",zh:"系数 2 表示 K 与 V；缓存与 KV 头数成正比。"},
   ex:{en:"M = 2 * 24 * 4096 * 4 * 128 * 1 = 100,663,296 elements ≈ 1.0e8. At 2 bytes (fp16) that is ~201 MB (~192 MiB). Switching to MHA with n_kv=32 multiplies n_kv by 8, so M becomes ~805,306,368 elements (~1.6 GB in fp16). This is why GQA/MQA and quantisation are standard for long-context serving.",zh:"M=2×24×4096×4×128=100,663,296 个元素≈1.0×10⁸；fp16 约 201 MB（192 MiB）。改为 32 个 KV 头后 n_kv 变为 8 倍，缓存约 805,306,368 个元素（fp16 约 1.6 GB）。这正是长上下文服务使用 GQA/MQA 与量化的原因。"}},

  {id:"CA18",lec:6,topic:"top-p 候选集计算",src:"扩充",
   q:"A probability distribution over five tokens is (0.60, 0.20, 0.10, 0.07, 0.03). Determine the candidate set for (a) top-k with k=3 and (b) top-p with p=0.8. Explain why the two sets differ.",
   qzh:"五个 token 的概率为 (0.60,0.20,0.10,0.07,0.03)。求 (a) top-k(k=3) 与 (b) top-p(p=0.8) 的候选集，并解释差异。",
   answer:"(a) top-k=3：概率 0.60、0.20、0.10 三个词；(b) top-p=0.8：累计 0.60→0.80，只需前两个词（累计恰达 0.8）。top-k 固定个数；top-p 固定概率质量，个数随分布尖锐程度变化——本分布很尖，top-p 只留 2 个。",
   hint:{en:"Top-p keeps the smallest set whose cumulative probability reaches p.",zh:"top-p 保留累计概率达 p 的最小集合。"},
   ex:{en:"(a) Top-k with k=3 keeps the three largest: probabilities 0.60, 0.20, 0.10; their mass is 0.90. (b) Top-p with p=0.8 adds tokens in descending order until cumulative mass reaches 0.8: 0.60, then 0.60+0.20=0.80 — already reached, so the set is just the top two tokens. Top-k fixes the count regardless of shape; top-p fixes the mass so the count adapts: peaked distributions yield few candidates, flat distributions yield many.",zh:"(a) top-k=3 保留最大的三个：0.60、0.20、0.10，累计质量 0.90。(b) top-p=0.8 按降序累加到 0.8：0.60，再加 0.20 得 0.80，已达标，故只保留前两个。top-k 固定个数不看分布；top-p 固定质量，个数自适应——尖锐分布候选少，平坦分布候选多。"}},

  {id:"CA19",lec:6,topic:"长度归一化",src:"扩充",
   q:"Candidate A has sum of log-probabilities -1.5 over 3 tokens; candidate B has -2.0 over 10 tokens. (a) Which wins under the raw sum? (b) Which wins after dividing by length? (c) Explain the bias being corrected.",
   qzh:"候选 A 的 log 概率和为 −1.5（3 词），候选 B 为 −2.0（10 词）。(a) 原始和谁更优？(b) 除以长度后谁更优？(c) 解释被修正的偏置。",
   answer:"(a) 原始和：A(−1.5)>−2.0，A 胜；(b) 归一化：A=−1.5/3=−0.5，B=−2.0/10=−0.2，B 胜（−0.2 更大）；(c) 每个 log 概率非正，长句累加更多负项导致原始和天然偏低，偏向短句；除以长度消除该系统性偏置。",
   hint:{en:"Higher (less negative) log-probability is better; normalisation removes the length penalty.",zh:"log 概率越大（越接近 0）越好；归一化去除长度惩罚。"},
   ex:{en:"(a) Raw sum: A = -1.5, B = -2.0; larger is better, so A wins. (b) Per-token: A = -1.5/3 = -0.5, B = -2.0/10 = -0.2; now B wins. (c) Every log-probability is <= 0, so a longer sequence accumulates more negative terms and is systematically penalised by the raw sum. Dividing by length (often with a length penalty exponent) removes this bias. Note that B has a better average per-token probability (-0.2 vs -0.5), corresponding to a lower perplexity.",zh:"(a) 原始和：A=−1.5 > B=−2.0，A 胜。(b) 每词平均：A=−0.5，B=−0.2，−0.2 更大，B 胜。(c) log 概率均≤0，长句累加更多负项，原始和系统性偏向短句；除以长度（常再加长度惩罚指数）消除偏置。B 的每词平均概率更高，对应更低的困惑度。"}},

  /* ---------- L7 ---------- */
  {id:"CA20",lec:7,topic:"AdamW 数值更新",src:"改写",
   q:"With theta=1, gradient g=0.2, eta=0.1, lambda=0.3 and adaptive scale s=4, compute (a) one AdamW step theta' = theta - eta*g - eta*lambda*theta, and (b) one Adam+L2 step theta' = theta - eta*s*(g + lambda*theta). Explain the difference.",
   qzh:"θ=1、g=0.2、η=0.1、λ=0.3、s=4，求 (a) AdamW 一步更新；(b) Adam+L2 一步更新，并解释差异。",
   answer:"(a) AdamW：1−0.1×0.2−0.1×0.3×1 = 1−0.02−0.03 = 0.95；(b) Adam+L2：1−0.1×4×(0.2+0.3×1) = 1−0.4×0.5 = 0.80。AdamW 的衰减解耦、不被 s 缩放；Adam+L2 把 λθ 加进梯度后被 s 放大 4 倍，衰减更强。",
   hint:{en:"AdamW decays outside the adaptive update; Adam+L2 decay is inside and gets scaled.",zh:"AdamW 衰减在自适应更新之外；Adam+L2 的衰减在梯度内、会被缩放。"},
   ex:{en:"(a) AdamW: theta' = 1 - 0.1*0.2 - 0.1*0.3*1 = 1 - 0.02 - 0.03 = 0.95. (b) Adam+L2: theta' = 1 - 0.1*4*(0.2 + 0.3) = 1 - 0.4*0.5 = 1 - 0.20 = 0.80. The difference is that in Adam+L2 the decay term lambda*theta is added to the gradient before the adaptive scaling s, so it is multiplied by s=4; AdamW applies decay separately with no such scaling. This decoupling is why AdamW generalises better in practice.",zh:"(a) AdamW：1−0.02−0.03=0.95。(b) Adam+L2：1−0.1×4×(0.2+0.3)=1−0.20=0.80。差异在于 Adam+L2 把 λθ 加入梯度后再乘自适应因子 s，因此衰减被放大 4 倍；AdamW 单独施加衰减、不受 s 缩放。这种解耦正是 AdamW 实践效果更好的原因。"}},

  {id:"CA21",lec:7,topic:"训练算力估算",src:"扩充",
   q:"Using C ≈ 6ND, estimate the training compute for a model with N=7e9 parameters trained on D=1e12 tokens. Then state how D must change if N doubles while C is held fixed.",
   qzh:"用 C≈6ND 估算 N=7×10⁹、D=10¹² 的训练算力；若算力固定而 N 翻倍，D 需如何变化？",
   answer:"C ≈ 6×7×10⁹×10¹² = 4.2×10²² FLOPs。若 N 翻倍到 1.4×10¹⁰ 且 C 不变，D 必须减半到 5×10¹¹ token。乘积 ND 决定算力，两者成反比。",
   hint:{en:"C = 6ND; with C fixed, D is inversely proportional to N.",zh:"C=6ND；C 固定时 D 与 N 成反比。"},
   ex:{en:"C ≈ 6 * 7e9 * 1e12 = 4.2e22 FLOPs. If N doubles to 1.4e10 while C stays at 4.2e22, then D = C/(6N) = 4.2e22 / (8.4e10) = 5e11 tokens — half as many. This inverse relationship underlies compute-optimal scaling: spending more on parameters means fewer tokens can be processed at the same budget, and the loss is minimised at a balanced choice.",zh:"C≈6×7×10⁹×10¹²=4.2×10²² FLOPs。若 N 翻倍到 1.4×10¹⁰、C 不变，则 D=C/(6N)=5×10¹¹，即减半。这种反比关系是算力最优缩放的基础：参数花得多，同样预算下能处理的 token 就少，损失在均衡处最小。"}},

  /* ---------- L8 ---------- */
  {id:"CA22",lec:8,topic:"LoRA 参数与合并",src:"改写",
   q:"A base weight W0 = [[2,0],[0,3]] is adapted by LoRA with B = [[1],[0]] (2x1) and A = [[0,2]] (1x2), scaling alpha/r = 1. (a) Compute DeltaW = BA and W_eff = W0 + BA. (b) Compute W_eff * (1,1)^T. (c) State rank(BA) and one serving benefit of merging.",
   qzh:"基权重 W0=[[2,0],[0,3]]，LoRA 参数 B=[[1],[0]]、A=[[0,2]]、缩放 α/r=1。(a) 求 ΔW=BA 与 W_eff；(b) 求 W_eff·(1,1)ᵀ；(c) 给出 rank(BA) 与合并的一条服务收益。",
   answer:"(a) BA = [[0,2],[0,0]]，W_eff = [[2,2],[0,3]]；(b) W_eff·(1,1)ᵀ = (4,3)；(c) rank(BA)=1；合并后推理是普通矩阵乘法，无额外低秩分支与逐请求适配器开销。",
   hint:{en:"B is 2x1 and A is 1x2, so BA is 2x2 with rank at most 1.",zh:"B 为 2×1、A 为 1×2，BA 为 2×2 且秩≤1。"},
   ex:{en:"(a) BA = [[1],[0]] * [[0,2]] = [[0,2],[0,0]]. W_eff = [[2,0],[0,3]] + [[0,2],[0,0]] = [[2,2],[0,3]]. (b) W_eff (1,1)^T = (2*1+2*1, 0*1+3*1) = (4,3). (c) rank(BA) <= min(rank A, rank B) = 1. Merging gives a single ordinary weight matrix, so inference has no extra adapter branch; the trade-off is a full-size copy per task instead of one shared base plus tiny factors.",zh:"(a) BA=[[1],[0]]×[[0,2]]=[[0,2],[0,0]]；W_eff=[[2,2],[0,3]]。(b) W_eff·(1,1)ᵀ=(2+2,3)=(4,3)。(c) rank(BA)≤1；合并后是普通矩阵，推理无额外低秩分支；代价是每任务一份全尺寸副本。"}},

  {id:"CA23",lec:8,topic:"LoRA 参数量",src:"扩充",
   q:"For d_in=d_out=4096 and LoRA rank r=16, compute (a) the number of trainable LoRA parameters and (b) the ratio to the full weight matrix. Explain why this matters for serving multiple tasks.",
   qzh:"d_in=d_out=4096、LoRA 秩 r=16，求 (a) 可训练参数量；(b) 与全尺寸权重矩阵的比值。解释这对多任务服务的意义。",
   answer:"(a) r(d_in+d_out)=16×(4096+4096)=131,072；(b) 全矩阵 4096×4096=16,777,216，比值 131,072/16,777,216≈0.78%。因此多个任务只需存一个共享基座加各自的微小 A/B，远省于多份全尺寸微调权重。",
   hint:{en:"A is (r, d_in), B is (d_out, r): total r(d_in + d_out).",zh:"A 为 (r,d_in)、B 为 (d_out,r)，合计 r(d_in+d_out)。"},
   ex:{en:"(a) Parameters = r*d_in + d_out*r = 16*4096 + 4096*16 = 131,072. (b) Full matrix = 4096*4096 = 16,777,216; ratio = 131,072/16,777,216 = 1/128 ≈ 0.78%. One can keep a single shared base model and swap tiny rank-16 factors per task, instead of storing a full 16.8M-parameter copy for each task. Note that if factors are merged for serving, storage again becomes one full matrix per task.",zh:"(a) 参数量=16×4096+4096×16=131,072。(b) 全矩阵=16,777,216，比值=1/128≈0.78%。因此可只存一个共享基座，按任务切换极小的 A/B，而不必每任务存一份 1678 万参数的完整权重。注意若合并后服务，存储又变回每任务一份全尺寸矩阵。"}},

  {id:"CA24",lec:8,topic:"偏好概率计算",src:"改写",
   q:"A reward model gives r_w = ln 10 for the chosen answer and r_l = ln 5 for the rejected one. (a) Compute P(y_w preferred) under Bradley-Terry. (b) What happens to this probability as training increases the reward gap? (c) Why is high reward not the same as correct?",
   qzh:"奖励模型给出 chosen 的 r_w=ln10、rejected 的 r_l=ln5。(a) 按 Bradley-Terry 求 P(y_w 更受偏好)；(b) 训练拉大奖励差时概率如何变？(c) 为何高奖励不等于正确？",
   answer:"(a) r_w−r_l=ln2，σ(ln2)=1/(1+1/2)=2/3；(b) 差值增大时 sigmoid 单调增大，P→1，训练正是最小化 −lnP 来拉大差值；(c) 奖励模型只是人类偏好的学习代理，可能有偏差或被利用（reward hacking），高分回答可能只是“看起来好”却事实错误，仍需独立评估。",
   hint:{en:"P = sigmoid(r_w - r_l); reward models are proxies that can be exploited.",zh:"P=σ(r_w−r_l)；奖励模型是可被利用的代理。"},
   ex:{en:"(a) r_w - r_l = ln10 - ln5 = ln2. P = sigma(ln2) = 1/(1 + e^{-ln2}) = 1/(1 + 1/2) = 2/3. (b) sigmoid is increasing, so a wider gap raises P toward 1; minimising -ln P pushes the gap wider. (c) The reward model is trained on limited human comparisons and can be gamed — fluent, verbose or sycophantic answers may score highly while being factually wrong. Independent evaluation is still required.",zh:"(a) r_w−r_l=ln2，P=σ(ln2)=1/(1+1/2)=2/3。(b) sigmoid 单调递增，差值变大使 P 趋近 1；最小化 −lnP 就是拉大差值。(c) 奖励模型从有限偏好数据学出，可能被利用——流畅、冗长或迎合的答案可能得高分却事实错误，因此仍需独立评估。"}},

  {id:"CA25",lec:8,topic:"DPO 损失公式",src:"改写",
   q:"Write the DPO loss in terms of policy pi_theta and a frozen reference pi_ref. Explain what the ratio compares and why pi_ref must be frozen rather than updated each step.",
   qzh:"写出用策略 π_θ 与冻结参考 π_ref 表示的 DPO 损失。解释比值比较了什么，以及为何 π_ref 必须冻结而不是每步更新。",
   answer:"L = −log σ(β[log(π_θ(y_w)/π_ref(y_w)) − log(π_θ(y_l)/π_ref(y_l))])。比值比较策略相对参考模型对 chosen 与 rejected 的对数概率提升之差；最小化该损失即拉大此差。π_ref 冻结对应 RLHF 中的 KL 约束锚点：若同步更新，惩罚项失去意义，策略会无界漂移并过拟合偏好数据。",
   hint:{en:"DPO reparameterises the RLHF reward using a fixed reference; beta plays the role of the KL weight.",zh:"DPO 用固定参考重参数化奖励；β 对应 KL 权重。"},
   ex:{en:"L_DPO = -log sigma( beta * [ log(pi_theta(y_w)/pi_ref(y_w)) - log(pi_theta(y_l)/pi_ref(y_l)) ] ). The bracket measures how much more the policy raises the chosen answer's log-probability than the rejected one's, relative to the reference. Minimising the loss increases this gap. pi_ref must be frozen because it encodes the KL anchor to the original policy: if it moved with the policy, the constraint would vanish and the model could drift arbitrarily and overfit the preference set. This derivation removes the need for a separate reward model and online rollouts.",zh:"L_DPO=−logσ(β[log(πθ(y_w)/π_ref(y_w))−log(πθ(y_l)/π_ref(y_l))])。括号衡量策略相对参考把 chosen 对数概率抬高多少、比 rejected 多多少；最小化损失即拉大该差。π_ref 必须冻结，因为它编码了相对原策略的 KL 锚点：若跟着更新，约束消失，模型会无界漂移并过拟合偏好集。该推导还省去了单独奖励模型与在线采样。"}},

  /* ---------- L9 ---------- */
  {id:"CA26",lec:9,topic:"pass@k 与 majority vote",src:"改写",
   q:"Four questions each have 4 sampled answers. The numbers of correct samples per question are (2,4,1,1). The majority answer is correct on 2 of the 4 questions. Compute pass@1, pass@4 and cons@4, and state which metric fits a system that returns one answer without seeing a reference.",
   qzh:"4 题各采样 4 个答案，正确样本数为 (2,4,1,1)；多数答案在其中 2 题正确。求 pass@1、pass@4、cons@4，并说明哪种指标适合“不看参考答案、只输出一个答案”的系统。",
   answer:"pass@1=(2+4+1+1)/16=8/16=0.5；pass@4=4/4=1（每题至少一个正确）；cons@4=2/4=0.5。适合单次输出系统的是 pass@1；cons@4 对应多数投票系统；pass@4 需要参考答案来挑选正确样本，不适用于无参考的部署场景。",
   hint:{en:"pass@k = any correct among k; cons@k = accuracy of the majority answer.",zh:"pass@k 看 k 个里是否有正确；cons@k 看多数答案是否正确。"},
   ex:{en:"pass@1 = total correct samples / total samples = 8/16 = 0.5. pass@4 = 4/4 = 1 because every question has at least one correct sample among its four. cons@4 = 2/4 = 0.5 since the majority answer is right on two questions. A deployed assistant emits one answer and cannot see the reference to pick the good sample, so pass@1 is the relevant metric; pass@4 is an oracle-style upper bound. A majority-vote system would be measured by cons@4.",zh:"pass@1=正确样本总数/总样本数=8/16=0.5；pass@4=4/4=1，因为每题四个样本中至少一个正确；多数答案在 2 题正确，cons@4=0.5。已部署助手只输出一个答案且看不到参考答案，无法挑选正确样本，因此相关指标是 pass@1；pass@4 是有“上帝视角”的上界；多数投票系统用 cons@4 衡量。"}},

  {id:"CA27",lec:9,topic:"EM 与 F1 计算",src:"改写",
   q:"The reference is 'the answer is forty two' (5 tokens). Candidate A is 'forty two' (2 tokens, both match). Candidate B is 'the answer is forty three' (5 tokens, 4 match). Neither is exactly the reference. Compute EM and token F1 for both, and explain why F1 can prefer a factually wrong answer.",
   qzh:"参考答案为 'the answer is forty two'（5 词）。候选 A 为 'forty two'（2 词，均匹配）；候选 B 为 'the answer is forty three'（5 词，4 词匹配）。都不完全等于参考。求两者 EM 与词级 F1，并解释为何 F1 可能偏好事实错误的答案。",
   answer:"EM_A=EM_B=0。A：P=2/2=1，R=2/5=0.4，F1=2×1×0.4/(1+0.4)=0.8/1.4≈0.571。B：P=R=4/5=0.8，F1=0.8。B 因共享更多常见词而 F1 更高，但 'three' 与 'two' 是关键事实错误；词面重叠不区分哪个词承载答案，应改用关键字段精确匹配或 claim 级核对。",
   hint:{en:"F1 = 2PR/(P+R); surface overlap ignores which token carries the decisive fact.",zh:"F1=2PR/(P+R)；词面重叠不区分哪个词是决定答案的关键。"},
   ex:{en:"Neither candidate string equals the reference, so EM = 0 for both. A: P = 2/2 = 1, R = 2/5 = 0.4, F1 = 2*1*0.4/(1+0.4) = 0.8/1.4 ≈ 0.571. B: P = R = 4/5 = 0.8, F1 = 0.8. B wins on F1 despite getting the decisive number wrong. Token overlap rewards common words ('the', 'answer', 'is', 'forty') equally with the answer-bearing token. Better evaluation: exact match on the normalised answer field, a rubric, or claim-level fact checking.",zh:"两个候选都不等于参考，EM 均为 0。A：P=1、R=0.4、F1=0.8/1.4≈0.571；B：P=R=0.8、F1=0.8。B 的 F1 更高却把关键数字写错了。词级重叠把常见词与承载答案的词一视同仁。更好的评估方式是对答案字段做精确匹配、使用评分量表或做 claim 级事实验证。"}},

  {id:"CA28",lec:9,topic:"配对评估",src:"改写",
   q:"Prompt P gets 9/12 correct on set X and prompt Q gets 12/16 on set Y. Both are 3/4. Explain in three or four sentences why this does not establish equal quality, and describe the experiment that would.",
   qzh:"提示 P 在题集 X 上 9/12 正确，提示 Q 在题集 Y 上 12/16 正确，两者都是 3/4。用三四句话说明为何这不能证明两者质量相同，并描述应做的实验。",
   answer:"虽然总体准确率相同，但两套题不同，难度分布不可比；总数掩盖了哪些题被各自改好或改坏，可能各有互补的强弱项。此外样本量小，3/4 的估计有较大方差。应让两个提示在同一批题目上运行，记录逐题对错，做配对比较（如 McNemar 检验或逐题 diff），并报告置信区间，才能判断真实差异。",
   hint:{en:"Paired evaluation on identical items plus per-item logs is needed; aggregates on different sets are confounded.",zh:"需在相同题目上做配对评估并记录逐题结果；不同题集的汇总数存在混淆。"},
   ex:{en:"Both reduce to 3/4, but (1) the two question sets may differ in difficulty and topic coverage, so the numbers are confounded; (2) equal totals hide item-level changes — P may fix questions that Q breaks and vice versa; (3) with only 12-16 items each, sampling noise is substantial. The right experiment is to run both prompts on the same question set, log per-item correctness, compare the paired differences (e.g. a McNemar test) and report confidence intervals. Only then can one claim comparable or different quality.",zh:"两者都约成 3/4，但：(1) 两套题难度与主题覆盖可能不同，数字被混淆；(2) 相同总数掩盖逐题变化——P 可能修好了 Q 弄坏的题，反之亦然；(3) 每题集仅 12–16 题，抽样噪声大。正确实验是让两提示在同一题集上运行、记录逐题对错、做配对差异比较（如 McNemar 检验）并报告置信区间，才能判断质量是否真的相当。"}},

  /* ---------- L10 ---------- */
  {id:"CA29",lec:10,topic:"Recall@k 与重排",src:"改写",
   q:"Three relevant documents are at ranks 1, 3 and 7 of a retrieval result. (a) Compute Recall@5. (b) If a reranker reorders the top-5, can Recall@5 become 1? (c) What would actually improve Recall@5?",
   qzh:"三篇相关文档位于检索结果的第 1、3、7 名。(a) 求 Recall@5；(b) 对 top-5 重排能否让 Recall@5=1？(c) 怎样才能真正提升 Recall@5？",
   answer:"(a) top-5 内有第 1、3 名两篇相关文档，Recall@5=2/3；(b) 不能——重排只改变已召回 5 篇的顺序，第 7 名的相关文档不在候选池内；(c) 需扩大召回范围（增大 k）或改进第一阶段检索器（更好的索引、查询改写、混合检索），使第 7 名进入候选池。",
   hint:{en:"Recall@k counts relevant docs within top k; reranking cannot recover documents never retrieved.",zh:"Recall@k 统计 top-k 内相关文档；重排找不回未召回文档。"},
   ex:{en:"(a) Relevant docs at ranks 1 and 3 fall inside top-5; rank 7 does not. Recall@5 = 2/3. (b) No. A reranker only reorders the five retrieved candidates; the rank-7 document was never retrieved, so no permutation of the pool can include it. Reranking can improve precision@k or nDCG but not recall at the same k. (c) Retrieve a larger pool (increase k) or improve the first-stage retriever — better embeddings, hybrid lexical+dense search, query rewriting — so that the missed document enters the candidate list.",zh:"(a) 第 1、3 名在 top-5 内，第 7 名不在，Recall@5=2/3。(b) 不能。重排器只对已召回的 5 篇排序，第 7 名从未被召回，任何排列都无法包含它；重排可提升 precision@k 或 nDCG，但不提升同 k 的召回。(c) 应扩大召回 k，或改进第一阶段检索器（更好的嵌入、混合检索、查询改写），让漏掉的文档进入候选池。"}},

  {id:"CA30",lec:10,topic:"文档分块数量",src:"扩充",
   q:"A 1000-token document is split into chunks of 200 tokens with an overlap of 50 tokens (so the stride is 150). (a) How many chunks are produced? (b) What benefit does the overlap bring, and what is its cost?",
   qzh:"1000 词文档切成 200 词的块，重叠 50 词（步长 150）。(a) 共产生多少块？(b) 重叠带来什么好处，代价是什么？",
   answer:"(a) 起点为 0,150,300,450,600,750,900，最后一块到 1000（不足补尾），共 7 块；(b) 好处是跨块边界的上下文在两块中都保留，避免答案与支持信息被切断，提高召回；代价是块数增加、索引变大、同一内容重复存储。",
   hint:{en:"Number of chunks = 1 + ceil((N - chunk)/stride).",zh:"块数 = 1 + ceil((总长−块长)/步长)。"},
   ex:{en:"(a) Chunk starts: 0, 150, 300, 450, 600, 750, 900. The last chunk covers 900-1100, truncated at 1000. That is 7 chunks, matching 1 + ceil((1000-200)/150) = 1 + ceil(800/150) = 1 + 6 = 7. (b) Overlap preserves context spanning a boundary — an answer in one chunk and its qualifier in the next remain retrievable together. The cost is more chunks, larger index, duplicated text and potentially more redundant context sent to the generator.",zh:"(a) 起点为 0、150、300、450、600、750、900，最后一块覆盖 900–1100 并截到 1000，共 7 块；公式 1+ceil((1000−200)/150)=1+6=7。(b) 重叠保留跨边界上下文，使答案与限定信息仍能一起被召回；代价是块数更多、索引更大、文本重复，且可能向生成器送入冗余上下文。"}},

  {id:"CA31",lec:10,topic:"Grounding 与拒答",src:"扩充",
   q:"A RAG system's retrieved documents mention a product's price but not its release date, and the user asks for the release date. In three sentences, describe the correct behaviour and two failure modes to avoid.",
   qzh:"RAG 检索到的文档提到产品价格但没有发布日期，用户却问发布日期。用三句话描述正确行为及两种要避免的失败模式。",
   answer:"正确行为：说明所给文档没有发布日期，无法据此回答，可请求更多资料或给出带不确定性说明的回应。失败模式一：用参数知识编造一个日期却伪装成来自文档（幻觉/伪引用）。失败模式二：把无关的价格信息硬塞进答案，假装它回应了问题；这同样不 grounded。",
   hint:{en:"Groundedness requires claims to be supported by evidence; abstain when evidence is missing.",zh:"有据可依要求论断由证据支持；证据缺失时应拒答。"},
   ex:{en:"Correct behaviour: state that the provided documents do not contain the release date, so the question cannot be answered from the given evidence; optionally ask for additional sources or answer with an explicit uncertainty disclaimer. Failure mode 1: fabricating a plausible date from parametric memory while implying it came from the documents — hallucination with a false citation. Failure mode 2: returning the price as if it answered the question, i.e. padding the response with retrieved text that is irrelevant to the query. Neither is grounded; abstention is the honest and expected behaviour.",zh:"正确行为：说明所给文档不含发布日期，无法依证据回答；可请求补充资料或明确标注不确定性。失败模式一：凭参数记忆编造一个看似合理的日期并暗示来自文档——幻觉加伪引用。失败模式二：把价格硬当答案返回，或用与问题无关的检索文本凑字数。二者都不 grounded；拒答才是诚实且符合预期的行为。"}},

  /* ---------- L11 ---------- */
  {id:"CA32",lec:11,topic:"Agent 公式与工具鉴权",src:"改写",
   q:"Write a compact formula for an LLM agent and describe the three stages of a tool call from generation to execution. State precisely where authorisation must be enforced and why schema validation alone is insufficient.",
   qzh:"写出 LLM Agent 的紧凑公式，描述工具调用从生成到执行的三个阶段。明确指出鉴权应在哪里强制执行，以及为何仅做 schema 校验不够。",
   answer:"Agent = LLM + tools + memory + loop（循环为 观察→规划→调用工具→再观察）。工具调用三阶段：① 模型按 schema 提出结构化调用；② 应用校验格式并执行权限检查（白名单、用户确认、沙箱）；③ 执行工具、观察结果并进入下一轮。鉴权必须在应用层、执行前强制；schema 只检查形状合法，无法判断调用意图是否安全，合法格式的调用仍可能转发数据到恶意地址。",
   hint:{en:"The model proposes; the application validates, authorises and executes; results feed back into the loop.",zh:"模型提出，应用校验、授权并执行，结果回流进循环。"},
   ex:{en:"A compact formulation: Agent = LLM + tools + memory + loop, with the loop being observe -> plan/reason -> act via tool -> observe again. Tool-call lifecycle: (1) Propose — the LLM emits a structured call conforming to a typed schema; (2) Validate & authorise — the application checks the JSON shape and then enforce permissions via allowlists, user approval and sandboxing; (3) Execute & observe — the application runs the tool and feeds the result back for re-planning. Authorisation must be enforced by the application before execution. A schema check only proves the call is well-formed; it cannot distinguish a legitimate recipient from an attacker-controlled one, so a schema-valid call can still be dangerous.",zh:"紧凑公式：Agent = LLM + 工具 + 记忆 + 循环，循环为 观察→规划→调用工具→再观察。工具调用三阶段：(1) 提出——LLM 输出符合类型化 schema 的结构化调用；(2) 校验与授权——应用检查 JSON 形状，并通过白名单、用户确认、沙箱强制权限；(3) 执行与观察——应用运行工具并把结果反馈以重新规划。鉴权必须由应用在执行前强制。schema 校验只证明格式正确，无法区分合法收件人与攻击者地址，因此格式合法的调用仍可能危险。"}}
];
