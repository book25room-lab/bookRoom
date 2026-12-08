import { authenticated, changeOnlineOrderStatus, errorResponse, ownOrder, readJson } from "@shared/payments/server";
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    const uid = await authenticated(request, true);
    const { orderId, status } = await readJson(request);
    await ownOrder(uid, orderId, true);
    await changeOnlineOrderStatus(orderId, status);
    return Response.json({ ok: true });
  } catch (e) { return errorResponse(e); }
}
