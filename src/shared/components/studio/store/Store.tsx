"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";

import { db } from "@shared/firebase/clientApp";

import { LOW_STOCK_THRESHOLD, type ViewMode } from "./types";

import { StoreCards } from "./ui/StoreCards";
import { StoreHeader } from "./ui/StoreHeader";
import { StoreStats } from "./ui/StoreStats";
import { StoreTable } from "./ui/StoreTable";
import type { CreatedBook } from "@shared/firebase/addBook";

const ITEMS_PER_PAGE = 8;

export function Store() {
  const [books, setBooks] = useState<CreatedBook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [revision, setRevision] = useState(0);

  const [view, setView] = useState<ViewMode>("table");
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const snapshot = await getDocs(collection(db, "books"));

        const fetchedBooks: CreatedBook[] = snapshot.docs.map((doc) => {
          const data = doc.data();

          return {
            id: doc.id,
            isHidden: data.isHidden === true,
            title: data.title ?? "",
            author: data.author ?? "",
            description: data.description ?? "",
            genres: data.genres ?? [],
            badges: data.badges ?? [],
            cover: data.cover ?? "soft",
            illustrations: data.illustrations ?? "without",
            language: data.language ?? "ukrainian",
            publishYear: data.publishYear ?? "",
            isbn: data.isbn ?? "",
            pages: data.pages ?? 0,
            price: data.price ?? 0,
            discountPrice: data.discountPrice ?? 0,
            stockQuantity: data.stockQuantity ?? 0,
            soldQuantity: data.soldQuantity ?? 0,
            totalQuantity: data.totalQuantity ?? 0,
            image: data.image ?? "",
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });

        setBooks(fetchedBooks);
      } catch (error) {
        console.error("Помилка при завантаженні книг:", error);
        setError("Не вдалося завантажити книги.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBooks();
  }, [revision]);

  const filteredBooks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return books.filter(book =>
      (!lowStockOnly || book.stockQuantity <= LOW_STOCK_THRESHOLD) &&
      (!query || book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.isbn.toLowerCase().includes(query)),
    );
  }, [books, search, lowStockOnly]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBooks.length / ITEMS_PER_PAGE),
  );

  const currentBooks = useMemo(() => {
    const start = (Math.min(currentPage, totalPages) - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;

    return filteredBooks.slice(start, end);
  }, [currentPage, filteredBooks, totalPages]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleViewChange = (newView: ViewMode) => {
    setView(newView);
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) {
      return;
    }

    setCurrentPage(page);
  };

  if (isLoading) {
    return (
      <main className="flex min-h-full items-center justify-center bg-muted/20 p-4 md:p-6 lg:p-8">
        <div className="text-center">
          <p className="text-lg font-semibold">Завантаження книг...</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Зачекайте, будь ласка
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-full items-center justify-center bg-muted/20 p-4 md:p-6 lg:p-8">
        <div className="rounded-xl border bg-background px-6 py-8 text-center shadow-sm">
          <h2 className="text-lg font-semibold">Помилка</h2>

          <p className="mt-2 text-sm text-muted-foreground">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Спробувати ще раз
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-full bg-muted/20 p-4 md:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px]">
        <StoreHeader
          view={view}
          search={search}
          onSearchChange={handleSearchChange}
          onViewChange={handleViewChange}
        />

        <StoreStats
          books={books}
          lowStockOnly={lowStockOnly}
          onToggleLowStock={() => { setLowStockOnly(value => !value); setCurrentPage(1); }}
        />

        {lowStockOnly && <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-500/30 bg-orange-500/5 px-4 py-3">
          <p className="text-sm" role="status">Залишок до {LOW_STOCK_THRESHOLD} примірників включно · Знайдено: {filteredBooks.length}</p>
          <button type="button" className="text-sm font-medium underline underline-offset-4" onClick={() => { setLowStockOnly(false); setCurrentPage(1); }}>Показати всі книги</button>
        </div>}

        {filteredBooks.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border bg-background px-6 text-center shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <span className="text-xl">🔍</span>
            </div>

            <h2 className="text-lg font-semibold">Книгу не знайдено</h2>

            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {search
                ? `За запитом «${search}» не знайдено жодної книги. Спробуйте змінити пошуковий запит.`
                : lowStockOnly ? "Немає книг із малим залишком." : "У магазині поки немає жодної книги."}
            </p>

            {search && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Очистити пошук
              </button>
            )}
          </div>
        ) : view === "table" ? (
          <StoreTable
            books={currentBooks}
            currentPage={Math.min(currentPage, totalPages)}
            onChanged={() => setRevision(v => v + 1)}
            totalPages={totalPages}
            totalItems={filteredBooks.length}
            itemsPerPage={ITEMS_PER_PAGE}
            onPageChange={handlePageChange}
          />
        ) : (
          <StoreCards
            books={currentBooks}
            currentPage={Math.min(currentPage, totalPages)}
            onChanged={() => setRevision(v => v + 1)}
            totalPages={totalPages}
            totalItems={filteredBooks.length}
            itemsPerPage={ITEMS_PER_PAGE}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </main>
  );
}
