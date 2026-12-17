"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@shared/ui/badge";
import { Button } from "@shared/ui/button";
import type { CreatedBook } from "@shared/firebase/addBook";
import { useCart } from "@shared/components/cart/store/cartStore";

import { childrenOf, matchesCategory } from "@shared/catalog/categories.mjs";

import { formatPrice, getBookBadge, hasDiscount } from "../utils";

interface Props {
  book: CreatedBook;
  showCategories?: boolean;
}

export function BookCard({ book, showCategories = false }: Props) {
  const addToCart = useCart((state) => state.addToCart);

  const discounted = hasDiscount(book);
  const badge = getBookBadge(book);
  const categories = showCategories ? childrenOf().filter(category => matchesCategory(book.genres, category.path)) : [];

  const isOutOfStock = book.stockQuantity <= 0;

  const badgeClass =
    badge === "Новинка"
      ? "bg-blue-500 hover:bg-blue-500"
      : badge === "Бестселлер"
        ? "bg-orange-500 hover:bg-orange-500"
        : badge === "Ексклюзив"
          ? "bg-purple-500 hover:bg-purple-500"
          : "bg-red-500 hover:bg-red-500";

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error("Книги немає в наявності", {
        description: book.title,
      });

      return;
    }

    addToCart(book);

    toast.success("Книгу додано до кошика", {
      description: book.title,
      duration: 2500,
    });
  };

  return (
    <article className="group min-w-42.5 sm:min-w-0">
      <Link href={`/book/${book.id}`} className="block">
        {/* IMAGE */}
        <div className="relative mb-4 aspect-3/4 overflow-hidden rounded-2xl bg-neutral-100">
          {book.image ? (
            <Image
              src={book.image}
              alt={book.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className="object-cover transition duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-neutral-900 via-neutral-700 to-neutral-400 p-6 text-center text-sm font-bold tracking-wide text-white">
              <span>{book.title}</span>
            </div>
          )}

          {/* BADGE */}
          {badge && (
            <Badge
              className={`absolute left-2 top-2 rounded-full px-3 py-1 text-[10px] font-semibold text-white ${badgeClass}`}
            >
              {badge}
            </Badge>
          )}

          {/* OUT OF STOCK */}
          {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55">
              <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black">
                Немає в наявності
              </span>
            </div>
          )}

          {/* HOVER */}
          {!isOutOfStock && (
            <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-white/95 px-3 py-2.5 text-center text-xs font-semibold text-black opacity-0 shadow-sm transition group-hover:opacity-100">
              Переглянути книгу
            </div>
          )}
        </div>

        {categories.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5" aria-label="Основні жанри книги">
            {categories.map(category => (
              <span key={category.path} className={`rounded-lg border px-2 py-1 text-[10px] font-medium leading-snug ${categoryStyles[category.path]}`}>
                {category.label}
              </span>
            ))}
          </div>
        )}

        {/* AUTHOR */}
        <p className="mb-1 line-clamp-1 text-xs text-muted-foreground">
          {book.author}
        </p>

        {/* TITLE */}
        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5">
          {book.title}
        </h3>

        {/* PRICE */}
        <div className="mt-2 flex items-center gap-2">
          <span className={discounted ? "font-bold text-red-600" : "font-bold"}>
            {formatPrice(discounted ? book.discountPrice : book.price)}
          </span>

          {discounted && (
            <span className="text-xs text-muted-foreground line-through">
              {formatPrice(book.price)}
            </span>
          )}
        </div>
      </Link>

      <Button
        type="button"
        disabled={isOutOfStock}
        onClick={handleAddToCart}
        className="mt-4 h-10 w-full gap-2 rounded-xl"
      >
        <ShoppingCart className="h-4 w-4" />

        {isOutOfStock ? "Немає в наявності" : "Додати в кошик"}
      </Button>
    </article>
  );
}


const categoryStyles: Record<string, string> = {
  "Шкільна література": "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200",
  "Художня література": "border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-200",
  "Нонфікшн": "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  "Подарункова книга": "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200",
};
