const { MIDTRANS_BASE, send, isAllowedOrigin, serverKey, auth, createOrderId } = require('./_shared');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method tidak diizinkan.' });
  }
  if (!isAllowedOrigin(req)) return send(res, 403, { error: 'Origin tidak diizinkan.' });

  const key = serverKey(res);
  if (!key) return;

  const amount = Number(req.body?.amount);
  const description = String(req.body?.description || '').trim().replace(/[<>]/g, '').slice(0, 50);
  if (!Number.isSafeInteger(amount) || amount < 1000 || amount > 100000000) {
    return send(res, 400, { error: 'Jumlah pembayaran harus antara Rp1.000 dan Rp100.000.000.' });
  }
  if (description.length < 2) return send(res, 400, { error: 'Keterangan minimal 2 karakter.' });

  const appUrl = process.env.APP_URL;
  let finishUrl;
  try {
    const parsed = new URL(appUrl);
    if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost') throw new Error('APP_URL harus HTTPS.');
    parsed.search = '';
    parsed.hash = '';
    finishUrl = new URL(parsed.pathname.replace(/\/$/, '') + '/', parsed.origin);
    finishUrl.searchParams.set('payment', 'finish');
  } catch {
    return send(res, 503, { error: 'APP_URL belum dikonfigurasi sebagai URL deployment yang valid di Vercel.' });
  }

  const orderId = createOrderId();
  const payload = {
    transaction_details: { order_id: orderId, gross_amount: amount },
    item_details: [{ id: 'qris-order', price: amount, quantity: 1, name: description }],
    enabled_payments: ['qris'],
    callbacks: { finish: finishUrl.toString() },
    custom_field1: 'KasirKu Mikro'
  };

  try {
    const response = await fetch(`${MIDTRANS_BASE}/snap/v1/transactions`, {
      method: 'POST',
      headers: {
        Authorization: auth(key),
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.token || !result.redirect_url) {
      console.error('Midtrans Snap create failed:', response.status, result.status_message || 'unknown error');
      return send(res, 502, { error: 'Midtrans belum dapat membuat pembayaran. Periksa konfigurasi Sandbox dan metode QRIS di dashboard Midtrans.' });
    }
    return send(res, 200, { order_id: orderId, token: result.token, redirect_url: result.redirect_url, amount });
  } catch (error) {
    console.error('Midtrans request error:', error.message);
    return send(res, 502, { error: 'Tidak dapat terhubung ke Midtrans. Coba lagi beberapa saat.' });
  }
};
