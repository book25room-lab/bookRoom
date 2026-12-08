"use client";
import { auth } from "@shared/firebase/clientApp";
export async function paymentRequest(path: string, body: unknown) {
  const user = auth.currentUser;
  if (!user) throw new Error('Увійдіть у свій обліковий запис');
  const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await user.getIdToken()}` }, body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? 'Помилка оплати');
  return result;
}
export function openLiqPay(payload: { data: string; signature: string }) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = 'https://www.liqpay.ua/api/3/checkout';
  for (const [name, value] of Object.entries(payload)) {
    if (name !== 'data' && name !== 'signature') continue;
    const input = document.createElement('input');
    input.type = 'hidden'; input.name = name; input.value = value; form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
  form.remove();
}
export const paymentLabels: Record<string, string> = {
  pending: 'Очікує оплати', paid: 'Сплачено', test_paid: 'Тестова оплата (без списання)', failed: 'Оплата не пройшла', refunded: 'Кошти повернено', review: 'Оплата потребує перевірки адміністратором',
};
