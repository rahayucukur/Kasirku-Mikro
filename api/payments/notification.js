const crypto = require('node:crypto');
const { send } = require('./_shared');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method tidak diizinkan.' });
  }
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key || process.env.MIDTRANS_IS_PRODUCTION === 'true') {
    return send(res, 503, { error: 'Webhook ini dikonfigurasi untuk Sandbox.' });
  }
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { order_id: orderId, status_code: statusCode, gross_amount: grossAmount, signature_key: signature } = body;
  if (!orderId || !statusCode || !grossAmount || !signature) return send(res, 400, { error: 'Notifikasi tidak lengkap.' });

  const expected = crypto.createHash('sha512').update(`${orderId}${statusCode}${grossAmount}${key}`).digest('hex');
  const suppliedBuffer = Buffer.from(String(signature), 'hex');
  const expectedBuffer = Buffer.from(expected, 'hex');
  if (suppliedBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(suppliedBuffer, expectedBuffer)) {
    return send(res, 401, { error: 'Signature notifikasi tidak valid.' });
  }

  // No payment state is trusted from the browser or written to a shared database here.
  // The app confirms the final status directly with Midtrans via /api/payments/status.
  return send(res, 200, { received: true });
};
