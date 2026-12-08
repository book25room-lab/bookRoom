import { Check } from "lucide-react";

import { Card, CardContent } from "@shared/ui/card";

import { GENRES } from "../constants";

interface Props {
  value: string[];
  onToggle: (genre: string) => void;
}

export function BookGenres({ value, onToggle }: Props) {
  return (
    <Card className="rounded-3xl border-neutral-200 shadow-sm">
      <CardContent className="p-5 md:p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold">Жанри</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Оберіть один або декілька жанрів
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {GENRES.map((genre) => {
            const selected = value.includes(genre);

            return (
              <button
                key={genre}
                type="button"
                onClick={() => onToggle(genre)}
                className={[
                  "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition",
                  selected
                    ? "border-black bg-black text-white hover:bg-neutral-800"
                    : "border-neutral-200 bg-neutral-100 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-200",
                ].join(" ")}
              >
                {selected && <Check className="h-3.5 w-3.5" />}

                {genre}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
