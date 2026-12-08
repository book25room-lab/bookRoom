import { available, config } from "@shared/payments/server";
export const dynamic = 'force-dynamic';
export function GET() {
  const enabled = available();
  return Response.json({ enabled, mode: enabled ? config().mode : 'disabled' }, { headers: { 'Cache-Control': 'no-store' } });
}
