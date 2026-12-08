import { Search, X } from "lucide-react";

import { Button } from "@shared/ui/button";
import { Input } from "@shared/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@shared/ui/select";

interface Props {
  search: string;
  selectedGenre: string;
  priceTo: number;
  sort: string;
  genres: string[];
  onSearchChange: (value: string) => void;
  onGenreChange: (value: string) => void;
  onPriceChange: (value: number) => void;
  onSortChange: (value: string) => void;
  onClear: () => void;
}

const FIELD_HEIGHT = "h-11";

export function CatalogFilters({
  search,
  selectedGenre,
  priceTo,
  sort,
  genres,
  onSearchChange,
  onGenreChange,
  onPriceChange,
  onSortChange,
  onClear,
}: Props) {
  const hasFilters =
    Boolean(search) || Boolean(selectedGenre) || priceTo > 0 || sort !== "new";

  return (
    <div className="mb-8 rounded-2xl border border-neutral-200 bg-background p-4">
      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        {/* SEARCH */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Пошук книги або автора..."
            className={`${FIELD_HEIGHT} w-full rounded-xl pl-9`}
          />
        </div>

        {/* GENRE */}
        <Select value={selectedGenre} onValueChange={onGenreChange}>
          <SelectTrigger className={`${FIELD_HEIGHT} w-full rounded-xl`}>
            <SelectValue placeholder="Жанр" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">Всі жанри</SelectItem>

            {genres.map((genre) => (
              <SelectItem key={genre} value={genre}>
                {genre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* PRICE */}
        <Select
          value={String(priceTo)}
          onValueChange={(value) => onPriceChange(Number(value))}
        >
          <SelectTrigger className={`${FIELD_HEIGHT} w-full rounded-xl`}>
            <SelectValue placeholder="Ціна" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="0">Будь-яка ціна</SelectItem>

            <SelectItem value="300">До 300 ₴</SelectItem>

            <SelectItem value="500">До 500 ₴</SelectItem>

            <SelectItem value="1000">До 1000 ₴</SelectItem>
          </SelectContent>
        </Select>

        {/* SORT */}
        <Select value={sort} onValueChange={onSortChange}>
          <SelectTrigger className={`${FIELD_HEIGHT} w-full rounded-xl`}>
            <SelectValue placeholder="Сортування" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="new">Новинки</SelectItem>

            <SelectItem value="bestsellers">Бестселери</SelectItem>

            <SelectItem value="sale">Акції</SelectItem>

            <SelectItem value="price-asc">Від дешевих до дорогих</SelectItem>

            <SelectItem value="price-desc">Від дорогих до дешевих</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* ACTION ROW
          Высота всегда зарезервирована,
          поэтому появление кнопки не меняет
          размер блока фильтров.
      */}
      <div className="mt-3 flex h-9 items-center justify-end">
        <Button
          type="button"
          variant="ghost"
          onClick={onClear}
          className={`gap-2 transition-opacity ${
            hasFilters
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <X className="h-4 w-4" />
          Очистити фільтри
        </Button>
      </div>
    </div>
  );
}
