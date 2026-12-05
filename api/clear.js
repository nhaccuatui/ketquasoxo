// POST /api/clear (Bearer mật khẩu admin)
//   xóa 1 tháng: {month:"YYYY-MM", confirm:"MM/YYYY", github:true|false}
//   xóa cả năm : {year:"YYYY", confirm:"YYYY", github:true|false}
// Chỉ xóa khi admin bấm nút. Không có xóa tự động.
import { K, fail, ghCommit, ghConf, ghList, hashToObj, pipeline, readBody, redis, requireAdmin, sendJson } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { message: 'Chỉ nhận POST' });
  try {
    if (!(await requireAdmin(req, res))) return;
    const b = readBody(req) || {};
    let prefix, label, want;
    const y = /^(\d{4})$/.exec(String(b.year || ''));
    const m = /^(\d{4})-(\d{2})$/.exec(String(b.month || ''));
    if (y) { prefix = y[1] + '-'; label = 'năm ' + y[1]; want = y[1]; }
    else if (m) { prefix = b.month + '-'; label = 'tháng ' + m[2] + '/' + m[1]; want = m[2] + '/' + m[1]; }
    else return sendJson(res, 400, { message: 'Chọn tháng hoặc năm cần xóa.' });
    if (String(b.confirm || '').trim() !== want) {
      return sendJson(res, 400, { message: 'Gõ đúng ' + want + ' vào ô xác nhận để xóa.' });
    }
    const dates = Object.keys(hashToObj(await redis('HGETALL', K.sizes))).filter((d) => d.startsWith(prefix));
    if (dates.length) {
      await pipeline([
        ['DEL', ...dates.map(K.day)],
        ['HDEL', K.sizes, ...dates],
        ['SREM', K.dirty, ...dates]
      ]);
    }
    let ghDeleted = 0, ghError = null;
    if (b.github && ghConf()) {
      try {
        const names = (await ghList('data')).filter((n) => n.startsWith(prefix) && n.endsWith('.json'));
        if (names.length) {
          await ghCommit(names.map((n) => ({ path: 'data/' + n, content: null })), 'Xóa dữ liệu ' + label);
          ghDeleted = names.length;
        }
      } catch (e) { ghError = e.message; }
    }
    sendJson(res, 200, { ok: true, deleted: dates.length, ghDeleted, ghError });
  } catch (e) { fail(res, e); }
}
