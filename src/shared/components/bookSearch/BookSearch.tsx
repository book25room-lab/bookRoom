"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";

import { Input } from "@shared/ui/input";
import type { CreatedBook } from "@shared/firebase/addBook";
import { searchBooks } from "@shared/firebase/books/searchBooks";

const formatPrice = (price: number) => `${price.toLocaleString("uk-UA")} ₴`;

function getBookPrice(book: CreatedBook) {
  const hasDiscount = book.discountPrice > 0 && book.discountPrice < book.price;

  return hasDiscount ? book.discountPrice : book.price;
}

export function BookSearch() {
  const router = useRouter();

  const containerRef = useRef<HTMLDivElement>(null);

  const [search, setSearch] = useState("");

  const [books, setBooks] = useState<CreatedBook[]>([]);

  const [isLoading, setIsLoading] = useState(false);

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const normalizedSearch = search.trim();

    if (normalizedSearch.length < 2) {
      setBooks([]);
      setIsLoading(false);

      return;
    }

    let cancelled = false;

    const timeout = setTimeout(async () => {
      try {
        setIsLoading(true);

        const result = await searchBooks(normalizedSearch);

        if (cancelled) {
          return;
        }

        setBooks(result);
        setIsOpen(true);
      } catch (error) {
        console.error("Failed to search books:", error);

        if (!cancelled) {
          setBooks([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [search]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleBookClick = (bookId: string) => {
    setIsOpen(false);
    setSearch("");

    router.push(`/book/${bookId}`);
  };

  const showDropdown = isOpen && search.trim().length >= 2;

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        {isLoading ? (
          <Loader2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-neutral-400" />
        ) : (
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        )}

        <Input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);

            setIsOpen(true);
          }}
          onFocus={() => {
            if (search.trim().length >= 2) {
              setIsOpen(true);
            }
          }}
          placeholder="Знайти книгу або автора..."
          autoComplete="off"
          className="h-10 rounded-xl border-neutral-200 bg-neutral-50 pl-10"
        />
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border bg-background shadow-xl">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Пошук...
            </div>
          ) : books.length > 0 ? (
            <div className="max-h-[420px] overflow-y-auto p-2">
              {books.map((book) => {
                const price = getBookPrice(book);

                const discounted =
                  book.discountPrice > 0 && book.discountPrice < book.price;

                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => handleBookClick(book.id)}
                    className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-muted"
                  >
                    {/* COVER */}
                    <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {book.image ? (
                        <Image
                          src={book.image}
                          alt={book.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-neutral-800 px-1 text-center text-[7px] font-semibold text-white">
                          {book.title}
                        </div>
                      )}
                    </div>

                    {/* INFO */}
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-semibold">
                        {book.title}
                      </p>

                      <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                        {book.author}
                      </p>

                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className={
                            discounted
                              ? "text-sm font-semibold text-red-600"
                              : "text-sm font-semibold"
                          }
                        >
                          {formatPrice(price)}
                        </span>

                        {discounted && (
                          <span className="text-xs text-muted-foreground line-through">
                            {formatPrice(book.price)}
                          </span>
                        )}
                      </div>
                    </div>

                    {book.stockQuantity <= 0 && (
                      <span className="shrink-0 rounded-full bg-red-500/10 px-2 py-1 text-[10px] font-medium text-red-600">
                        Немає
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="px-4 py-8 text-center">
              <Search className="mx-auto mb-2 h-5 w-5 text-muted-foreground" />

              <p className="text-sm font-medium">Нічого не знайдено</p>

              <p className="mt-1 text-xs text-muted-foreground">
                Спробуйте змінити пошуковий запит
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
