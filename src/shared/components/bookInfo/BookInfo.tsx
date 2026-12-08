"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { useParams } from "next/navigation";

import { Badge } from "@shared/ui/badge";
import type { CreatedBook } from "@shared/firebase/addBook";
import { db } from "@shared/firebase/clientApp";

import { BookInfoImage } from "./ui/BookInfoImage";
import { BookInfoPrice } from "./ui/BookInfoPrice";
import { BookInfoDescription } from "./ui/BookInfoDescription";
import { BookInfoDetails } from "./ui/BookInfoDetails";
import { BookInfoRelated } from "./ui/BookInfoRelated";

export const BookInfo = () => {
  const params = useParams<{
    bookId: string;
  }>();

  const bookId = params?.bookId;

  const [book, setBook] = useState<CreatedBook | null>(null);

  const [relatedBooks, setRelatedBooks] = useState<CreatedBook[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useLayoutEffect(() => {
    // Reset both on navigation and when asynchronous content replaces the loader.
    // Preserve explicit links to sections within a book page.
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [bookId, isLoading]);

  useEffect(() => {
    if (!bookId) {
      return;
    }

    const fetchBook = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const bookRef = doc(db, "books", bookId);

        const snapshot = await getDoc(bookRef);

        if (!snapshot.exists() || snapshot.data().isHidden === true) {
          setBook(null);
          setRelatedBooks([]);
          setError("Книгу не знайдено.");
          return;
        }

        const data = snapshot.data();

        const currentBook: CreatedBook = {
          id: snapshot.id,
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

        setBook(currentBook);

        if (currentBook.genres.length > 0) {
          const genresToSearch = currentBook.genres.slice(0, 3);

          const snapshots = await Promise.all(
            genresToSearch.map((genre) =>
              getDocs(
                query(
                  collection(db, "books"),
                  where("genres", "array-contains", genre),
                ),
              ),
            ),
          );

          const relatedMap = new Map<string, CreatedBook>();

          snapshots.forEach((booksSnapshot) => {
            booksSnapshot.docs.forEach((relatedDoc) => {
              if (relatedDoc.data().isHidden === true || relatedDoc.id === currentBook.id) {
                return;
              }

              if (relatedMap.has(relatedDoc.id)) {
                return;
              }

              const relatedData = relatedDoc.data();

              const relatedBook: CreatedBook = {
                id: relatedDoc.id,
                title: relatedData.title ?? "",
                author: relatedData.author ?? "",
                description: relatedData.description ?? "",
                genres: Array.isArray(relatedData.genres)
                  ? relatedData.genres
                  : [],
                badges: Array.isArray(relatedData.badges)
                  ? relatedData.badges
                  : [],
                cover: relatedData.cover ?? "soft",
                illustrations: relatedData.illustrations ?? "without",
                language: relatedData.language ?? "ukrainian",
                publishYear: relatedData.publishYear ?? "",
                isbn: relatedData.isbn ?? "",
                pages: Number(relatedData.pages ?? 0),
                price: Number(relatedData.price ?? 0),
                discountPrice: Number(relatedData.discountPrice ?? 0),
                stockQuantity: Number(relatedData.stockQuantity ?? 0),
                soldQuantity: Number(relatedData.soldQuantity ?? 0),
                totalQuantity: Number(relatedData.totalQuantity ?? 0),
                image: relatedData.image ?? "",
                createdAt: relatedData.createdAt,
                updatedAt: relatedData.updatedAt,
              };

              relatedMap.set(relatedDoc.id, relatedBook);
            });
          });

          setRelatedBooks(Array.from(relatedMap.values()).slice(0, 4));
        } else {
          setRelatedBooks([]);
        }
      } catch (error) {
        console.error("Помилка при завантаженні книги:", error);

        setError("Не вдалося завантажити книгу.");
      } finally {
        setIsLoading(false);
      }
    };

    void fetchBook();
  }, [bookId]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm font-medium text-muted-foreground">
          Завантаження книги...
        </p>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="text-center">
          <p className="text-xl font-semibold">
            {error ?? "Книгу не знайдено"}
          </p>
        </div>
      </div>
    );
  }

  const primaryBadge = book.badges?.[0];

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <BookInfoImage image={book.image} title={book.title} />

          <div className="flex flex-col gap-5">
            <div>
              {primaryBadge && (
                <Badge className="mb-3 rounded-full px-3 py-1 text-xs">
                  {primaryBadge}
                </Badge>
              )}

              <h1 className="text-2xl font-bold leading-tight md:text-4xl">
                {book.title}
              </h1>

              <p className="mt-2 text-base text-muted-foreground">
                {book.author}
              </p>
            </div>

            <BookInfoPrice book={book} />

            <BookInfoDescription description={book.description} />

            <BookInfoDetails book={book} />
          </div>
        </div>

        <BookInfoRelated books={relatedBooks} />
      </div>
    </div>
  );
};
