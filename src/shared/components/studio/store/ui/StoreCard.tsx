import { LOW_STOCK_THRESHOLD } from "../types";
import { BookActions } from "./BookActions";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Eye, Pencil } from "lucide-react";

import type { CreatedBook } from "@shared/firebase/addBook";

type Props = {
  book: CreatedBook;
  onChanged: () => void;
};

const formatPrice = (price: number) => `${price.toLocaleString("uk-UA")} ₴`;

export function StoreCard({ book, onChanged }: Props) {
  const isLowStock = book.stockQuantity <= LOW_STOCK_THRESHOLD;

  return (
    <div className="group overflow-hidden rounded-xl border bg-background shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex gap-4 p-5">
        {/* Обложка */}
        <Link
          href={book.isHidden ? `/studio/editBookForm/${book.id}` : `/book/${book.id}`}
          className="relative h-[140px] w-[95px] shrink-0 overflow-hidden rounded-lg border bg-muted"
        >
          {book.image ? (
            <Image
              src={book.image}
              alt={book.title}
              fill
              sizes="95px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-primary/5 text-primary">
              <BookOpen className="h-8 w-8" />
            </div>
          )}
        </Link>

        {/* Информация */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="line-clamp-2 font-semibold leading-snug">
                {book.title}
              </h3>
              {book.isHidden && <span className="text-xs text-amber-600">Приховано з продажу</span>}

              <p className="mt-1 truncate text-sm text-muted-foreground">
                {book.author}
              </p>

              <p className="mt-2 truncate text-xs text-muted-foreground">
                ID: {book.id}
              </p>
            </div>

            {isLowStock && (
              <span className="shrink-0 rounded-full bg-red-500/10 px-2 py-1 text-xs font-medium text-red-600">
                Мало
              </span>
            )}
          </div>

          {/* Цена */}
          <div className="mt-auto pt-4">
            <p className="mb-1 text-xs text-muted-foreground">Ціна</p>

            {book.discountPrice > 0 && book.discountPrice < book.price ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(book.price)}
                </span>

                <span className="text-lg font-semibold text-green-600">
                  {formatPrice(book.discountPrice)}
                </span>
              </div>
            ) : (
              <span className="text-lg font-semibold">
                {formatPrice(book.price)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Статистика */}
      <div className="mx-5 grid grid-cols-3 divide-x rounded-lg border">
        <div className="p-3 text-center">
          <p
            className={[
              "text-lg font-semibold",
              isLowStock ? "text-red-600" : "",
            ].join(" ")}
          >
            {book.stockQuantity}
          </p>

          <p className="text-xs text-muted-foreground">На складі</p>
        </div>

        <div className="p-3 text-center">
          <p className="text-lg font-semibold">{book.soldQuantity}</p>

          <p className="text-xs text-muted-foreground">Продано</p>
        </div>

        <div className="p-3 text-center">
          <p className="text-lg font-semibold">{book.totalQuantity}</p>

          <p className="text-xs text-muted-foreground">Всього</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2 p-5">
{!book.isHidden && (
        <Link
          href={book.isHidden ? `/studio/editBookForm/${book.id}` : `/book/${book.id}`}
          className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-md border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
        >
          <Eye className="h-4 w-4" />
          Перегляд
        </Link>
)}

        <Link
          href={`/studio/editBookForm/${book.id}`}
          className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Pencil className="h-4 w-4" />
          Редагувати
        </Link>
        <BookActions book={book} onChanged={onChanged} />
      </div>
    </div>
  );
}
