"use client";
import { useState } from "react";
import { paymentRequest } from "./client";
export function PaymentAdminActions({ orderId }: { orderId: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  return <span className="mt-2 block text-xs">
    <button type="button" disabled={busy} className="underline disabled:opacity-50" onClick={async () => {
      setBusy(true); setMessage('');
      try { await paymentRequest('/api/payments/liqpay/reconcile', { orderId }); setMessage('Статус перевірено. Оновіть список замовлень.'); }
      catch (e) { setMessage(e instanceof Error ? e.message : 'Не вдалося перевірити'); }
      finally { setBusy(false); }
    }}>{busy ? 'Перевіряємо…' : 'Перевірити оплату в LiqPay'}</button>
    <span role="status" className="block">{message}</span>
  </span>;
}
