import { authenticated, checkoutPayload, createOnlineOrder, errorResponse, readJson } from "@shared/payments/server";
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    const uid = await authenticated(request);
    const body = await readJson(request);
    const id = typeof body.orderId === 'string' ? body.orderId : await createOnlineOrder(uid, body);
    return Response.json({ orderId: id, ...await checkoutPayload(uid, id) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { return errorResponse(e); }
}
