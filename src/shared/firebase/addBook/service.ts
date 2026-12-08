import {
  addDoc,
  deleteDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import { db } from "@shared/firebase/clientApp";

import type { CreateBookData, CreatedBook } from "./types";

export async function addBook(data: CreateBookData): Promise<CreatedBook> {
  const stockQuantity = Math.max(0, Number(data.stockQuantity) || 0);

  const bookData = {
    title: data.title,
    author: data.author,
    description: data.description,
    genres: data.genres,
    badges: data.badges,
    cover: data.cover,
    illustrations: data.illustrations,
    language: data.language,
    publishYear: data.publishYear,
    isbn: data.isbn,
    pages: data.pages,
    price: data.price,
    discountPrice: data.discountPrice === "" ? 0 : data.discountPrice,
    stockQuantity,
    soldQuantity: 0,
    isHidden: false,
    totalQuantity: stockQuantity,
    image: data.imageUrl ?? "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, "books"), bookData);

  return {
    id: docRef.id,
    ...bookData,
  } as CreatedBook;
}

export async function updateBook(
  bookId: string,
  data: Partial<CreateBookData>,
) {
  const bookRef = doc(db, "books", bookId);

  const bookSnapshot = await getDoc(bookRef);

  if (!bookSnapshot.exists()) {
    throw new Error("Книгу не знайдено");
  }

  const currentData = bookSnapshot.data();

  const updateData: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (data.title !== undefined) {
    updateData.title = data.title;
  }

  if (data.author !== undefined) {
    updateData.author = data.author;
  }

  if (data.description !== undefined) {
    updateData.description = data.description;
  }

  if (data.genres !== undefined) {
    updateData.genres = data.genres;
  }

  if (data.badges !== undefined) {
    updateData.badges = data.badges;
  }

  if (data.cover !== undefined) {
    updateData.cover = data.cover;
  }

  if (data.illustrations !== undefined) {
    updateData.illustrations = data.illustrations;
  }

  if (data.language !== undefined) {
    updateData.language = data.language;
  }

  if (data.publishYear !== undefined) {
    updateData.publishYear = data.publishYear;
  }

  if (data.isbn !== undefined) {
    updateData.isbn = data.isbn;
  }

  if (data.pages !== undefined) {
    updateData.pages = data.pages;
  }

  if (data.price !== undefined) {
    updateData.price = data.price;
  }

  if (data.discountPrice !== undefined) {
    updateData.discountPrice =
      data.discountPrice === "" ? 0 : data.discountPrice;
  }

  if (data.stockQuantity !== undefined) {
    const addedStock = Math.max(0, Number(data.stockQuantity) || 0);

    const currentStock = Math.max(0, Number(currentData.stockQuantity) || 0);

    const currentTotal = Math.max(0, Number(currentData.totalQuantity) || 0);

    updateData.stockQuantity = currentStock + addedStock;

    updateData.totalQuantity = currentTotal + addedStock;
  }

  if (data.imageUrl !== undefined) {
    updateData.image = data.imageUrl;
  }

  await updateDoc(bookRef, updateData);
}


export async function setBookHidden(bookId: string, isHidden: boolean) {
  await updateDoc(doc(db, "books", bookId), { isHidden, updatedAt: serverTimestamp() });
}

export async function deleteBook(bookId: string) {
  await deleteDoc(doc(db, "books", bookId));
}
