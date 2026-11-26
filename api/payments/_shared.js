const crypto = require('node:crypto');

const MIDTRANS_BASE = 'https://app.sandbox.midtrans.com';
const ORDER_ID_PATTERN = /^KKM-[a-f0-9]{32}$/;

function send(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.json(body);
}

function isAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // Same-origin navigation or non-browser client.
  try {
    const parsedOrigin = new URL(origin);
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
    return parsedOrigin.host.toLowerCase() === host;
  } catch {
    return false;
  }
}

function serverKey(res) {
  if (process.env.MIDTRANS_IS_PRODUCTION === 'true') {
    send(res, 503, { error: 'Endpoint ini khusus Midtrans Sandbox.' });
    return null;
  }
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key) {
    send(res, 503, { error: 'MIDTRANS_SERVER_KEY belum dikonfigurasi di Vercel.' });
    return null;
  }
  return key;
}

function auth(key) {
  return `Basic ${Buffer.from(`${key}:`).toString('base64')}`;
}

function createOrderId() {
  return `KKM-${crypto.randomBytes(16).toString('hex')}`;
}

module.exports = { MIDTRANS_BASE, ORDER_ID_PATTERN, send, isAllowedOrigin, serverKey, auth, createOrderId };
