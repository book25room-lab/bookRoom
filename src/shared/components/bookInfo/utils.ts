import type { CreatedBook } from "@shared/firebase/addBook";

export function formatPrice(price: number) {
  return `${price.toLocaleString("uk-UA")} ₴`;
}

export function hasBookDiscount(book: CreatedBook) {
  return book.discountPrice > 0 && book.discountPrice < book.price;
}

export function getBookDiscountPercent(book: CreatedBook) {
  if (!hasBookDiscount(book)) {
    return 0;
  }

  return Math.round(((book.price - book.discountPrice) / book.price) * 100);
}

export function getCoverLabel(cover: CreatedBook["cover"]) {
  return cover === "hard" ? "Тверда" : "М'яка";
}

export function getIllustrationsLabel(
  illustrations: CreatedBook["illustrations"],
) {
  switch (illustrations) {
    case "black-white":
      return "Чорно-білі";

    case "colored":
      return "Кольорові";

    default:
      return "Без ілюстрацій";
  }
}

export function getLanguageLabel(language: CreatedBook["language"]) {
  switch (language) {
    case "ukrainian":
      return "Українська";

    case "english":
      return "Англійська";

    case "italian":
      return "Італійська";

    case "polish":
      return "Польська";

    case "german":
      return "Німецька";

    default:
      return language;
  }
}
