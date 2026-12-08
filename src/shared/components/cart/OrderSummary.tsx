"use client";

import { ShoppingBag, TicketPercent } from "lucide-react";

import { Card, CardContent } from "@shared/ui/card";
import { Button } from "@shared/ui/button";
import { Input } from "@shared/ui/input";
import { Separator } from "@shared/ui/separator";
import Link from "next/link";

interface OrderSummaryProps {
  itemsCount: number;
  subtotal: number;
  discount: number;
  promoCode?: string;
  onPromoCodeChange?: (value: string) => void;
  onCheckout?: () => void;
  checkoutDisabled?: boolean;
}

export function OrderSummary({
  itemsCount,
  subtotal,
  discount,
  promoCode = "",
  onPromoCodeChange,
  onCheckout,
  checkoutDisabled = false,
}: OrderSummaryProps) {
  const total = Math.max(0, subtotal - discount);

  return (
    <Card className="rounded-3xl border-0 shadow-sm lg:sticky lg:top-24">
      <CardContent className="space-y-6 p-6">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5" />

          <h2 className="text-lg font-semibold">Ваше замовлення</h2>
        </div>

        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <TicketPercent className="h-4 w-4" />
            Промокод
          </label>

          <Input
            value={promoCode}
            placeholder="Введіть промокод"
            onChange={(event) => onPromoCodeChange?.(event.target.value)}
            className="h-11 rounded-xl"
          />
        </div>

        <Separator />

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Кількість товарів</span>

            <span>{itemsCount}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">Сума</span>

            <span>₴{subtotal.toLocaleString("uk-UA")}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">Знижка</span>

            <span className="font-medium text-green-600">
              -₴
              {discount.toLocaleString("uk-UA")}
            </span>
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold">До сплати</span>

          <span className="text-3xl font-bold">
            ₴{total.toLocaleString("uk-UA")}
          </span>
        </div>

        {checkoutDisabled && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2">
            <p className="text-xs font-medium leading-5 text-red-700">
              Перевірте кількість товарів у кошику. Деякі книги недоступні в
              потрібній кількості.
            </p>
          </div>
        )}

        <Link href="/checkout">
          <Button
            type="button"
            disabled={checkoutDisabled}
            onClick={onCheckout}
            className="h-14 w-full rounded-2xl text-base font-semibold"
          >
            Оформити замовлення
          </Button>
        </Link>

        <p className="text-center text-xs leading-5 text-muted-foreground">
          Натискаючи кнопку, ви підтверджуєте оформлення замовлення.
        </p>
      </CardContent>
    </Card>
  );
}
