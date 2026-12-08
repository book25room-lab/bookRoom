import { authenticated, errorResponse, ownOrder, readJson, reconcile } from "@shared/payments/server";
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    const uid = await authenticated(request);
    const { orderId } = await readJson(request);
    await ownOrder(uid, orderId);
    await reconcile(orderId);
    const order = await ownOrder(uid, orderId);
    return Response.json({ paymentStatus: order.paymentStatus }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { return errorResponse(e); }
}
