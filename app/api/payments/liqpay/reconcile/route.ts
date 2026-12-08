import { authenticated, errorResponse, ownOrder, readJson, reconcile } from "@shared/payments/server";
export const runtime = 'nodejs';
// Admin-only recovery for delayed/missing callbacks, including refunds made in LiqPay.
export async function POST(request: Request) {
  try {
    const uid = await authenticated(request, true);
    const { orderId } = await readJson(request);
    await ownOrder(uid, orderId, true);
    await reconcile(orderId);
    return Response.json({ ok: true });
  } catch (e) { return errorResponse(e); }
}
