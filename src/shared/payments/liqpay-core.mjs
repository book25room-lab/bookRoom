import { createHash, timingSafeEqual } from 'node:crypto';

// LiqPay API v7 uses SHA3-256 (legacy v3 examples use SHA-1).
export function signData(data, key) {
  return createHash('sha3-256').update(key + data + key, 'utf8').digest('base64');
}
export function encodePayment(payload, key) {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64');
  return { data, signature: signData(data, key) };
}
export function verifySignature(data, signature, key) {
  if (typeof data !== 'string' || typeof signature !== 'string' || data.length > 64000) return false;
  const expected = Buffer.from(signData(data, key));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
export function moneyToMinor(value) {
  if ((typeof value !== 'number' && typeof value !== 'string') || !/^\d+(\.\d{1,2})?$/.test(String(value))) throw new Error('Invalid amount');
  const cents = Math.round(Number(value) * 100);
  if (!Number.isSafeInteger(cents) || cents < 0 || cents > 100000000) throw new Error('Invalid amount');
  return cents;
}
export function paymentState(status, mode) {
  if (status === 'success') return mode === 'sandbox' ? 'test_paid' : 'paid';
  if (status === 'sandbox') return mode === 'sandbox' ? 'test_paid' : 'review';
  if (status === 'reversed') return 'refunded';
  if (['failure', 'error'].includes(status)) return 'failed';
  return 'pending';
}
// Never regress a final payment because of delayed/duplicated notifications.
export function nextPaymentState(previous, incoming) {
  if (previous === 'refunded') return previous;
  if (incoming === 'review') return 'review';
  if (incoming === 'refunded') return incoming;
  if (['paid', 'test_paid', 'review'].includes(previous)) return previous;
  if (previous === 'failed' && incoming === 'pending') return previous;
  return incoming;
}
export function validatePayment(payload, order, publicKey) {
  if (payload.public_key !== publicKey || payload.order_id !== order.id || payload.currency !== 'UAH' || moneyToMinor(payload.amount) !== order.amountMinor) throw new Error('Payment does not match order');
  if (typeof payload.status !== 'string') throw new Error('Missing payment status');
}
