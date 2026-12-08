interface Props {
  booksCount: number;
}

export function CatalogHeader({ booksCount }: Props) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Каталог книг
      </h1>

      <p className="mt-2 text-sm text-muted-foreground sm:text-base">
        Обирайте книги, знаходьте нових авторів та відкривайте цікаві історії.
      </p>

      <p className="mt-3 text-sm font-medium">Знайдено: {booksCount}</p>
    </div>
  );
}
