"use client";

import { useUserStore } from "@entities/user";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@shared/ui/button";
import { Card, CardContent } from "@shared/ui/card";
import { Separator } from "@shared/ui/separator";

import { useCart } from "@shared/components/cart/store/cartStore";
import { openLiqPay, paymentRequest } from "@shared/payments/client";
import { createOrder } from "@shared/firebase/orders";

import { useCheckout } from "../store/checkoutStore";
import { useRouter } from "next/navigation";

export function CheckoutFooter() {
  const user = useUserStore(s => s.user);
  const sessionLoading = useUserStore(s => s.isLoading);
  const items = useCart((state) => state.items);
  const clearCart = useCart((state) => state.clearCart);
  const router = useRouter();

  const customer = useCheckout((state) => state.customer);
  const delivery = useCheckout((state) => state.delivery);
  const paymentMethod = useCheckout((state) => state.paymentMethod);
  const resetCheckout = useCheckout((state) => state.resetCheckout);

  const [isLoading, setIsLoading] = useState(false);

  const inFlight = useRef(false);
  const isOnlinePayment = paymentMethod === "online";

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const totalPrice = useMemo(
    () =>
      items.reduce((sum, item) => {
        const hasDiscount =
          item.book.discountPrice > 0 &&
          item.book.discountPrice < item.book.price;

        const price = hasDiscount ? item.book.discountPrice : item.book.price;

        return sum + price * item.quantity;
      }, 0),
    [items],
  );

  const handleCheckout = async () => {
    if (inFlight.current) return;
    if (!user) { router.push("/auth/login"); return; }
    if (!customer.firstName.trim() || !customer.lastName.trim() || !customer.phone.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      toast.error("Заповніть ім’я, прізвище, телефон та коректний email"); return;
    }
    if (!delivery.region.trim() || !delivery.city.trim() || (delivery.type === "branch" && !delivery.branchNumber.trim()) || (delivery.type === "postomat" && !delivery.postomatNumber.trim()) || (delivery.type === "courier" && (!delivery.street.trim() || !delivery.houseNumber.trim()))) {
      toast.error("Заповніть адресу доставки"); return;
    }
    if (!items.length) {
      toast.error("Кошик порожній");
      return;
    }

    try {
      inFlight.current = true;
      setIsLoading(true);

      if (isOnlinePayment) {
        const content = { items: items.map(item => ({ bookId: item.book.id, quantity: item.quantity })), customer, delivery };
        const storageKey = `liqpay-checkout:${user.id}`;
        const fingerprint = JSON.stringify(content);
        let saved: { fingerprint: string; requestId: string } | null = null;
        try { saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null"); } catch { /* Start a new attempt if local state was corrupted. */ }
        const requestId = saved?.fingerprint === fingerprint ? saved.requestId : crypto.randomUUID();
        sessionStorage.setItem(storageKey, JSON.stringify({ fingerprint, requestId }));
        const payment = await paymentRequest("/api/payments/liqpay/checkout", { ...content, requestId });
        // Keep the cart until the customer sees a confirmed payment.
        openLiqPay(payment);
        return;
      }

      const order = await createOrder({
        items,
        customer,
        delivery,
        paymentMethod,
      });

      clearCart();
      resetCheckout();

      toast.success("Замовлення успішно оформлено", {
        description: `Номер замовлення: ${order.id}`,
      });
      router.push("/");

      // console.log("Created order:", order);
    } catch (error) {
      // console.error("Checkout error:", error);

      toast.error(
        isOnlinePayment
          ? "Не вдалося перейти до оплати"
          : "Не вдалося оформити замовлення",
        {
          description: error instanceof Error ? error.message : "Спробуйте ще раз",
        },
      );
    } finally {
      inFlight.current = false;
      setIsLoading(false);
    }
  };

  const buttonText = isOnlinePayment ? "Оплатити" : "Оформити замовлення";

  const loadingText = isOnlinePayment
    ? "Переходимо до оплати..."
    : "Оформлення...";

  return (
    <Card className="rounded-3xl">
      <CardContent className="space-y-5 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Товари</span>

          <span className="text-sm font-medium">{totalItems} шт.</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Доставка</span>

          <span className="text-sm font-medium">За тарифами перевізника</span>
        </div>

        <Separator />

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Всього до сплати</p>

            <p className="mt-1 text-2xl font-bold">
              {totalPrice.toLocaleString("uk-UA")} ₴
            </p>
          </div>

          <Button
            type="button"
            className="h-12 rounded-2xl px-6 text-base font-semibold"
            disabled={isLoading || sessionLoading || !items.length}
            onClick={handleCheckout}
          >
            {isLoading ? loadingText : buttonText}
          </Button>
        </div>

        <p className="text-center text-xs leading-5 text-muted-foreground">
          Натискаючи кнопку «{buttonText}», ви погоджуєтесь з умовами
          використання та політикою конфіденційності.
        </p>
      </CardContent>
    </Card>
  );
}
