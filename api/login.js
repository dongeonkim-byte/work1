import { checkPassword, ownerToken, configError, send, readBody } from './_lib.js';
export default async function handler(req, res) {
  const e = configError(); if (e) return send(res, 500, { error: e });
  if (req.method !== 'POST') return send(res, 405, { error: 'POST만 됩니다' });
  let b = {}; try { b = await readBody(req); } catch { return send(res, 400, { error: '잘못된 요청' }); }
  await new Promise(r => setTimeout(r, 400)); // 비밀번호 대입 공격 늦추기
  if (!checkPassword(b.password)) return send(res, 401, { error: '비밀번호가 맞지 않습니다' });
  send(res, 200, { token: ownerToken() });
}
