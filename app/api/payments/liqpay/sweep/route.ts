import { timingSafeEqual } from "node:crypto";
import { config, errorResponse, paymentDb, reconcile } from "@shared/payments/server";
import { FieldPath } from "firebase-admin/firestore";
export const runtime = 'nodejs';
export const maxDuration = 60;
// Optional scheduler endpoint. Configure a scheduler before enabling live payments.
// Cursor advances across runs so a permanently pending payment cannot starve others.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const expected = Buffer.from(`Bearer ${secret ?? ''}`);
  const received = Buffer.from(request.headers.get('authorization') ?? '');
  if (!secret || expected.length !== received.length || !timingSafeEqual(expected, received)) return new Response('Unauthorized', { status: 401 });
  try {
    config();
    const db = paymentDb();
    const cursorRef = db.collection('paymentJobs').doc('reconcile');
    const cursor = (await cursorRef.get()).data()?.cursor;
    let query = db.collection('orders').where('paymentMethod', '==', 'online').orderBy(FieldPath.documentId()).limit(4);
    if (typeof cursor === 'string') query = query.startAfter(cursor);
    const batch = await query.get();
    let checked = 0;
    let errors = 0;
    for (const doc of batch.docs) {
      if (!['pending', 'paid', 'test_paid', 'review'].includes(doc.data().paymentStatus)) continue;
      try { await reconcile(doc.id); checked++; } catch { errors++; }
    }
    await cursorRef.set({ cursor: batch.size === 4 ? batch.docs[batch.docs.length - 1].id : null });
    return Response.json({ checked, errors }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { return errorResponse(e); }
}
