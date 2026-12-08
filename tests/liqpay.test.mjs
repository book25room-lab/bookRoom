import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { encodePayment, verifySignature, moneyToMinor, paymentState, nextPaymentState, validatePayment } from '../src/shared/payments/liqpay-core.mjs';

test('v7 signature validates bytes and rejects tampering, wrong keys and malformed signatures', () => {
  const key = 'test-private-key';
  const payload = { version: 7, order_id: 'test', amount: '12.34', description: 'Книжкова кімната' };
  const signed = encodePayment(payload, key);
  assert.deepEqual(JSON.parse(Buffer.from(signed.data, 'base64')), payload);
  const expected = createHash('sha3-256').update(key + signed.data + key).digest('base64');
  assert.equal(signed.signature, expected);
  assert.equal(verifySignature(signed.data, signed.signature, key), true);
  assert.equal(verifySignature(signed.data + 'a', signed.signature, key), false);
  assert.equal(verifySignature(signed.data, signed.signature, 'other'), false);
  assert.equal(verifySignature(signed.data, '', key), false);
  assert.equal(verifySignature(signed.data, null, key), false);
});
test('minor units are exact and invalid prices are rejected', () => {
  assert.equal(moneyToMinor('199.99'), 19999);
  assert.equal(moneyToMinor(0.1), 10);
  for (const amount of [NaN, Infinity, -1, '', null, true, '1e3', '1.001', 1000001]) assert.throws(() => moneyToMinor(amount));
});
test('payment must bind merchant, order, currency and exact amount', () => {
  const payload = { public_key: 'merchant', order_id: 'id', currency: 'UAH', amount: '15.20', status: 'success' };
  const order = { id: 'id', amountMinor: 1520 };
  assert.doesNotThrow(() => validatePayment(payload, order, 'merchant'));
  for (const changed of [{ public_key: 'other' }, { order_id: 'other' }, { currency: 'USD' }, { amount: '15.21' }, { status: null }]) assert.throws(() => validatePayment({ ...payload, ...changed }, order, 'merchant'));
});
test('sandbox is never considered real paid, holds and review statuses are not paid', () => {
  assert.equal(paymentState('success', 'sandbox'), 'test_paid');
  assert.equal(paymentState('sandbox', 'live'), 'review');
  assert.equal(paymentState('success', 'live'), 'paid');
  for (const status of ['hold_wait', 'wait_accept', 'processing', '3ds_verify', 'unknown']) assert.equal(paymentState(status, 'live'), 'pending');
});
test('duplicates and out-of-order events cannot roll back paid/refunded orders', () => {
  for (const status of ['pending', 'failed', 'paid']) assert.equal(nextPaymentState('paid', status), 'paid');
  for (const status of ['pending', 'failed', 'paid', 'refunded']) assert.equal(nextPaymentState('refunded', status), 'refunded');
  assert.equal(nextPaymentState('paid', 'refunded'), 'refunded');
  assert.equal(nextPaymentState('paid', 'review'), 'review');
  assert.equal(nextPaymentState('failed', 'pending'), 'failed');
  assert.equal(nextPaymentState('pending', 'failed'), 'failed');
});
