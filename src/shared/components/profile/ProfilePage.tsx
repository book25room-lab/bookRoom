"use client";

import { paymentLabels } from "@shared/payments/client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { doc, onSnapshot } from "firebase/firestore";
import { Package, UserRound } from "lucide-react";
import { useUserStore } from "@entities/user";
import type { User } from "@entities/user/model/types";
import { db } from "@shared/firebase/clientApp";
import { subscribeUserOrders, type OrderStatus } from "@shared/firebase/orders";
import type { Order } from "@shared/components/studio/orders/types";
import { Button } from "@shared/ui/button";
import { Badge } from "@shared/ui/badge";
import { Spinner } from "@shared/ui/spinner";

const statusLabels: Record<OrderStatus, string> = {
  new: "Нове", processing: "В обробці", shipped: "Відправлено",
  completed: "Виконано", returned: "Повернено", cancelled: "Скасовано",
};
const money = (value: number) => `${value.toLocaleString("uk-UA")} ₴`;
function date(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "—" : parsed.toLocaleDateString("uk-UA");
}
const text = (value: unknown) => typeof value === "string" ? value : "";

type ProfileDetails = { name: string; phone: string; email: string; address: string };

export function ProfilePage() {
  const user = useUserStore(s => s.user);
  const loading = useUserStore(s => s.isLoading);

  if (loading) return <main className="flex justify-center gap-2 p-12" role="status"><Spinner /> Завантаження профілю…</main>;
  if (!user) return <main className="mx-auto max-w-lg space-y-4 px-4 py-12 text-center">
    <h1 className="text-2xl font-bold">Мій профіль</h1>
    <p className="text-muted-foreground">Увійдіть, щоб переглянути свої дані та історію замовлень.</p>
    <Button asChild><Link href="/auth/login">Увійти</Link></Button>
  </main>;
  // Remount when switching accounts so another user's data is never displayed.
  return <AccountProfile key={user.id} user={user} />;
}

function AccountProfile({ user }: { user: User }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [details, setDetails] = useState<ProfileDetails | null>(null);
  const [ordersError, setOrdersError] = useState(false);
  const [profileError, setProfileError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const stopProfile = onSnapshot(doc(db, "users", user.id), snapshot => {
      if (!snapshot.exists()) { setProfileError(true); return; }
      const data = snapshot.data();
      const customer = data.customer ?? {};
      const delivery = data.delivery ?? {};
      const point = delivery.type === "courier"
        ? [text(delivery.street), text(delivery.houseNumber), text(delivery.apartment)].filter(Boolean).join(", ")
        : delivery.type === "postomat" ? text(delivery.postomatNumber) : text(delivery.branchNumber);
      setDetails({
        name: [text(customer.firstName), text(customer.lastName)].filter(Boolean).join(" "),
        phone: text(customer.phone), email: text(customer.email),
        address: [text(delivery.region), text(delivery.city), point].filter(Boolean).join(", "),
      });
      setProfileError(false);
    }, () => setProfileError(true));
    const stopOrders = subscribeUserOrders(user.id, values => {
      setOrders(values); setOrdersError(false);
    }, () => setOrdersError(true));
    return () => { stopProfile(); stopOrders(); };
  }, [user.id, attempt]);

  return <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
    <div><h1 className="text-3xl font-bold tracking-tight">Мій профіль</h1>
      <p className="mt-2 text-muted-foreground">Особисті дані та ваші замовлення в одному місці.</p></div>
    <section aria-labelledby="profile-heading" className="rounded-3xl border bg-card p-5 sm:p-8">
      <div className="mb-6 flex items-center gap-3"><UserRound className="h-8 w-8" /><div>
        <h2 id="profile-heading" className="text-xl font-semibold">{user.displayName || details?.name || "Особисті дані"}</h2>
        <p className="text-sm text-muted-foreground">У магазині з {date(user.createdAt)}</p>
      </div></div>
      <dl className="grid gap-5 sm:grid-cols-2">
        <Info label="Ім’я та прізвище" value={details?.name || user.displayName} />
        <Info label="Email акаунта" value={user.email} />
        <Info label="Телефон" value={details?.phone || user.phoneNumber} />
        <Info label="Остання адреса доставки" value={details?.address} />
        {details?.email && details.email !== user.email && <Info label="Email для замовлень" value={details.email} />}
      </dl>
      <p className="mt-6 text-sm text-muted-foreground">Контактні дані й адреса оновлюються після оформлення замовлення.</p>
      {profileError && <ErrorNotice onRetry={() => setAttempt(v => v + 1)}>Не вдалося завантажити контактні дані.</ErrorNotice>}
    </section>
    <section aria-labelledby="orders-heading" className="space-y-4">
      <h2 id="orders-heading" className="text-2xl font-bold">Історія замовлень</h2>
      {ordersError ? <ErrorNotice onRetry={() => setAttempt(v => v + 1)}>Не вдалося завантажити замовлення. Перевірте з’єднання та доступ до власних замовлень у Firestore Rules.</ErrorNotice>
        : orders === null ? <p className="flex gap-2 py-8" role="status"><Spinner /> Завантаження замовлень…</p>
        : orders.length === 0 ? <div className="space-y-4 rounded-3xl border p-8 text-center"><Package className="mx-auto h-10 w-10 text-muted-foreground" /><h3 className="text-lg font-semibold">У вас ще немає замовлень</h3><Button asChild><Link href="/catalog">Перейти до каталогу</Link></Button></div>
        : orders.map(order => <article key={order.id} className="rounded-3xl border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h3 className="break-all font-semibold">Замовлення № {order.id}</h3><p className="mt-1 text-sm text-muted-foreground">{date(order.date)}</p></div>
            <Badge variant="secondary">{statusLabels[order.status]}</Badge>
          </div>
          <ul className="my-5 divide-y">{order.items.map((item, index) => <li key={`${item.id}-${index}`} className="flex justify-between gap-4 py-3">
            <div>{item.id ? <Link className="font-medium hover:underline" href={`/book/${encodeURIComponent(item.id)}`}>{item.title}</Link> : <span>{item.title}</span>}
              <p className="text-sm text-muted-foreground">{item.author} · {item.quantity} шт. × {money(item.price)}</p></div>
            <span className="shrink-0 font-medium">{money(item.quantity * item.price)}</span>
          </li>)}</ul>
          <details className="mb-4 text-sm"><summary className="cursor-pointer font-medium">Доставка та оплата</summary>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <Info label="Одержувач" value={order.customerName} /><Info label="Телефон" value={order.phone} />
              <Info label="Доставка" value={[order.deliveryProvider === "nova-poshta" ? "Нова пошта" : order.deliveryProvider === "ukr-poshta" ? "Укрпошта" : "", order.region, order.city, order.deliveryType === "branch" ? `Відділення ${order.deliveryPoint}` : order.deliveryType === "postomat" ? `Поштомат ${order.deliveryPoint}` : order.deliveryPoint].filter(Boolean).join(", ")} />
              <Info label="Спосіб оплати" value={order.paymentMethod === "cash_on_delivery" ? "При отриманні" : order.paymentMethod === "online" ? "Онлайн (LiqPay)" : order.paymentMethod === "google_pay" ? "Google Pay" : "Apple Pay"} />
              {order.paymentMethod === "online" && <Link href={`/payment/${order.id}`} className="text-sm underline">Оплата та перевірка статусу</Link>}
              <Info label="Стан оплати" value={paymentLabels[order.paymentStatus] ?? "Очікує оплати"} />
            </dl>
          </details>
          <div className="flex flex-wrap justify-between gap-2 border-t pt-4">
            <span className="text-sm text-muted-foreground">{order.discount > 0 ? `Знижка: ${money(order.discount)}` : "Без вартості доставки"}</span>
            <p className="font-bold">Разом: {money(order.total)}</p>
          </div>
        </article>)}
    </section>
  </main>;
}

function Info({ label, value }: { label: string; value?: string | null }) {
  return <div><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-1 break-words font-medium">{value || "Не вказано"}</dd></div>;
}
function ErrorNotice({ children, onRetry }: { children: React.ReactNode; onRetry: () => void }) {
  return <div role="alert" className="mt-4 space-y-3 rounded-xl border p-4"><p className="text-sm">{children}</p><Button variant="outline" onClick={onRetry}>Спробувати ще раз</Button></div>;
}
