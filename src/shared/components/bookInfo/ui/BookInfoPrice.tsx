"use client";

import { Heart, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent } from "@shared/ui/card";
import { Button } from "@shared/ui/button";

import type { CreatedBook } from "@shared/firebase/addBook";

import { formatPrice, getBookDiscountPercent, hasBookDiscount } from "../utils";
import { useCart } from "@shared/components/cart/store/cartStore";

interface Props {
  book: CreatedBook;
}

export function BookInfoPrice({ book }: Props) {
  const addToCart = useCart((state) => state.addToCart);

  const discounted = hasBookDiscount(book);
  const discountPercent = getBookDiscountPercent(book);

  const isAvailable = book.stockQuantity > 0;

  const handleAddToCart = () => {
    if (!isAvailable) {
      return;
    }

    addToCart(book);

    toast.success("Книгу додано до кошика", {
      description: book.title,
      duration: 2500,
    });
  };

  return (
    <Card className="rounded-3xl border-0 shadow-sm">
      <CardContent className="p-5">
        <div className="flex flex-wrap items-end gap-3">
          <span
            className={`text-3xl font-bold ${discounted ? "text-red-600" : ""}`}
          >
            {formatPrice(discounted ? book.discountPrice : book.price)}
          </span>

          {discounted && (
            <>
              <span className="text-lg text-muted-foreground line-through">
                {formatPrice(book.price)}
              </span>

              <span className="rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-600">
                -{discountPercent}%
              </span>
            </>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            disabled={!isAvailable}
            onClick={handleAddToCart}
            className="h-12 flex-1 rounded-2xl text-base"
          >
            <ShoppingCart className="mr-2 h-4 w-4" />

            {isAvailable ? "До кошика" : "Немає в наявності"}
          </Button>

          <Button type="button" variant="outline" className="h-12 rounded-2xl">
            <Heart className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
