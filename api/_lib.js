// 공용: Upstash Redis(REST) 저장소와 소유자 인증
import crypto from 'node:crypto';

// 저장소 연결 이름 앞에 WORKER_ 같은 접두어가 붙어도 찾아낸다
const pick = (...names) => {
  for (const n of names) if (process.env[n]) return process.env[n];
  const k = Object.keys(process.env).find(k => names.some(n => k.endsWith('_' + n)) && !/READ_ONLY/.test(k) && process.env[k]);
  return k ? process.env[k] : undefined;
};
const URL_ = pick('KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL');
const TOKEN = pick('KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN');
export const KEY = 'workcal:doc';

export function configError() {
  const miss = [];
  if (!URL_ || !TOKEN) miss.push('Upstash Redis 연결(…KV_REST_API_URL / …KV_REST_API_TOKEN)');
  if (!process.env.OWNER_PASSWORD) miss.push('OWNER_PASSWORD');
  if (!process.env.VIEW_KEY) miss.push('VIEW_KEY');
  return miss.length ? '설정이 빠졌습니다: ' + miss.join(', ') : null;
}

export async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error('저장소 오류 ' + r.status);
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

const eq = (a, b) => {
  const A = Buffer.from(String(a)), B = Buffer.from(String(b));
  return A.length === B.length && crypto.timingSafeEqual(A, B);
};
// 소유자 토큰: 비밀번호에서 만든 서명값. 비밀번호를 바꾸면 기존 로그인은 모두 풀린다.
export const ownerToken = () =>
  crypto.createHmac('sha256', String(process.env.OWNER_PASSWORD)).update('workcal-owner-v1').digest('hex');
export const checkPassword = p => !!process.env.OWNER_PASSWORD && eq(p || '', process.env.OWNER_PASSWORD);
export const isOwner = req => {
  const h = req.headers['authorization'] || '';
  return h.startsWith('Bearer ') && !!process.env.OWNER_PASSWORD && eq(h.slice(7), ownerToken());
};
export const isViewer = req => {
  const k = (req.query && req.query.view) || req.headers['x-view-key'] || '';
  return !!process.env.VIEW_KEY && !!k && eq(k, process.env.VIEW_KEY);
};
export const send = (res, code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(obj)); };
export async function readBody(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body;
  const chunks = []; for await (const c of req) chunks.push(c);
  const t = Buffer.concat(chunks).toString('utf8'); return t ? JSON.parse(t) : {};
}
