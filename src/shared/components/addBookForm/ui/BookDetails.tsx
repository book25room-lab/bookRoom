import { Card, CardContent } from "@shared/ui/card";
import { Input } from "@shared/ui/input";
import { Label } from "@shared/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@shared/ui/select";

import {
  COVER_OPTIONS,
  ILLUSTRATION_OPTIONS,
  LANGUAGE_OPTIONS,
} from "../constants";

import type { BookCover, BookIllustrations, BookLanguage } from "../types";

interface Props {
  cover: BookCover;
  illustrations: BookIllustrations;
  language: BookLanguage;
  publishYear: string;
  isbn: string;
  pages: number;
  price: number;
  discountPrice: number | "";

  onCoverChange: (value: BookCover) => void;
  onIllustrationsChange: (value: BookIllustrations) => void;
  onLanguageChange: (value: BookLanguage) => void;
  onPublishYearChange: (value: string) => void;
  onIsbnChange: (value: string) => void;
  onPagesChange: (value: number) => void;
  onPriceChange: (value: number) => void;
  onDiscountPriceChange: (value: number | "") => void;
}

export function BookDetails({
  cover,
  illustrations,
  language,
  publishYear,
  isbn,
  pages,
  price,
  discountPrice,
  onCoverChange,
  onIllustrationsChange,
  onLanguageChange,
  onPublishYearChange,
  onIsbnChange,
  onPagesChange,
  onPriceChange,
  onDiscountPriceChange,
}: Props) {
  return (
    <Card className="rounded-3xl border-neutral-200 shadow-sm">
      <CardContent className="p-5 md:p-6">
        <div className="mb-6">
          <h2 className="text-base font-semibold">Деталі книги</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Додаткова інформація про видання та ціну
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Обкладинка</Label>

            <Select
              value={cover}
              onValueChange={(value) => onCoverChange(value as BookCover)}
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                {COVER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Рік видавництва</Label>

            <Input
              value={publishYear}
              placeholder="2025"
              inputMode="numeric"
              onChange={(event) => onPublishYearChange(event.target.value)}
              className="h-11 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label>Ілюстрації</Label>

            <Select
              value={illustrations}
              onValueChange={(value) =>
                onIllustrationsChange(value as BookIllustrations)
              }
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                {ILLUSTRATION_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Мова</Label>

            <Select
              value={language}
              onValueChange={(value) => onLanguageChange(value as BookLanguage)}
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                {LANGUAGE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>ISBN</Label>

            <Input
              value={isbn}
              placeholder="978-1234567890"
              onChange={(event) => onIsbnChange(event.target.value)}
              className="h-11 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label>Кількість сторінок</Label>

            <Input
              type="number"
              min={1}
              value={pages}
              placeholder="320"
              onChange={(event) => onPagesChange(Number(event.target.value))}
              className="h-11 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label>Ціна</Label>

            <div className="relative">
              <Input
                type="number"
                min={0}
                value={price}
                placeholder="499"
                onChange={(event) => onPriceChange(Number(event.target.value))}
                className="h-11 rounded-xl pr-12"
              />

              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                ₴
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>
              Акційна ціна
              <span className="ml-1 font-normal text-muted-foreground">
                (необов`язково)
              </span>
            </Label>

            <div className="relative">
              <Input
                type="number"
                min={0}
                value={discountPrice}
                placeholder="399"
                onChange={(event) =>
                  onDiscountPriceChange(
                    event.target.value === "" ? "" : Number(event.target.value),
                  )
                }
                className="h-11 rounded-xl pr-12"
              />

              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                ₴
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
