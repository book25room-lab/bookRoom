import type { CreatedBook } from "@shared/firebase/addBook";

import { BookCard } from "@shared/components/homePage/ui/BookCard";

interface Props {
  books: CreatedBook[];
}

export function CatalogBooks({ books }: Props) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {books.map((book) => (
        <BookCard key={book.id} book={book} showCategories />
      ))}
    </div>
  );
}
