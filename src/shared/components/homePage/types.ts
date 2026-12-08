import type { CreatedBook } from "@shared/firebase/addBook";

export type HomeCategory = {
  name: string;
  href: string;
};

export type QuickCategory = {
  title: string;
  subtitle: string;
  href: string;
};

export type BookSectionProps = {
  title: string;
  books: CreatedBook[];
  href: string;
  action?: string;
};
