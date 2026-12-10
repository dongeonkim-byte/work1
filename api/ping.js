import { configError, send } from './_lib.js';
export default function handler(req, res) {
  const e = configError();
  send(res, 200, { ok: !e, app: 'work-calendar', error: e });
}
