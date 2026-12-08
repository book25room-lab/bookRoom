"use client";

import Link from "next/link";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { useMemo, useState } from "react";

import { CartItem, type CartItemData } from "@shared/components/cart/CartItem";

import { OrderSummary } from "@shared/components/cart/OrderSummary";

import { Button } from "@shared/ui/button";
import { useCart } from "./store/cartStore";

export default function CartPage() {
  const items = useCart((state) => state.items);

  const removeFromCart = useCart((state) => state.removeFromCart);

  const updateQuantity = useCart((state) => state.updateQuantity);

  const clearCart = useCart((state) => state.clearCart);

  const [promoCode, setPromoCode] = useState("");

  const itemsCount = useMemo(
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
        const hasDiscount =
          item.book.discountPrice > 0 &&
          item.book.discountPrice < item.book.price;

        if (!hasDiscount) {
          return sum;
        }

        return (
          sum + (item.book.price - item.book.discountPrice) * item.quantity
        );
      }, 0),
    [items],
  );

  const hasStockErrors = useMemo(
    () =>
      items.some(
        (item) =>
          item.quantity > item.book.stockQuantity ||
          item.book.stockQuantity <= 0,
      ),
    [items],
  );

  if (!items.length) {
    return (
      <main className="container mx-auto flex min-h-[70vh] flex-col items-center justify-center px-4">
        <ShoppingCart className="h-20 w-20 text-muted-foreground" />

        <h1 className="mt-6 text-3xl font-bold">Кошик порожній</h1>

        <p className="mt-2 max-w-sm text-center text-muted-foreground">
          Додайте кілька книг, щоб оформити замовлення.
        </p>

        <Button asChild className="mt-8 rounded-2xl">
          <Link href="/">Повернутися до магазину</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-6 lg:py-10">
      {/* HEADER */}

      <div className="mb-8 flex items-center gap-3">
        <Button asChild variant="ghost" size="icon" className="rounded-xl">
          <Link href="/">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>

        <div>
          <h1 className="text-3xl font-bold">Кошик</h1>

          <p className="text-muted-foreground">
            {itemsCount} {itemsCount === 1 ? "товар" : "товарів"}
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          {items.map((item) => {
            const hasDiscount =
              item.book.discountPrice > 0 &&
              item.book.discountPrice < item.book.price;

            const cartItem: CartItemData = {
              id: item.book.id,
              title: item.book.title,
              author: item.book.author,
              image: item.book.image,
              price: hasDiscount ? item.book.discountPrice : item.book.price,
              oldPrice: hasDiscount ? item.book.price : undefined,
              quantity: item.quantity,
              badges: item.book.badges,
            };

            return (
              <CartItem
                key={item.book.id}
                item={cartItem}
                maxQuantity={item.book.stockQuantity}
                onRemove={() => removeFromCart(item.book.id)}
                onQuantityChange={(quantity) =>
                  updateQuantity(item.book.id, quantity)
                }
              />
            );
          })}
        </div>

        <OrderSummary
          itemsCount={itemsCount}
          subtotal={subtotal}
          discount={discount}
          promoCode={promoCode}
          onPromoCodeChange={setPromoCode}
          checkoutDisabled={hasStockErrors}
          onCheckout={() => {
            if (hasStockErrors) {
              return;
            }

            console.log({
              promoCode,
              items,
              subtotal,
              discount,
            });
          }}
        />
      </div>

      <div className="mt-6 flex justify-end">
        <Button type="button" variant="outline" onClick={clearCart}>
          Очистити кошик
        </Button>
      </div>
    </main>
  );
}
