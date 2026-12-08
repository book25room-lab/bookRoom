"use client";

import { collection, getDocs } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";

import { db } from "@shared/firebase/clientApp";
import type { CreatedBook } from "@shared/firebase/addBook";

import { HomeCategories } from "./ui/HomeCategories";
import { HomeHero } from "./ui/HomeHero";
import { HomeQuickCategories } from "./ui/HomeQuickCategories";
import { BookSection } from "./ui/BookSection";
import { HomePromo } from "./ui/HomePromo";
import { HomeNewsletter } from "./ui/HomeNewsletter";
import { HomeFooter } from "./ui/HomeFooter";

const BOOKS_PER_SECTION = 5;
const MAX_CATEGORIES = 8;

export default function HomePage() {
  const [books, setBooks] = useState<CreatedBook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const snapshot = await getDocs(collection(db, "books"));

        const fetchedBooks: CreatedBook[] = snapshot.docs.filter(document => document.data().isHidden !== true).map((doc) => {
          const data = doc.data();

          return {
            id: doc.id,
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
        console.error("Помилка при завантаженні книг:", error);

        setError("Не вдалося завантажити книги.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBooks();
  }, []);

  const newBooks = useMemo(() => {
    return [...books]
      .sort((a, b) => getCreatedAtTime(b) - getCreatedAtTime(a))
      .slice(0, BOOKS_PER_SECTION);
  }, [books]);

  const popularBooks = useMemo(() => {
    return [...books]
      .sort((a, b) => b.soldQuantity - a.soldQuantity)
      .slice(0, BOOKS_PER_SECTION);
  }, [books]);

  const saleBooks = useMemo(() => {
    return [...books]
      .filter(
        (book) => book.discountPrice > 0 && book.discountPrice < book.price,
      )
      .sort((a, b) => b.price - b.discountPrice - (a.price - a.discountPrice))
      .slice(0, BOOKS_PER_SECTION);
  }, [books]);

  const categories = useMemo(() => {
    const categorySet = new Set<string>();

    books.forEach((book) => {
      book.genres?.forEach((genre) => {
        categorySet.add(genre);
      });
    });

    return Array.from(categorySet).slice(0, MAX_CATEGORIES);
  }, [books]);

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm font-medium text-muted-foreground">
          Завантаження книг...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="text-center">
          <p className="text-xl font-semibold">Не вдалося завантажити книги</p>

          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <HomeCategories categories={categories} />

        <HomeHero />

        <HomeQuickCategories />

        <BookSection
          title="Новинки"
          books={newBooks}
          href="/catalog?sort=new"
        />

        <div className="py-14 sm:py-20">
          <BookSection
            title="Бестселери"
            books={popularBooks}
            href="/catalog?sort=bestsellers"
          />
        </div>

        <HomePromo />

        <div className="pb-14 sm:pb-20">
          <BookSection
            title="Акції"
            books={saleBooks}
            action="Усі акції"
            href="/catalog?sort=sale"
          />
        </div>

        {books.length === 0 && (
          <section className="mb-14 rounded-[2rem] border border-neutral-200 px-6 py-16 text-center sm:mb-20">
            <h2 className="text-xl font-semibold">Поки немає книг</h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Нові книги зʼявляться тут після додавання до магазину.
            </p>
          </section>
        )}

        <HomeNewsletter />
      </div>

      <HomeFooter />
    </main>
  );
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
