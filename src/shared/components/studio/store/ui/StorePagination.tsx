import { ChevronLeft, ChevronRight } from "lucide-react";
type Props = {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
};
export function StorePagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}: Props) {
  const firstItem = (currentPage - 1) * itemsPerPage + 1;
  const lastItem = Math.min(currentPage * itemsPerPage, totalItems);
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  return (
    <div className="flex flex-col gap-4 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      {" "}
      <p className="text-sm text-muted-foreground">
        {" "}
        Показано{" "}
        <span className="font-medium text-foreground">
          {" "}
          {firstItem}{" "}
        </span> –{" "}
        <span className="font-medium text-foreground"> {lastItem} </span> з{" "}
        <span className="font-medium text-foreground"> {totalItems} </span>{" "}
      </p>{" "}
      <div className="flex items-center gap-1">
        {" "}
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border bg-background transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
          aria-label="Попередня сторінка"
        >
          {" "}
          <ChevronLeft className="h-4 w-4" />{" "}
        </button>{" "}
        <div className="hidden items-center gap-1 sm:flex">
          {" "}
          {pages.map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={[
                "inline-flex h-9 min-w-9 items-center justify-center rounded-md px-2 text-sm font-medium transition-colors",
                page === currentPage
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted",
              ].join(" ")}
            >
              {" "}
              {page}{" "}
            </button>
          ))}{" "}
        </div>{" "}
        <span className="px-2 text-sm sm:hidden">
          {" "}
          {currentPage} / {totalPages}{" "}
        </span>{" "}
        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border bg-background transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
          aria-label="Наступна сторінка"
        >
          {" "}
          <ChevronRight className="h-4 w-4" />{" "}
        </button>{" "}
      </div>{" "}
    </div>
  );
}
