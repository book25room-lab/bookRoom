"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { usePathname } from "next/navigation";

import { Button } from "@shared/ui/button";
import { addBook, updateBook } from "@shared/firebase/addBook";
import { db } from "@shared/firebase/clientApp";

import { DEFAULT_FORM } from "./constants";

import type { BookBadge, BookFormData } from "./types";

import { BookImageUpload } from "./ui/BookImageUpload";
import { BookMainInfo } from "./ui/BookMainInfo";
import { BookGenres } from "./ui/BookGenres";
import { BookBadges } from "./ui/BookBadges";
import { BookDetails } from "./ui/BookDetails";
import { BookStock } from "./ui/BookStock";
import { BookFormHeader } from "./ui/BookFormHeader";

export function AddBookForm() {
  const pathname = usePathname();

  const isEditPage = pathname?.includes("/studio/editBookForm/") ?? false;

  const bookId = isEditPage
    ? (pathname?.split("/").filter(Boolean).pop() ?? null)
    : null;

  const [form, setForm] = useState<BookFormData>(DEFAULT_FORM);

  const [isLoading, setIsLoading] = useState(isEditPage);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [preview, setPreview] = useState<string | null>(null);

  const [imageRemoved, setImageRemoved] = useState(false);

  const [currentStock, setCurrentStock] = useState(0);

  const updateField = <K extends keyof BookFormData>(
    field: K,
    value: BookFormData[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleGenre = (genre: string) => {
    setForm((prev) => ({
      ...prev,
      genres: prev.genres.includes(genre)
        ? prev.genres.filter((item) => item !== genre)
        : [...prev.genres, genre],
    }));
  };

  const toggleBadge = (badge: BookBadge) => {
    setForm((prev) => ({
      ...prev,
      badges: prev.badges.includes(badge)
        ? prev.badges.filter((item) => item !== badge)
        : [...prev.badges, badge],
    }));
  };

  const handleImage = (file?: File) => {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      return;
    }

    setForm((prev) => ({
      ...prev,
      image: file,
    }));

    setImageRemoved(false);

    setPreview((currentPreview) => {
      if (currentPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(currentPreview);
      }

      return URL.createObjectURL(file);
    });
  };

  const removeImage = () => {
    setForm((prev) => ({
      ...prev,
      image: undefined,
    }));

    setImageRemoved(true);

    setPreview((currentPreview) => {
      if (currentPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(currentPreview);
      }

      return null;
    });
  };

  useEffect(() => {
    if (!isEditPage || !bookId) {
      setIsLoading(false);
      return;
    }

    const fetchBook = async () => {
      try {
        setIsLoading(true);

        const bookRef = doc(db, "books", bookId);

        const snapshot = await getDoc(bookRef);

        if (!snapshot.exists()) {
          throw new Error("Книгу не знайдено");
        }

        const data = snapshot.data();

        const stock = Number(data.stockQuantity ?? 0);

        setCurrentStock(stock);

        setForm({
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

          stockQuantity: 0,

          image: undefined,
        });

        setPreview(data.image ?? null);
        setImageRemoved(false);
      } catch (error) {
        console.error("Помилка при завантаженні книги:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBook();
  }, [isEditPage, bookId]);

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      let imageUrl: string | undefined;

      if (form.image) {
        const formData = new FormData();

        formData.append("file", form.image);

        const response = await fetch("/api/upload/book", {
          method: "POST",
          body: formData,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Не вдалося завантажити зображення");
        }

        imageUrl = result.url;
      }

      if (isEditPage && bookId) {
        const addedStock = Math.max(0, Number(form.stockQuantity) || 0);

        await updateBook(bookId, {
          title: form.title,
          author: form.author,
          description: form.description,
          genres: form.genres,
          badges: form.badges,
          cover: form.cover,
          illustrations: form.illustrations,
          language: form.language,
          publishYear: form.publishYear,
          isbn: form.isbn,
          pages: form.pages,
          price: form.price,
          discountPrice: form.discountPrice,

          stockQuantity: addedStock,

          ...(imageUrl !== undefined && {
            imageUrl,
          }),

          ...(imageRemoved && {
            imageUrl: "",
          }),
        });

        setCurrentStock((prev) => prev + addedStock);

        setForm((prev) => ({
          ...prev,
          stockQuantity: 0,
        }));

        setImageRemoved(false);

        console.log("Книгу успішно оновлено");
      } else {
        await addBook({
          title: form.title,
          author: form.author,
          description: form.description,
          genres: form.genres,
          badges: form.badges,
          cover: form.cover,
          illustrations: form.illustrations,
          language: form.language,
          publishYear: form.publishYear,
          isbn: form.isbn,
          pages: form.pages,
          price: form.price,
          discountPrice: form.discountPrice,
          stockQuantity: form.stockQuantity,
          imageUrl: imageUrl ?? "",
        });

        console.log("Книгу успішно створено");

        setForm(DEFAULT_FORM);
        setPreview(null);
        setImageRemoved(false);
        setCurrentStock(0);
      }
    } catch (error) {
      console.error(
        isEditPage
          ? "Помилка при оновленні книги:"
          : "Помилка при створенні книги:",
        error,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <p className="text-lg font-semibold">Завантаження книги...</p>
      </div>
    );
  }

  if (isSubmitting) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <p className="text-lg font-semibold">
          {isEditPage ? "Збереження змін..." : "Створення книги..."}
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-full px-4 py-6 md:px-6 md:py-8">
      <div className="mx-auto w-full max-w-4xl">
        <BookFormHeader />

        <div className="space-y-5">
          <BookImageUpload
            preview={preview}
            onChange={handleImage}
            onRemove={removeImage}
          />

          <BookMainInfo
            title={form.title}
            author={form.author}
            description={form.description}
            onTitleChange={(value) => updateField("title", value)}
            onAuthorChange={(value) => updateField("author", value)}
            onDescriptionChange={(value) => updateField("description", value)}
          />

          <BookGenres value={form.genres} onToggle={toggleGenre} />

          <BookBadges value={form.badges} onToggle={toggleBadge} />

          <BookDetails
            cover={form.cover}
            illustrations={form.illustrations}
            language={form.language}
            publishYear={form.publishYear}
            isbn={form.isbn}
            pages={form.pages}
            price={form.price}
            discountPrice={form.discountPrice}
            onCoverChange={(value) => updateField("cover", value)}
            onIllustrationsChange={(value) =>
              updateField("illustrations", value)
            }
            onLanguageChange={(value) => updateField("language", value)}
            onPublishYearChange={(value) => updateField("publishYear", value)}
            onIsbnChange={(value) => updateField("isbn", value)}
            onPagesChange={(value) => updateField("pages", value)}
            onPriceChange={(value) => updateField("price", value)}
            onDiscountPriceChange={(value) =>
              updateField("discountPrice", value)
            }
          />

          <BookStock
            value={form.stockQuantity}
            onChange={(value) => updateField("stockQuantity", value)}
            isEdit={isEditPage}
            currentStock={currentStock}
          />

          <div className="pt-2">
            <Button
              type="button"
              onClick={handleSubmit}
              className="h-14 w-full rounded-2xl text-base font-semibold shadow-sm md:text-lg"
            >
              {isEditPage ? "Зберегти зміни" : "Створити книгу"}
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
