import type { CreatedBook } from "@shared/firebase/addBook";

export function formatPrice(price: number) {
  return `${price.toLocaleString("uk-UA")} ₴`;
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

export function hasDiscount(book: CreatedBook) {
  return book.discountPrice > 0 && book.discountPrice < book.price;
}

export function getDiscountPercent(book: CreatedBook) {
  if (!hasDiscount(book)) {
    return 0;
  }

  return Math.round(((book.price - book.discountPrice) / book.price) * 100);
}

export function getBookBadge(book: CreatedBook) {
  if (book.badges?.length > 0) {
    return book.badges[0];
  }

  if (hasDiscount(book)) {
    return "Акція";
  }

  return null;
}
