"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

import { Card, CardContent } from "@shared/ui/card";
import { Button } from "@shared/ui/button";

import { BookBadges, type BadgeType } from "../bookCard/BookBadges";

import { QuantitySelector } from "./QuantitySelector";

export interface CartItemData {
  id: string;
  title: string;
  author: string;
  image: string;
  price: number;
  oldPrice?: number;
  quantity: number;
  badges?: BadgeType[];
}

interface CartItemProps {
  item: CartItemData;
  maxQuantity: number;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export function CartItem({
  item,
  maxQuantity,
  onQuantityChange,
  onRemove,
}: CartItemProps) {
  const [showLimitWarning, setShowLimitWarning] = useState(false);

  const discount = item.oldPrice
    ? Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100)
    : 0;

  const isQuantityExceeded = item.quantity > maxQuantity;

  const totalPrice = item.price * item.quantity;

  useEffect(() => {
    if (!showLimitWarning) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setShowLimitWarning(false);
    }, 3000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [showLimitWarning]);

  return (
    <Card className="overflow-hidden rounded-3xl border-0 shadow-sm">
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* IMAGE */}

          <div className="relative h-36 w-24 shrink-0 overflow-hidden rounded-2xl bg-neutral-100">
            {item.image ? (
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="96px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-neutral-800 p-2 text-center text-xs font-semibold text-white">
                {item.title}
              </div>
            )}
          </div>

          {/* INFO */}

          <div className="flex min-w-0 flex-1 flex-col">
            {(item.badges?.length || item.oldPrice) && (
              <BookBadges
                badges={item.badges}
                oldPrice={item.oldPrice}
                className="mb-3"
              />
            )}

            <h3 className="line-clamp-2 text-lg font-semibold">{item.title}</h3>

            <p className="mt-1 text-sm text-muted-foreground">{item.author}</p>

            {/* PRICE */}

            <div className="mt-4">
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold">
                  ₴{item.price.toLocaleString("uk-UA")}
                </span>

                {item.oldPrice && (
                  <>
                    <span className="text-sm text-muted-foreground line-through">
                      ₴{item.oldPrice.toLocaleString("uk-UA")}
                    </span>

                    <span className="rounded-full bg-red-500 px-2 py-1 text-xs font-semibold text-white">
                      -{discount}%
                    </span>
                  </>
                )}
              </div>

              {/* TOTAL FOR THIS BOOK */}

              <div className="mt-2 flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Разом:</span>

                <span className="font-semibold text-foreground">
                  {totalPrice.toLocaleString("uk-UA")} ₴
                </span>
              </div>
            </div>

            {/* ERROR */}

            {isQuantityExceeded && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2">
                <p className="text-xs font-medium leading-5 text-red-700">
                  Неможливо оформити замовлення. Обрано більше книг, ніж є в
                  наявності. Зменшіть кількість.
                </p>
              </div>
            )}

            {showLimitWarning && !isQuantityExceeded && (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2">
                <p className="text-xs font-medium leading-5 text-amber-800">
                  Неможливо додати більше. Ця кількість зараз недоступна.
                </p>
              </div>
            )}

            {/* CONTROLS */}

            <div className="mt-auto flex items-center justify-between gap-3 pt-5">
              <QuantitySelector
                value={item.quantity}
                max={maxQuantity}
                onChange={onQuantityChange}
                onLimitReached={() => setShowLimitWarning(true)}
              />

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onRemove}
                className="rounded-xl text-red-500 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
