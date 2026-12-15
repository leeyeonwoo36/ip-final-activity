// Vercel 서버 함수: 게임 기록과 학습지를 Vercel Blob(비공개)에 저장하고 불러온다.
// 환경 변수: BLOB_READ_WRITE_TOKEN(저장소 연결 시 자동 생성), ACCESS_CODE(권장)
// POST { kind, id, data }  → 저장(같은 kind·id면 덮어씀)
// GET  ?kind=game/sc       → 해당 종류 전체 목록(내용 포함), kind 없으면 전체
const { put, list, get } = require('@vercel/blob');

const KINDS = ['game/sc', 'game/k', 'sheet/ws2', 'sheet/ws4'];
const enc = s => Buffer.from(String(s)).toString('base64url');

function guard(req, res) {
  const need = process.env.ACCESS_CODE;
  if (need && req.headers['x-access-code'] !== need) {
    res.status(401).json({ error: '접속 코드가 맞지 않습니다.' });
    return false;
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    res.status(500).json({ error: '서버에 저장소가 연결되지 않았습니다.' });
    return false;
  }
  return true;
}

async function readOne(pathname) {
  const r = await get(pathname, { access: 'private', useCache: false });
  if (!r || r.statusCode !== 200 || !r.stream) return null;
  try { return JSON.parse(await new Response(r.stream).text()); } catch (_) { return null; }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!guard(req, res)) return;
  try {
    if (req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') { try { body = JSON.parse(body); } catch (_) { body = {}; } }
      const kind = body && body.kind;
      const id = String((body && body.id) || '').slice(0, 200);
      if (!KINDS.includes(kind) || !id || !body.data || typeof body.data !== 'object') {
        res.status(400).json({ error: '저장할 내용이 올바르지 않습니다.' });
        return;
      }
      const doc = { kind, id, savedAt: new Date().toISOString(), data: body.data };
      const text = JSON.stringify(doc);
      if (text.length > 1500000) { res.status(413).json({ error: '기록이 너무 깁니다.' }); return; }
      await put(`results/${kind}/${enc(id)}.json`, text, {
        access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json',
      });
      res.status(200).json({ ok: true, savedAt: doc.savedAt });
      return;
    }
    if (req.method === 'GET') {
      const kind = req.query && req.query.kind;
      if (kind && !KINDS.includes(kind)) { res.status(400).json({ error: '종류가 올바르지 않습니다.' }); return; }
      const prefix = kind ? `results/${kind}/` : 'results/';
      const blobs = [];
      let cursor;
      do {
        const page = await list({ prefix, cursor, limit: 1000 });
        blobs.push(...page.blobs);
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
      const items = (await Promise.all(blobs.map(b => readOne(b.pathname)))).filter(Boolean);
      items.sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)));
      res.status(200).json({ items });
      return;
    }
    res.status(405).json({ error: 'GET과 POST만 허용됩니다.' });
  } catch (e) {
    res.status(500).json({ error: '저장소 오류: ' + ((e && e.message) || '알 수 없음') });
  }
};
