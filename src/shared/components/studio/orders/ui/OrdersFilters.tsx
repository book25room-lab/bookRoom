import { ChevronDown } from "lucide-react";

import type { OrderStatus } from "../types";

type Props = {
  value: OrderStatus | "all";

  onChange: (value: OrderStatus | "all") => void;
};

const STATUS_OPTIONS: {
  value: OrderStatus | "all";
  label: string;
}[] = [
  {
    value: "all",
    label: "Всі статуси",
  },
  {
    value: "new",
    label: "Нове",
  },
  {
    value: "processing",
    label: "В обробці",
  },
  {
    value: "shipped",
    label: "Відправлено",
  },
  {
    value: "completed",
    label: "Виконано",
  },
  {
    value: "returned",
    label: "Повернено",
  },
  {
    value: "cancelled",
    label: "Скасовано",
  },
];

export function OrdersFilters({ value, onChange }: Props) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value as OrderStatus | "all")
        }
        className="h-10 appearance-none rounded-lg border bg-background px-3 pr-10 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/10"
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}
