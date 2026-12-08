import { Package } from "lucide-react";

import { Card, CardContent } from "@shared/ui/card";
import { Input } from "@shared/ui/input";
import { Label } from "@shared/ui/label";

interface Props {
  value: number;
  onChange: (value: number) => void;
  isEdit?: boolean;
  currentStock?: number;
}

export function BookStock({
  value,
  onChange,
  isEdit = false,
  currentStock = 0,
}: Props) {
  return (
    <Card className="rounded-3xl border-neutral-200 shadow-sm">
      <CardContent className="p-5 md:p-6">
        <div className="mb-5 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
            <Package className="h-5 w-5 text-neutral-600" />
          </div>

          <div>
            <h2 className="text-base font-semibold">Склад</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {isEdit
                ? "Вкажіть кількість нових книг, яку хочете додати на склад"
                : "Вкажіть кількість доступних книг на складі"}
            </p>
          </div>
        </div>

        {isEdit && (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-medium text-amber-900">
              Поточна кількість на складі:{" "}
              <span className="font-bold">{currentStock}</span>
            </p>

            <p className="mt-1 text-xs leading-5 text-amber-800">
              Введіть кількість книг, яку потрібно
              <strong> додати</strong> до поточного залишку. Не потрібно вводити
              загальну кількість.
            </p>
          </div>
        )}

        <div className="space-y-2">
          <Label>
            {isEdit ? "Кількість книг для додавання" : "Кількість книг"}
          </Label>

          <Input
            type="number"
            min={0}
            value={value}
            placeholder="0"
            onChange={(event) => {
              const nextValue = Number(event.target.value);

              onChange(Number.isNaN(nextValue) ? 0 : Math.max(0, nextValue));
            }}
            className="h-11 rounded-xl"
          />

          <p className="text-xs text-muted-foreground">
            {isEdit
              ? `Після збереження на складі буде: ${currentStock + value}`
              : "Якщо книги немає на складі, вкажіть 0."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
