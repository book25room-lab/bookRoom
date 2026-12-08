import { applyPayment, config, errorResponse, PaymentError } from "@shared/payments/server";
import { verifySignature } from "@shared/payments/liqpay-core.mjs";
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    const cfg = config(); // Continue accepting callbacks even when new checkout is disabled.
    const raw = await request.text();
    if (raw.length > 70000) throw new PaymentError('Запит завеликий', 413);
    const params = new URLSearchParams(raw);
    const data = params.get('data');
    if (!data || !verifySignature(data, params.get('signature'), cfg.privateKey)) throw new PaymentError('Невірний підпис', 400);
    let payload;
    try { payload = JSON.parse(Buffer.from(data, 'base64').toString('utf8')); } catch { throw new PaymentError('Некоректні дані'); }
    await applyPayment(payload);
    return new Response('ok');
  } catch (e) { return errorResponse(e); }
}
