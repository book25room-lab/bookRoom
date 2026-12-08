export const BOOK_BADGES = ["Бестселлер", "Новинка", "Ексклюзив"] as const;

export type BookBadge = (typeof BOOK_BADGES)[number];

export type BookCover = "hard" | "soft";

export type BookIllustrations = "without" | "black-white" | "colored";

export type BookLanguage =
  | "ukrainian"
  | "english"
  | "italian"
  | "polish"
  | "german";

export interface BookFormData {
  title: string;
  author: string;
  description: string;
  genres: string[];
  badges: BookBadge[];

  cover: BookCover;
  illustrations: BookIllustrations;
  language: BookLanguage;

  publishYear: string;
  isbn: string;
  pages: number;

  price: number;
  discountPrice: number | "";

  stockQuantity: number;

  image?: File;
}
