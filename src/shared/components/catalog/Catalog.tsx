"use client";

import { collection, getDocs } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import type { CreatedBook } from "@shared/firebase/addBook";
import { db } from "@shared/firebase/clientApp";

import { CatalogHeader } from "./ui/CatalogHeader";
import { CatalogFilters } from "./ui/CatalogFilters";
import { CatalogBooks } from "./ui/CatalogBooks";
import { CatalogPagination } from "./ui/CatalogPagination";
import { CatalogEmpty } from "./ui/CatalogEmpty";

import { matchesCategory } from "@shared/catalog/categories.mjs";

const ITEMS_PER_PAGE = 12;

export default function Catalog() {
  const searchParams = useSearchParams();

  const [books, setBooks] = useState<CreatedBook[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");

  const router = useRouter();
  const selectedGenre = searchParams?.get("genre") ?? "";
  const sort = searchParams?.get("sort") ?? "new";
  const priceTo = Number(searchParams?.get("priceTo") ?? 0) || 0;
  const [currentPage, setCurrentPage] = useState(1);

  function updateFilters(values: Record<string, string>) {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    for (const [key, value] of Object.entries(values)) {
      if (value) params.set(key, value); else params.delete(key);
    }
    setCurrentPage(1);
    router.replace(`/catalog${params.size ? `?${params}` : ""}`, { scroll: false });
  }

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const snapshot = await getDocs(collection(db, "books"));

        const fetchedBooks: CreatedBook[] = snapshot.docs.filter(document => document.data().isHidden !== true).map((bookDoc) => {
          const data = bookDoc.data();

          return {
            id: bookDoc.id,
            title: data.title ?? "",
            author: data.author ?? "",
            description: data.description ?? "",
            genres: Array.isArray(data.genres) ? data.genres : [],
            badges: Array.isArray(data.badges) ? data.badges : [],
            cover: data.cover ?? "soft",
            illustrations: data.illustrations ?? "without",
            language: data.language ?? "ukrainian",
            publishYear: data.publishYear ?? "",
            isbn: data.isbn ?? "",
            pages: Number(data.pages ?? 0),
            price: Number(data.price ?? 0),
            discountPrice: Number(data.discountPrice ?? 0),
            stockQuantity: Number(data.stockQuantity ?? 0),
            soldQuantity: Number(data.soldQuantity ?? 0),
            totalQuantity: Number(data.totalQuantity ?? 0),
            image: data.image ?? "",
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });

        setBooks(fetchedBooks);
      } catch (error) {
        console.error("Помилка при завантаженні каталогу:", error);

        setError("Не вдалося завантажити каталог.");
      } finally {
        setIsLoading(false);
      }
    };

    void fetchBooks();
  }, []);

  const filteredBooks = useMemo(() => {
    const query = search.trim().toLowerCase();

    let result = [...books];

    if (query) {
      result = result.filter(
        (book) =>
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query) ||
          book.isbn.toLowerCase().includes(query),
      );
    }

    if (selectedGenre) {
      result = result.filter((book) => matchesCategory(book.genres, selectedGenre));
    }

    if (priceTo > 0) {
      result = result.filter((book) => {
        const currentPrice = getBookPrice(book);

        return currentPrice <= priceTo;
      });
    }

    switch (sort) {
      case "bestsellers":
        result.sort((a, b) => b.soldQuantity - a.soldQuantity);
        break;

      case "sale":
        result = result
          .filter((book) => hasDiscount(book))
          .sort((a, b) => {
            const discountA = a.price - a.discountPrice;

            const discountB = b.price - b.discountPrice;

            return discountB - discountA;
          });
        break;

      case "price-asc":
        result.sort((a, b) => getBookPrice(a) - getBookPrice(b));
        break;

      case "price-desc":
        result.sort((a, b) => getBookPrice(b) - getBookPrice(a));
        break;

      case "new":
      default:
        result.sort((a, b) => getCreatedAtTime(b) - getCreatedAtTime(a));
        break;
    }

    return result;
  }, [books, search, selectedGenre, priceTo, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBooks.length / ITEMS_PER_PAGE),
  );

  const currentBooks = useMemo(() => {
    const start = (Math.min(currentPage, totalPages) - 1) * ITEMS_PER_PAGE;

    const end = start + ITEMS_PER_PAGE;

    return filteredBooks.slice(start, end);
  }, [filteredBooks, currentPage, totalPages]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleGenreChange = (genre: string) => {
    updateFilters({ genre: genre === "all" ? "" : genre });
    setCurrentPage(1);
  };

  const handleSortChange = (value: string) => {
    updateFilters({ sort: value });
    setCurrentPage(1);
  };

  const handlePriceChange = (value: number) => {
    updateFilters({ priceTo: value ? String(value) : "" });
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    updateFilters({ genre: "", priceTo: "", sort: "" });
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) {
      return;
    }

    setCurrentPage(page);
  };

  if (isLoading) {
    return (
      <main className="min-h-screen shrink-0">
        <div className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-4">
          <p className="text-sm font-medium text-muted-foreground">
            Завантаження каталогу...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen shrink-0">
        <div className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-4">
          <div className="text-center">
            <h1 className="text-xl font-semibold">
              Не вдалося завантажити каталог
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen shrink-0">
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <CatalogHeader booksCount={filteredBooks.length} />

        <CatalogFilters
          search={search}
          selectedGenre={selectedGenre}
          priceTo={priceTo}
          sort={sort}
          books={books}
          onSearchChange={handleSearchChange}
          onGenreChange={handleGenreChange}
          onPriceChange={handlePriceChange}
          onSortChange={handleSortChange}
          onClear={clearFilters}
        />

        {filteredBooks.length === 0 ? (
          <CatalogEmpty onClear={clearFilters} />
        ) : (
          <>
            <CatalogBooks books={currentBooks} />

            <CatalogPagination
              currentPage={Math.min(currentPage, totalPages)}
              totalPages={totalPages}
              totalItems={filteredBooks.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </main>
  );
}

function getBookPrice(book: CreatedBook) {
  if (book.discountPrice > 0 && book.discountPrice < book.price) {
    return book.discountPrice;
  }

  return book.price;
}

function hasDiscount(book: CreatedBook) {
  return book.discountPrice > 0 && book.discountPrice < book.price;
}

function getCreatedAtTime(book: CreatedBook) {
  const createdAt = book.createdAt;

  if (!createdAt || typeof createdAt !== "object") {
    return 0;
  }

  if ("seconds" in createdAt && typeof createdAt.seconds === "number") {
    return createdAt.seconds * 1000;
  }

  return 0;
}
