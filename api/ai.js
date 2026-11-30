// Vercel 서버 함수: 서버에서 Gemini API를 호출한다. 키는 브라우저로 나가지 않는다.
// 환경 변수: GEMINI_API_KEY(필수), ACCESS_CODE(권장), GEMINI_MODEL(선택)
const { chain, checkAccess } = require('./_gemini');

// 다음 모델로 넘어가는 상태: 모델 없음(404), 한도 초과(429), 일시 과부하(500·503)
const NEXT = new Set([404, 429, 500, 503]);

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'POST만 허용됩니다.' }); return; }
  if (!checkAccess(req, res)) return;
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (_) { body = {}; } }
  const prompt = String((body && body.prompt) || '').slice(0, 60000);
  const json = !!(body && body.json);
  if (!prompt) { res.status(400).json({ error: '요청 내용이 비어 있습니다.' }); return; }

  const payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: Object.assign({ temperature: 0.8 }, json ? { responseMimeType: 'application/json' } : {}),
  };
  const tried = [];
  let last = { status: 502, msg: '사용할 수 있는 모델을 찾지 못했습니다.' };
  for (const model of chain(body && body.model)) {
    tried.push(model);
    let r, d;
    try {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
        body: JSON.stringify(payload),
      });
      d = await r.json().catch(() => ({}));
    } catch (e) {
      last = { status: 502, msg: 'AI 서버에 연결하지 못했습니다.' };
      continue;
    }
    if (!r.ok) {
      last = { status: r.status === 429 ? 429 : 502, msg: (d && d.error && d.error.message) || 'AI 응답 오류' };
      if (NEXT.has(r.status)) continue;
      break;
    }
    const parts = (d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [];
    const text = parts.filter(p => !p.thought).map(p => p.text || '').join('');
    if (!text) { last = { status: 502, msg: 'AI가 빈 답을 보냈습니다.' }; continue; }
    res.status(200).json({ text, model, tried });
    return;
  }
  res.status(last.status).json({ error: last.msg, tried });
};
