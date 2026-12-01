const crypto = require('crypto');

const ALLOWED = ['getData', 'addTransaction', 'deleteTransaction', 'saveItem'];

const same = (a, b) => crypto.timingSafeEqual(
  crypto.createHash('sha256').update(String(a)).digest(),
  crypto.createHash('sha256').update(String(b)).digest());

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const send = (status, body) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)); };

  const { APP_KEY, APPS_SCRIPT_URL, SYNC_TOKEN } = process.env;
  // Refuse to run unless fully configured.
  if (!APP_KEY || APP_KEY.length < 24 || !APPS_SCRIPT_URL || !SYNC_TOKEN || SYNC_TOKEN.length < 24) {
    return send(500, { ok: false, error: 'Server not set up: check APP_KEY (24+ characters), APPS_SCRIPT_URL and SYNC_TOKEN (24+ characters)' });
  }
  if (req.method !== 'POST' || !String(req.headers['content-type']).startsWith('application/json')) {
    return send(405, { ok: false, error: 'Not allowed' });
  }

  const body = req.body || {};
  // The key comes from the private link, so there is nothing to type.
  if (!same(body.key || '', APP_KEY)) return send(401, { ok: false, error: 'Open the app using your private link' });
  if (!ALLOWED.includes(body.fn)) return send(400, { ok: false, error: 'Unknown action' });

  try {
    const upstream = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: SYNC_TOKEN, fn: body.fn, args: Array.isArray(body.args) ? body.args : [] }),
    });
    const result = JSON.parse(await upstream.text());
    return send(result.ok ? 200 : 400, result);
  } catch (err) {
    return send(502, { ok: false, error: 'Could not reach the sheet. Check the Apps Script deployment.' });
  }
};
