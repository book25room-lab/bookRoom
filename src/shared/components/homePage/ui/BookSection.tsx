import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";

import type { BookSectionProps } from "../types";

import { BookCard } from "./BookCard";

export function BookSection({
  title,
  books,
  href,
  action = "Дивитися всі",
}: BookSectionProps) {
  if (books.length === 0) {
    return null;
  }

  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h2>

        <Link
          href={href}
          className="hidden items-center gap-1 text-sm font-medium transition hover:opacity-60 sm:flex"
        >
          {action}

          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {books.slice(0, 5).map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>

      <Link
        href={href}
        className="flex w-full items-center justify-center gap-1 rounded-xl border border-neutral-200 py-3 text-sm font-medium transition hover:bg-neutral-100 sm:hidden"
      >
        {action}

        <ChevronRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
