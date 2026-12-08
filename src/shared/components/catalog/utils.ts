import type { CreatedBook } from "@shared/firebase/addBook";

export function getBookPrice(book: CreatedBook) {
  if (book.discountPrice > 0 && book.discountPrice < book.price) {
    return book.discountPrice;
  }

  return book.price;
}

export function hasDiscount(book: CreatedBook) {
  return book.discountPrice > 0 && book.discountPrice < book.price;
}

export function getCreatedAtTime(book: CreatedBook) {
  const createdAt = book.createdAt;

  if (!createdAt || typeof createdAt !== "object") {
    return 0;
  }

  if ("seconds" in createdAt && typeof createdAt.seconds === "number") {
    return createdAt.seconds * 1000;
  }

  return 0;
}

export function getDiscountPercent(book: CreatedBook) {
  if (!hasDiscount(book)) {
    return 0;
  }

  return Math.round(((book.price - book.discountPrice) / book.price) * 100);
}
