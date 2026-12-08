import type { CreatedBook } from "@shared/firebase/addBook";

import { StoreCard } from "./StoreCard";
import { StorePagination } from "./StorePagination";

type Props = {
  books: CreatedBook[];
  onChanged: () => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
};

export function StoreCards({
  books,
  onChanged,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}: Props) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {books.map((book) => (
          <StoreCard key={book.id} book={book} onChanged={onChanged} />
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border bg-background shadow-sm">
        <StorePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={onPageChange}
        />
      </div>
    </>
  );
}
