import { LOW_STOCK_THRESHOLD } from "../types";
import { BookActions } from "./BookActions";
import Link from "next/link";
import { BookOpen, Eye, Pencil } from "lucide-react";

import type { CreatedBook } from "@shared/firebase/addBook";

type Props = {
  book: CreatedBook;
  onChanged: () => void;
};

const formatPrice = (price: number) => `${price.toLocaleString("uk-UA")} ₴`;

export function StoreTableRow({ book, onChanged }: Props) {
  const isLowStock = book.stockQuantity <= LOW_STOCK_THRESHOLD;

  const discountPercent =
    book.discountPrice > 0 && book.price > 0
      ? Math.round(((book.price - book.discountPrice) / book.price) * 100)
      : 0;

  return (
    <tr className="border-b last:border-0 transition-colors hover:bg-muted/30">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BookOpen className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <p className="max-w-[280px] truncate font-medium">{book.title}</p>
            {book.isHidden && <span className="text-xs text-amber-600">Приховано з продажу</span>}

            <p className="text-xs text-muted-foreground">ID: {book.id}</p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <span
          className={
            book.discountPrice > 0
              ? "text-sm text-muted-foreground line-through"
              : "font-medium"
          }
        >
          {formatPrice(book.price)}
        </span>
      </td>

      <td className="px-5 py-4">
        {book.discountPrice > 0 ? (
          <div className="flex items-center gap-2">
            <span className="font-semibold text-green-600">
              {formatPrice(book.discountPrice)}
            </span>

            <span className="rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-600">
              -{discountPercent}%
            </span>
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">Без знижки</span>
        )}
      </td>

      <td className="px-5 py-4 text-center">
        <span
          className={[
            "inline-flex min-w-12 items-center justify-center rounded-full px-2.5 py-1 text-xs font-semibold",
            isLowStock
              ? "bg-red-500/10 text-red-600"
              : "bg-green-500/10 text-green-600",
          ].join(" ")}
        >
          {book.stockQuantity}
        </span>
      </td>

      <td className="px-5 py-4 text-center">
        <span className="font-medium">{book.soldQuantity}</span>
      </td>

      <td className="px-5 py-4 text-center">
        <span className="font-medium">{book.totalQuantity}</span>
      </td>

      <td className="px-5 py-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
{!book.isHidden && (
          <Link
            href={book.isHidden ? `/studio/editBookForm/${book.id}` : `/book/${book.id}`}
            className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
          >
            <Eye className="h-4 w-4" />

            <span className="hidden xl:inline">Перегляд</span>
          </Link>
)}

          <Link
            href={`/studio/editBookForm/${book.id}`}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Pencil className="h-4 w-4" />

            <span className="hidden xl:inline">Редагувати</span>
          </Link>
          <BookActions book={book} onChanged={onChanged} />
        </div>
      </td>
    </tr>
  );
}
