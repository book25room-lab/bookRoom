"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@shared/firebase/clientApp";
import { useUserStore } from "@entities/user";
import { Button } from "@shared/ui/button";
import { openLiqPay, paymentLabels, paymentRequest } from "./client";

export function PaymentResult({ orderId }: { orderId: string }) {
  const user = useUserStore(s => s.user);
  const authLoading = useUserStore(s => s.isLoading);
  const [result, setResult] = useState<{ uid: string; status: string; total: number } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!user) return;
    return onSnapshot(doc(db, 'orders', orderId), snapshot => {
      const order = snapshot.data();
      if (!order || order.userId !== user.id || order.paymentMethod !== 'online') { setError('Замовлення не знайдено'); return; }
      if (['paid', 'test_paid', 'failed', 'refunded'].includes(order.paymentStatus)) sessionStorage.removeItem(`liqpay-checkout:${user.id}`);
      setResult({ uid: user.id, status: order.paymentStatus, total: order.total });
      setError('');
    }, () => setError('Не вдалося отримати стан замовлення. Спробуйте оновити сторінку.'));
  }, [user, orderId]);
  async function action(pay: boolean) {
    setBusy(true); setError('');
    try {
      const response = await paymentRequest(`/api/payments/liqpay/${pay ? 'checkout' : 'status'}`, { orderId });
      if (pay) openLiqPay(response);
    } catch (e) { setError(e instanceof Error ? e.message : 'Помилка оплати'); }
    finally { setBusy(false); }
  }
  const current = result?.uid === user?.id ? result : null;
  return <main className="mx-auto max-w-xl space-y-5 px-4 py-12">
    <h1 className="text-2xl font-bold">Оплата замовлення</h1>
    {authLoading ? <p>Завантаження…</p> : !user ? <p><Link href="/auth/login" className="underline">Увійдіть</Link>, щоб переглянути оплату. Замовлення також доступне у профілі.</p> : <>
      <p className="break-all text-sm text-muted-foreground">Замовлення: {orderId}</p>
      {current ? <><p className="text-lg font-semibold" role="status">{paymentLabels[current.status] ?? 'Перевірка платежу'}</p><p>{current.total.toLocaleString('uk-UA')} ₴</p></> : !error && <p>Отримуємо підтверджений стан оплати…</p>}
      {error && <p role="alert">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button disabled={busy} onClick={() => action(false)}>Перевірити оплату</Button>
        {current?.status === 'pending' && <Button disabled={busy} variant="outline" onClick={() => action(true)}>Перейти до оплати</Button>}
      </div>
      <p className="text-sm text-muted-foreground">Підтвердження банку може надійти із затримкою. Перехід на цю сторінку сам по собі не означає успішну оплату. Кошик збережено.</p>
    </>}
    <Link href="/profile" className="inline-block underline">Мої замовлення</Link>
  </main>;
}
