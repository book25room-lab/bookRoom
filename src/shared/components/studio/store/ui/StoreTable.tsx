import type { CreatedBook } from "@shared/firebase/addBook";

import { StorePagination } from "./StorePagination";
import { StoreTableRow } from "./StoreTableRow";

type Props = {
  books: CreatedBook[];
  onChanged: () => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
};

export function StoreTable({
  books,
  onChanged,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}: Props) {
  return (
    <div className="overflow-hidden rounded-xl border bg-background shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] border-collapse">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Книга
              </th>

              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Ціна
              </th>

              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Знижка
              </th>

              <th className="px-5 py-4 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                На складі
              </th>

              <th className="px-5 py-4 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Продано
              </th>

              <th className="px-5 py-4 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Всього Було Примірників
              </th>

              <th className="px-5 py-4 text-right text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Дії
              </th>
            </tr>
          </thead>

          <tbody>
            {books.map((book) => (
              <StoreTableRow key={book.id} book={book} onChanged={onChanged} />
            ))}
          </tbody>
        </table>
      </div>

      <StorePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={onPageChange}
      />
    </div>
  );
}
