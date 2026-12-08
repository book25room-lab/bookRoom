"use client";

import { usePathname } from "next/navigation";

export function BookFormHeader() {
  const pathname = usePathname();

  const isEditPage = pathname?.includes("/studio/editBookForm/") ?? false;

  if (isEditPage) {
    return (
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Редагувати книгу
        </h1>

        <p className="mt-2 text-sm text-muted-foreground md:text-base">
          Змініть інформацію про книгу та збережіть оновлені дані.
        </p>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
        Додати книгу
      </h1>

      <p className="mt-2 text-sm text-muted-foreground md:text-base">
        Заповніть інформацію про книгу, щоб додати її до магазину.
      </p>
    </div>
  );
}
