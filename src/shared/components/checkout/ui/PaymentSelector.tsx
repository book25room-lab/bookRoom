"use client";
import { useEffect, useState } from "react";
import { Check, CreditCard, WalletCards } from "lucide-react";
import { Card, CardContent } from "@shared/ui/card";
import { useCheckout } from "../store/checkoutStore";

export function PaymentSelector() {
  const paymentMethod = useCheckout(s => s.paymentMethod);
  const setPaymentMethod = useCheckout(s => s.setPaymentMethod);
  const [online, setOnline] = useState(false);
  const [test, setTest] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetch('/api/payments/liqpay/config', { cache: 'no-store' }).then(r => r.json()).then(data => {
      if (cancelled) return;
      setOnline(data.enabled === true);
      setTest(data.mode === 'sandbox');
      if (!data.enabled) setPaymentMethod('cash_on_delivery');
    }).catch(() => { if (!cancelled) setPaymentMethod('cash_on_delivery'); });
    return () => { cancelled = true; };
  }, [setPaymentMethod]);
  const options = [
    { value: 'cash_on_delivery' as const, title: 'Оплата при отриманні', text: 'Оплата під час отримання товару', icon: CreditCard },
    { value: 'online' as const, title: 'Оплата онлайн', text: online ? (test ? 'Тестовий режим — гроші не списуються' : 'Карткою, Apple Pay або Google Pay') : 'Карткою, Apple Pay або Google Pay · Незабаром', icon: WalletCards },
  ];
  return <Card className="rounded-3xl"><CardContent className="space-y-6 p-5 sm:p-6">
    <div><h2 className="text-xl font-semibold">Тип оплати</h2><p className="mt-1 text-sm text-muted-foreground">Оберіть зручний спосіб оплати замовлення</p></div>
    <div className="grid gap-4 sm:grid-cols-2">{options.map(option => {
      const selected = paymentMethod === option.value;
      return <button key={option.value} type="button" aria-pressed={selected} disabled={option.value === 'online' && !online} onClick={() => setPaymentMethod(option.value)} className={`flex min-h-36 flex-col justify-between gap-4 rounded-2xl border-2 p-5 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${selected ? 'border-neutral-400 bg-black text-white' : 'border-neutral-700 bg-neutral-800 text-white'}`}>
        <div className="flex w-full items-center justify-between"><option.icon className="h-6 w-6" />{selected && <Check className="h-5 w-5" />}</div>
        <div><p className="font-semibold">{option.title}</p><p className="mt-1 text-xs text-neutral-300">{option.text}</p></div>
      </button>;
    })}</div>
  </CardContent></Card>;
}
