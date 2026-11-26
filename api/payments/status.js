const { MIDTRANS_BASE, ORDER_ID_PATTERN, send, isAllowedOrigin, serverKey, auth } = require('./_shared');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { error: 'Method tidak diizinkan.' });
  }
  if (!isAllowedOrigin(req)) return send(res, 403, { error: 'Origin tidak diizinkan.' });
  const key = serverKey(res);
  if (!key) return;
  const orderId = String(req.query?.order_id || '');
  if (!ORDER_ID_PATTERN.test(orderId)) return send(res, 400, { error: 'ID pesanan tidak valid.' });

  try {
    const response = await fetch(`${MIDTRANS_BASE}/v2/${encodeURIComponent(orderId)}/status`, {
      headers: { Authorization: auth(key), Accept: 'application/json' },
      signal: AbortSignal.timeout(12000)
    });
    const result = await response.json().catch(() => ({}));
    if (response.status === 404) return send(res, 404, { error: 'Pesanan tidak ditemukan.' });
    if (!response.ok) {
      console.error('Midtrans status failed:', response.status, result.status_message || 'unknown error');
      return send(res, 502, { error: 'Status pembayaran belum dapat diperiksa.' });
    }
    return send(res, 200, {
      order_id: result.order_id,
      transaction_status: result.transaction_status,
      fraud_status: result.fraud_status || null,
      gross_amount: result.gross_amount,
      payment_type: result.payment_type || null
    });
  } catch (error) {
    console.error('Midtrans status request error:', error.message);
    return send(res, 502, { error: 'Tidak dapat memeriksa pembayaran. Coba lagi.' });
  }
};
