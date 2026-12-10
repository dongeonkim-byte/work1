// GET: 소유자(토큰) 또는 보기 링크(view 키)로 읽기 / PUT: 소유자만 기록
import { redis, KEY, isOwner, isViewer, configError, send, readBody } from './_lib.js';
const MAX = 900 * 1024; // Upstash 무료 요금제 요청 한도(1MB) 안쪽

export default async function handler(req, res) {
  const e = configError(); if (e) return send(res, 500, { error: e });
  const owner = isOwner(req);
  try {
    if (req.method === 'GET') {
      if (!owner && !isViewer(req)) return send(res, 401, { error: '보기 링크 또는 로그인이 필요합니다' });
      const t = await redis(['GET', KEY]);
      const out = { role: owner ? 'owner' : 'viewer', doc: t ? JSON.parse(t) : null };
      if (owner) out.viewKey = process.env.VIEW_KEY;
      return send(res, 200, out);
    }
    if (req.method === 'PUT') {
      if (!owner) return send(res, 403, { error: '기록은 소유자만 할 수 있습니다' });
      const doc = await readBody(req);
      if (!doc || !Array.isArray(doc.tasks)) return send(res, 400, { error: '형식이 맞지 않습니다' });
      const t = JSON.stringify(doc);
      if (t.length > MAX) return send(res, 413, { error: '데이터가 너무 큽니다' });
      await redis(['SET', KEY, t]);
      return send(res, 200, { ok: true, savedAt: doc.savedAt || 0 });
    }
    send(res, 405, { error: '지원하지 않는 요청' });
  } catch (err) { send(res, 500, { error: String(err.message || err) }); }
}
