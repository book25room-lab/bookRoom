import { BookCard } from "@shared/components/bookCard/BookCard";

import type { CreatedBook } from "@shared/firebase/addBook";

interface Props {
  books: CreatedBook[];
}

export function BookInfoRelated({ books }: Props) {
  if (books.length === 0) {
    return null;
  }

  return (
    <section className="mt-10">
      <h2 className="mb-5 text-2xl font-bold">Схожі книги</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {books.map((book) => {
          const hasDiscount =
            book.discountPrice > 0 && book.discountPrice < book.price;

          return (
            <BookCard
              key={book.id}
              title={book.title}
              author={book.author}
              image={book.image}
              price={hasDiscount ? book.discountPrice : book.price}
              oldPrice={hasDiscount ? book.price : undefined}
              isRatingVisible={false}
            />
          );
        })}
      </div>
    </section>
  );
}
