import "server-only";
import { getApps, initializeApp, cert, applicationDefault } from "firebase-admin/app";
import { FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";
import { createHash } from "node:crypto";
import { z } from "zod";
import { getAdminAuth } from "@shared/firebase/adminApp";
import { isAdminUser } from "@shared/firebase/admin-policy.mjs";
import { encodePayment, moneyToMinor, nextPaymentState, paymentState, validatePayment } from "./liqpay-core.mjs";

export class PaymentError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}
export function config() {
  const mode = process.env.LIQPAY_MODE;
  const publicKey = process.env.LIQPAY_PUBLIC_KEY;
  const privateKey = process.env.LIQPAY_PRIVATE_KEY;
  const origin = process.env.PAYMENTS_SITE_URL;
  if (!['sandbox', 'live'].includes(mode ?? '') || !publicKey || !privateKey || !origin) throw new PaymentError('Онлайн-оплата ще недоступна', 503);
  const url = new URL(origin);
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) throw new PaymentError('Некоректні налаштування оплати', 503);
  if ((mode === 'sandbox') !== publicKey.startsWith('sandbox_')) throw new PaymentError('Ключ не відповідає режиму оплати', 503);
  return { mode: mode!, publicKey, privateKey, origin: url.origin };
}
export function available() {
  try { config(); return process.env.LIQPAY_ENABLED === 'true' && Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_APPLICATION_CREDENTIALS); } catch { return false; }
}
export function paymentDb() {
  const existing = getApps().find(a => a.name === 'book25-payments');
  if (existing) return getFirestore(existing);
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const credential = raw ? cert(JSON.parse(raw)) : applicationDefault();
  return getFirestore(initializeApp({ credential, projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID }, 'book25-payments'));
}
export async function authenticated(request: Request, admin = false) {
  const header = request.headers.get('authorization');
  if (!header?.startsWith('Bearer ')) throw new PaymentError('Увійдіть у свій обліковий запис', 401);
  try {
    const user = await getAdminAuth().verifyIdToken(header.slice(7));
    if (admin && !isAdminUser(user)) throw new PaymentError('Доступ заборонено', 403);
    return user.uid;
  } catch (e) { if (e instanceof PaymentError) throw e; throw new PaymentError('Сесія завершилася. Увійдіть знову', 401); }
}
export function errorResponse(e: unknown) {
  return Response.json({ error: e instanceof PaymentError ? e.message : 'Не вдалося обробити оплату. Спробуйте пізніше.' }, { status: e instanceof PaymentError ? e.status : 500 });
}
export async function readJson(request: Request) {
  const text = await request.text();
  if (text.length > 32000) throw new PaymentError('Запит завеликий', 413);
  try { return JSON.parse(text); } catch { throw new PaymentError('Некоректний запит'); }
}
const text = z.string().trim().max(200);
const required = text.min(1);
export const checkoutSchema = z.object({
  requestId: z.string().uuid(),
  items: z.array(z.object({ bookId: required.refine(v => !v.includes('/')), quantity: z.number().int().min(1).max(99) })).min(1).max(50),
  customer: z.object({ firstName: required, lastName: required, phone: z.string().trim().regex(/^\+?[\d\s()\-]{9,20}$/), email: z.string().email().max(254), comment: z.string().trim().max(2000) }),
  delivery: z.object({ provider: z.enum(['nova-poshta', 'ukr-poshta']), type: z.enum(['branch', 'postomat', 'courier']), region: required, city: required, branchNumber: text, postomatNumber: text, street: text, houseNumber: text, apartment: text }).refine(d => d.type === 'branch' ? !!d.branchNumber : d.type === 'postomat' ? !!d.postomatNumber : !!d.street && !!d.houseNumber),
});
export async function createOnlineOrder(uid: string, input: unknown) {
  if (!available()) throw new PaymentError('Онлайн-оплата ще недоступна', 503);
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) throw new PaymentError('Перевірте товари, контактні дані та адресу доставки');
  const data = parsed.data;
  if (new Set(data.items.map(i => i.bookId)).size !== data.items.length) throw new PaymentError('Повторені книги у кошику');
  const cfg = config();
  const db = paymentDb();
  const id = 'lp_' + createHash('sha256').update(uid + ':' + data.requestId).digest('hex').slice(0, 40);
  const ref = db.collection('orders').doc(id);
  const fingerprint = createHash('sha256').update(JSON.stringify(data)).digest('hex');
  await db.runTransaction(async tx => {
    const existing = await tx.get(ref);
    if (existing.exists) {
      if (existing.data()!.checkoutFingerprint !== fingerprint) throw new PaymentError('Запит замовлення вже використано', 409);
      return;
    }
    const userRef = db.collection('users').doc(uid);
    const profile = await tx.get(userRef);
    if (!profile.exists) throw new PaymentError('Профіль ще не готовий. Оновіть сторінку', 409);
    const pendingId = profile.data()!.pendingOnlineOrderId;
    if (typeof pendingId === 'string') {
      const pending = await tx.get(db.collection('orders').doc(pendingId));
      if (pending.exists && pending.data()!.paymentStatus === 'pending') throw new PaymentError('У вас уже є замовлення, що очікує оплати. Відкрийте його у профілі.', 409);
    }
    const snapshots = await tx.getAll(...data.items.map(i => db.collection('books').doc(i.bookId)));
    let amountMinor = 0;
    let subtotalMinor = 0;
    const items = snapshots.map((snapshot, index) => {
      const b = snapshot.data();
      const quantity = data.items[index].quantity;
      if (!b || b.isHidden === true || !Number.isInteger(b.stockQuantity) || b.stockQuantity < quantity) throw new PaymentError('Однієї з книг немає у потрібній кількості', 409);
      const regular = moneyToMinor(b.price);
      const price = b.discountPrice > 0 && b.discountPrice < b.price ? moneyToMinor(b.discountPrice) : regular;
      amountMinor += price * quantity;
      subtotalMinor += regular * quantity;
      return { bookId: snapshot.id, title: String(b.title ?? ''), author: String(b.author ?? ''), image: String(b.image ?? ''), quantity, price: price / 100, regularPrice: regular / 100 };
    });
    if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0 || amountMinor > 100000000) throw new PaymentError('Некоректна сума замовлення');
    for (let i = 0; i < snapshots.length; i++) tx.update(snapshots[i].ref, { stockQuantity: snapshots[i].data()!.stockQuantity - items[i].quantity, updatedAt: FieldValue.serverTimestamp() });
    const { provider, type, ...address } = data.delivery;
    tx.create(ref, {
      userId: uid, items, customer: data.customer, delivery: { provider, type, address },
      paymentMethod: 'online', paymentProvider: 'liqpay', paymentMode: cfg.mode, paymentPublicKey: cfg.publicKey,
      amountMinor, subtotal: subtotalMinor / 100, total: amountMinor / 100, discount: (subtotalMinor - amountMinor) / 100,
      status: 'new', paymentStatus: 'pending', deliveryStatus: 'pending', inventoryApplied: false, inventoryReserved: true,
      checkoutFingerprint: fingerprint, paymentExpiresAt: Timestamp.fromMillis(Date.now() + 30 * 60 * 1000),
      createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(),
    });
    tx.update(userRef, { orders: FieldValue.arrayUnion(id), pendingOnlineOrderId: id, customer: data.customer, delivery: data.delivery, updatedAt: FieldValue.serverTimestamp() });
  });
  return id;
}
export async function checkoutPayload(uid: string, id: string) {
  const cfg = config();
  if (!available()) throw new PaymentError('Онлайн-оплата ще недоступна', 503);
  const order = await ownOrder(uid, id);
  if (order.paymentStatus !== 'pending' || order.status !== 'new' || !order.inventoryReserved || order.paymentExpiresAt.toMillis() <= Date.now()) throw new PaymentError('Це замовлення вже не можна оплатити. Перевірте його стан.', 409);
  if (order.paymentPublicKey !== cfg.publicKey || order.paymentMode !== cfg.mode) throw new PaymentError('Режим оплати замовлення змінився', 409);
  return encodePayment({ version: 7, public_key: cfg.publicKey, action: 'pay', amount: (order.amountMinor / 100).toFixed(2), currency: 'UAH', order_id: id,
    description: `Книжкова кімната — замовлення ${id}`, language: 'uk', paytypes: 'card,apay,gpay,privat24',
    expired_date: order.paymentExpiresAt.toDate().toISOString().slice(0, 19).replace('T', ' '),
    server_url: cfg.origin + '/api/payments/liqpay/callback', result_url: cfg.origin + '/payment/' + id,
  }, cfg.privateKey);
}
export async function ownOrder(uid: string, id: string, admin = false) {
  if (!/^lp_[a-f0-9]{40}$/.test(id)) throw new PaymentError('Замовлення не знайдено', 404);
  const snapshot = await paymentDb().collection('orders').doc(id).get();
  const order = snapshot.data();
  if (!order || order.paymentMethod !== 'online' || (!admin && order.userId !== uid)) throw new PaymentError('Замовлення не знайдено', 404);
  return order;
}

export async function applyPayment(payload: Record<string, unknown>) {
  const cfg = config();
  const id = String(payload.order_id ?? '');
  if (!/^lp_[a-f0-9]{40}$/.test(id)) throw new PaymentError('Невідоме замовлення', 400);
  const db = paymentDb();
  const ref = db.collection('orders').doc(id);
  await db.runTransaction(async tx => {
    const snapshot = await tx.get(ref);
    const order = snapshot.data();
    if (!order || order.paymentMethod !== 'online' || order.paymentPublicKey !== cfg.publicKey || order.paymentMode !== cfg.mode) throw new PaymentError('Невідомий платіж');
    validatePayment(payload, { id, amountMinor: order.amountMinor }, cfg.publicKey);
    const partialRefund = payload.status === 'reversed' && (payload.refund_amount === undefined || moneyToMinor(payload.refund_amount) !== order.amountMinor);
    const incoming = partialRefund ? 'review' : paymentState(payload.status, cfg.mode);
    let next = nextPaymentState(order.paymentStatus, incoming);
    // A late success after stock was released needs human review, never automatic fulfillment.
    if (['paid', 'test_paid'].includes(next) && !['paid', 'test_paid'].includes(order.paymentStatus) && !order.inventoryReserved && !order.inventoryApplied) next = 'review';
    if (next === order.paymentStatus) return;
    const release = ['failed', 'refunded', 'test_paid'].includes(next) && order.inventoryReserved && !['shipped', 'completed'].includes(order.status);
    const books = release ? await tx.getAll(...order.items.map((i: {bookId: string}) => db.collection('books').doc(i.bookId))) : [];
    if (release) for (const book of books) {
      if (book.exists) {
        const item = order.items.find((i: {bookId: string}) => i.bookId === book.id);
        tx.update(book.ref, { stockQuantity: FieldValue.increment(item.quantity), updatedAt: FieldValue.serverTimestamp() });
      }
    }
    tx.update(ref, { paymentStatus: next, liqpayStatus: String(payload.status), updatedAt: FieldValue.serverTimestamp(),
      ...(next === 'paid' || next === 'test_paid' ? { paidAt: FieldValue.serverTimestamp() } : {}),
      ...(release ? { inventoryReserved: false, status: 'cancelled' } : {}),
    });
  });
}

export async function reconcile(id: string) {
  const cfg = config();
  const order = await ownOrder('', id, true);
  if (order.paymentPublicKey !== cfg.publicKey || order.paymentMode !== cfg.mode) throw new PaymentError('Режим платежу змінився', 409);
  const ref = paymentDb().collection('orders').doc(id);
  await paymentDb().runTransaction(async tx => {
    const latest = (await tx.get(ref)).data()!;
    if (latest.lastPaymentCheckAt?.toMillis() > Date.now() - 15000) throw new PaymentError('Зачекайте 15 секунд перед повторною перевіркою', 429);
    tx.update(ref, { lastPaymentCheckAt: Timestamp.now() });
  });
  const body = encodePayment({ version: 7, public_key: cfg.publicKey, action: 'status', order_id: id }, cfg.privateKey);
  const response = await fetch('https://www.liqpay.ua/api/request', { method: 'POST', body: new URLSearchParams(body), signal: AbortSignal.timeout(10000), cache: 'no-store' });
  if (!response.ok) throw new PaymentError('LiqPay тимчасово недоступний', 502);
  const payload = await response.json();
  // Only an authenticated provider response saying 'not found', AFTER expiry plus
  // a grace period, may release an order that never reached LiqPay. Network/API
  // errors and processing statuses never release stock on a local timer alone.
  if (payload.err_code === 'payment_not_found' && order.paymentStatus === 'pending' && order.paymentExpiresAt.toMillis() + 5 * 60 * 1000 < Date.now()) {
    await applyPayment({ public_key: cfg.publicKey, order_id: id, currency: 'UAH', amount: order.amountMinor / 100, status: 'failure' });
    return;
  }
  if (payload.order_id !== id || payload.amount === undefined) throw new PaymentError('LiqPay ще не підтвердив стан платежу. Резерв збережено.', 409);
  await applyPayment(payload);
}

export async function changeOnlineOrderStatus(id: string, status: string) {
  if (!['new', 'processing', 'shipped', 'completed', 'returned', 'cancelled'].includes(status)) throw new PaymentError('Невідомий статус');
  const db = paymentDb();
  const ref = db.collection('orders').doc(id);
  await db.runTransaction(async tx => {
    const snap = await tx.get(ref);
    const o = snap.data();
    if (!o || o.paymentMethod !== 'online') throw new PaymentError('Замовлення не знайдено', 404);
    if (o.status === status) return;
    const allowed: Record<string, string[]> = { new: ['processing', 'cancelled'], processing: ['shipped', 'cancelled'], shipped: ['completed', 'returned'], completed: ['returned'], returned: [], cancelled: [] };
    if (!allowed[o.status]?.includes(status)) throw new PaymentError('Недоступний перехід статусу');
    if (['processing', 'shipped', 'completed'].includes(status) && o.paymentStatus !== 'paid') throw new PaymentError('Потрібна підтверджена реальна оплата');
    if (status === 'cancelled' && !['failed', 'refunded'].includes(o.paymentStatus)) throw new PaymentError('Спочатку перевірте платіж або поверніть кошти через LiqPay');
    const complete = status === 'completed';
    const restore = ['returned', 'cancelled'].includes(status) && (o.inventoryReserved || o.inventoryApplied);
    const books = (complete || restore) ? await tx.getAll(...o.items.map((i: {bookId: string}) => db.collection('books').doc(i.bookId))) : [];
    for (const book of books) {
      if (!book.exists) continue;
      const item = o.items.find((i: {bookId: string}) => i.bookId === book.id);
      tx.update(book.ref, { ...(restore ? { stockQuantity: FieldValue.increment(item.quantity) } : {}),
        ...(complete ? { soldQuantity: FieldValue.increment(item.quantity) } : o.inventoryApplied ? { soldQuantity: FieldValue.increment(-item.quantity) } : {}), updatedAt: FieldValue.serverTimestamp() });
    }
    tx.update(ref, { status, ...(complete ? { inventoryApplied: true, inventoryReserved: false } : {}), ...(restore ? { inventoryApplied: false, inventoryReserved: false } : {}), updatedAt: FieldValue.serverTimestamp() });
  });
}
