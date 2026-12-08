import { Card, CardContent } from "@shared/ui/card";
import { Separator } from "@shared/ui/separator";

import type { CreatedBook } from "@shared/firebase/addBook";

import {
  getCoverLabel,
  getIllustrationsLabel,
  getLanguageLabel,
} from "../utils";

interface Props {
  book: CreatedBook;
}

export function BookInfoDetails({ book }: Props) {
  const details = [
    {
      label: "Мова",
      value: getLanguageLabel(book.language),
    },
    {
      label: "Кількість сторінок",
      value: String(book.pages),
    },
    {
      label: "Рік видання",
      value: book.publishYear,
    },
    {
      label: "Обкладинка",
      value: getCoverLabel(book.cover),
    },
    {
      label: "Ілюстрації",
      value: getIllustrationsLabel(book.illustrations),
    },
    {
      label: "ISBN",
      value: book.isbn,
    },
  ];

  return (
    <Card className="rounded-3xl border-0 shadow-sm">
      <CardContent className="p-5">
        <h2 className="text-lg font-semibold">Характеристики</h2>

        <div className="mt-4 space-y-4">
          {details.map((item, index) => (
            <div key={item.label}>
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm text-muted-foreground">
                  {item.label}
                </span>

                <span className="text-right font-medium">{item.value}</span>
              </div>

              {index < details.length - 1 && <Separator className="mt-4" />}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
