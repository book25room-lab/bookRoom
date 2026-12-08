import { SearchX } from "lucide-react";

import { Button } from "@shared/ui/button";

interface Props {
  onClear: () => void;
}

export function CatalogEmpty({ onClear }: Props) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 px-6 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100">
        <SearchX className="h-7 w-7 text-neutral-500" />
      </div>

      <h2 className="text-xl font-semibold">Книги не знайдені</h2>

      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Спробуйте змінити пошук або параметри фільтрації.
      </p>

      <Button type="button" onClick={onClear} className="mt-5 rounded-xl">
        Очистити фільтри
      </Button>
    </div>
  );
}
