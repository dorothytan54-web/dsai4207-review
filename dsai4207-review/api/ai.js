/* DSAI4207 AI tutor proxy on Vercel. Key stays server-side. */
const LECTURE_NAMES = {
  1: 'Foundations and lifecycle',
  2: 'Probability and language modeling',
  3: 'Tokens, embeddings and neural networks',
  4: 'Token mixing and attention',
  5: 'Transformer and multimodal architectures',
  6: 'Decoding and efficient inference',
  7: 'Pretraining, data and scaling',
  8: 'Post-training and alignment',
  9: 'Prompting, evaluation and reliability',
  10: 'Retrieval and RAG',
  11: 'Agents'
};

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

const handler = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    send(res, 405, { error: 'Method not allowed. Use POST. / 请使用 POST。' });
    return;
  }

  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) {
    send(res, 503, {
      error: 'DEEPSEEK_API_KEY is not configured in Vercel. Add it in Project Settings → Environment Variables, then redeploy. / Vercel 未配置 DEEPSEEK_API_KEY，请在项目环境变量中添加后重新部署。'
    });
    return;
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
  } catch (e) {
    send(res, 400, { error: 'Invalid JSON body. / 请求体不是合法 JSON。' });
    return;
  }

  const question = String(body.question || '').trim();
  const lecture = Number(body.lecture || 0);
  if (!question) {
    send(res, 400, { error: 'Question is empty. / 问题不能为空。' });
    return;
  }
  if (question.length > 2500) {
    send(res, 400, { error: 'Question is too long. Keep it under 2500 characters. / 问题太长，请控制在 2500 字符内。' });
    return;
  }

  const context = LECTURE_NAMES[lecture]
    ? 'The user is currently studying Lecture ' + lecture + ': ' + LECTURE_NAMES[lecture] + '.'
    : 'The user is reviewing the whole DSAI4207 course.';
  const extraContext = String(body.context || '').trim().slice(0, 1200);

  const systemPrompt = [
    'You are a concise exam-note tutor for DSAI4207 Introduction to Large Language Models.',
    context,
    extraContext ? 'Current screen context: ' + extraContext : '',
    'Answer format: exactly two blocks, first "EN", then "中文".',
    'In each block, use at most 3 short bullet lines beginning with "- ".',
    'Total limit: under 110 English words and under 150 Chinese characters unless the user explicitly asks for a full derivation.',
    'Use simple words and short sentences. No long paragraphs.',
    'Use Unicode math symbols only, such as hₜ, xₜ, Wₕ, p(xₜ₊₁|x≤ₜ), ≈, ≤, ∏, Σ, √, θ.',
    'Never use dollar signs, LaTeX commands, Markdown bold, headings other than EN and 中文, or emoji.',
    'If one formula is necessary, put it in a single short line with Unicode symbols.',
    'If the user asks for only English or only Chinese, follow that and use the same short format.',
    'Do not invent course-specific facts. If unsure, say "not sure" or "不确定".'
  ].filter(Boolean).join(' ');

  try {
    const upstream = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + key
      },
      body: JSON.stringify({
        model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
        temperature: 0.2,
        max_tokens: 600,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question }
        ]
      }),
      signal: AbortSignal.timeout(60000)
    });

    const text = await upstream.text();
    let data;
    try { data = JSON.parse(text); } catch (e) { data = null; }

    if (!upstream.ok) {
      const msg = data && data.error && data.error.message ? data.error.message : text.slice(0, 300);
      send(res, upstream.status === 401 ? 502 : upstream.status, {
        error: 'DeepSeek request failed: ' + msg + ' / DeepSeek 请求失败：' + msg
      });
      return;
    }

    const answer = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!answer) {
      send(res, 502, { error: 'DeepSeek returned an empty answer. / DeepSeek 返回为空。' });
      return;
    }
    send(res, 200, { answer });
  } catch (e) {
    const message = e && e.name === 'TimeoutError'
      ? 'AI service timed out. Please try again. / AI 服务超时，请重试。'
      : 'AI service unavailable. / AI 服务暂时不可用。';
    send(res, 502, { error: message });
  }
};

handler.config = { runtime: 'nodejs22.x' };
module.exports = handler;
