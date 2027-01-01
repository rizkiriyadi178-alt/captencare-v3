module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const gasUrl = process.env.GAS_WEBAPP_URL;
  const apiSecret = process.env.GAS_API_SECRET;
  if (!gasUrl || !apiSecret) {
    return res.status(500).json({ ok: false, error: 'Environment variable GAS_WEBAPP_URL / GAS_API_SECRET belum diset di Vercel.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const upstream = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...body, secret: apiSecret }),
      redirect: 'follow'
    });

    const rawText = await upstream.text();
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (_) {
      return res.status(502).json({
        ok: false,
        error: 'Apps Script tidak mengembalikan JSON. Pastikan deploy sebagai Web App (Who has access: Anyone).'
      });
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(502).json({ ok: false, error: String(err && err.message ? err.message : err) });
  }
};