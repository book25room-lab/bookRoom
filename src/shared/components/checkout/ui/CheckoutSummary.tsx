"use client";

import Image from "next/image";
import { useMemo } from "react";

import { Card, CardContent } from "@shared/ui/card";
import { Separator } from "@shared/ui/separator";
import { Badge } from "@shared/ui/badge";
import type { CartItem } from "@shared/components/cart/types";
import { useCart } from "@shared/components/cart/store/cartStore";

function getBookPrice(price: number, discountPrice: number) {
  if (discountPrice > 0 && discountPrice < price) {
    return discountPrice;
  }

  return price;
}

function hasDiscount(price: number, discountPrice: number) {
  return discountPrice > 0 && discountPrice < price;
}

function getItemBadge(item: CartItem) {
  if (item.book.badges?.length) {
    return item.book.badges[0];
  }

  if (hasDiscount(item.book.price, item.book.discountPrice)) {
    return "Акція";
  }

  return null;
}

export function CheckoutSummary() {
  const items = useCart((state) => state.items);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.book.price * item.quantity, 0),
    [items],
  );

  const discount = useMemo(
    () =>
      items.reduce((sum, item) => {
        const hasBookDiscount = hasDiscount(
          item.book.price,
          item.book.discountPrice,
        );

        if (!hasBookDiscount) {
          return sum;
        }

        return (
          sum + (item.book.price - item.book.discountPrice) * item.quantity
        );
      }, 0),
    [items],
  );

  const totalPrice = Math.max(0, subtotal - discount);

  return (
    <Card className="rounded-3xl">
      <CardContent className="space-y-6 p-5 sm:p-6">
        {/* HEADER */}

        <div>
          <h2 className="text-xl font-semibold">Ваше замовлення</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            {totalItems}{" "}
            {totalItems === 1 ? "товар" : totalItems < 5 ? "товари" : "товарів"}
          </p>
        </div>

        {/* BOOKS */}

        <div className="space-y-5">
          {items.map((item) => {
            const book = item.book;

            const discounted = hasDiscount(book.price, book.discountPrice);

            const currentPrice = getBookPrice(book.price, book.discountPrice);

            const totalBookPrice = currentPrice * item.quantity;

            const totalOldPrice = discounted
              ? book.price * item.quantity
              : null;

            const badge = getItemBadge(item);

            return (
              <div key={book.id} className="flex gap-4">
                {/* IMAGE */}

                <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                  {book.image ? (
                    <Image
                      src={book.image}
                      alt={book.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-neutral-800 p-2 text-center text-[10px] font-semibold text-white">
                      {book.title}
                    </div>
                  )}

                  {badge && (
                    <Badge
                      className={`absolute left-1 top-1 rounded-full px-2 py-0.5 text-[9px] font-semibold text-white ${
                        badge === "Бестселлер"
                          ? "bg-orange-500 hover:bg-orange-500"
                          : badge === "Новинка"
                            ? "bg-blue-500 hover:bg-blue-500"
                            : badge === "Ексклюзив"
                              ? "bg-purple-500 hover:bg-purple-500"
                              : "bg-red-500 hover:bg-red-500"
                      }`}
                    >
                      {badge}
                    </Badge>
                  )}
                </div>

                {/* INFO */}

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <h3 className="line-clamp-2 text-sm font-semibold leading-5">
                      {book.title}
                    </h3>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {book.author}
                    </p>
                  </div>

                  <div className="mt-3 flex items-end justify-between gap-3">
                    <span className="text-sm text-muted-foreground">
                      Кількість: {item.quantity}
                    </span>

                    <div className="text-right">
                      {totalOldPrice !== null && (
                        <p className="text-xs text-muted-foreground line-through">
                          ₴{totalOldPrice.toLocaleString("uk-UA")}
                        </p>
                      )}

                      <p className="font-semibold">
                        ₴{totalBookPrice.toLocaleString("uk-UA")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <Separator />

        {/* TOTALS */}

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Товари</span>

            <span>{subtotal.toLocaleString("uk-UA")} ₴</span>
          </div>

          {discount > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Знижка</span>

              <span className="font-medium text-green-600">
                −{discount.toLocaleString("uk-UA")} ₴
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Доставка</span>

            <span className="text-right text-xs">За тарифами перевізника</span>
          </div>

          <Separator />

          <div className="flex items-center justify-between pt-1">
            <span className="text-lg font-semibold">Всього</span>

            <span className="text-2xl font-bold">
              {totalPrice.toLocaleString("uk-UA")} ₴
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
