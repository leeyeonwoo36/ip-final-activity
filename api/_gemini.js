// Gemini 공용 도우미 (밑줄로 시작하는 파일은 Vercel이 주소로 공개하지 않음)
const DEFAULT_CHAIN = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite'];
const SAFE = /^[a-z0-9][a-z0-9.\-]{2,60}$/;
const isModelName = m => typeof m === 'string' && SAFE.test(m) && /^(gemini|gemma)/.test(m);
function chain(requested) {
  const list = [requested, process.env.GEMINI_MODEL, ...DEFAULT_CHAIN].filter(isModelName);
  return [...new Set(list)];
}
function checkAccess(req, res) {
  const need = process.env.ACCESS_CODE;
  if (need && req.headers['x-access-code'] !== need) {
    res.status(401).json({ error: '접속 코드가 맞지 않습니다.' });
    return false;
  }
  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({ error: '서버에 GEMINI_API_KEY가 설정되지 않았습니다.' });
    return false;
  }
  return true;
}
module.exports = { DEFAULT_CHAIN, isModelName, chain, checkAccess };
