// 이 API 키로 실제 쓸 수 있는 Gemini 텍스트 모델 목록
const { DEFAULT_CHAIN, checkAccess } = require('./_gemini');
const SKIP = /(tts|image|audio|live|embed|aqa|vision|robotics|computer-use|veo|imagen|learnlm|deep-research)/;

module.exports = async (req, res) => {
  if (!checkAccess(req, res)) return;
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', {
      headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY },
    });
    const d = await r.json();
    if (!r.ok) throw new Error((d.error && d.error.message) || 'list failed');
    const models = (d.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map(m => ({ id: String(m.name || '').replace(/^models\//, ''), label: m.displayName || '' }))
      .filter(m => /^gemini/.test(m.id) && !SKIP.test(m.id));
    res.status(200).json({ models, defaults: DEFAULT_CHAIN });
  } catch (e) {
    res.status(200).json({ models: DEFAULT_CHAIN.map(id => ({ id, label: '' })), defaults: DEFAULT_CHAIN, note: '목록을 불러오지 못해 기본 모델만 표시합니다.' });
  }
};
