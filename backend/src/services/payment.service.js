// =============================================================================
// Paystack Payment Service
// All server-side Paystack operations — initialize, verify, webhooks
// =============================================================================

import crypto from 'crypto';
import { ENV } from '../config/env.js';

const PAYSTACK_SECRET = ENV.PAYSTACK_SECRET_KEY;
const PAYSTACK_BASE = 'https://api.paystack.co';

// ─── Helper: make authenticated Paystack API calls ──────────────────────────
async function paystackRequest(method, path, body = null) {
  if (!PAYSTACK_SECRET) {
    throw new Error('PAYSTACK_SECRET_KEY is not configured in environment variables.');
  }

  const opts = {
    method,
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET}`,
      'Content-Type': 'application/json',
    },
  };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${PAYSTACK_BASE}${path}`, opts);
  const data = await res.json();

  if (!data.status) {
    throw new Error(data.message || 'Paystack API error');
  }
  return data.data;
}

// ─── Initialize payment ─────────────────────────────────────────────────────
// Returns { authorizationUrl, accessCode, reference }
export async function initializePayment({ email, amountNaira, reference, metadata = {}, callbackUrl }) {
  const amountKobo = Math.round(Number(amountNaira) * 100); // Paystack uses kobo

  return paystackRequest('POST', '/transaction/initialize', {
    email,
    amount: amountKobo,
    reference,
    callback_url: callbackUrl,
    metadata,
  });
}

// ─── Verify payment by reference ────────────────────────────────────────────
// Returns full Paystack transaction object
export async function verifyPayment(reference) {
  return paystackRequest('GET', `/transaction/verify/${encodeURIComponent(reference)}`);
}

// ─── Generate unique gateway reference ──────────────────────────────────────
export function generatePaystackRef(prefix = 'EVT') {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}-${ts}-${rand}`;
}

// ─── Verify webhook signature ────────────────────────────────────────────────
// Paystack signs every webhook with HMAC-SHA512 using your secret key.
// NEVER trust payment status coming from the frontend directly.
export function verifyWebhookSignature(rawBody, signatureHeader) {
  if (!PAYSTACK_SECRET) return false;
  const hash = crypto
    .createHmac('sha512', PAYSTACK_SECRET)
    .update(rawBody)
    .digest('hex');
  return hash === signatureHeader;
}

// ─── Paystack status → internal status mapping ───────────────────────────────
export function mapPaystackStatus(paystackStatus) {
  const map = {
    success: 'SUCCESS',
    failed: 'FAILED',
    abandoned: 'CANCELLED',
    pending: 'PENDING',
    reversed: 'REFUNDED',
  };
  return map[paystackStatus] || 'PENDING';
}

export default {
  initializePayment,
  verifyPayment,
  generatePaystackRef,
  verifyWebhookSignature,
  mapPaystackStatus,
};
