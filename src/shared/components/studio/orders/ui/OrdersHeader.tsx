import { ClipboardList } from "lucide-react";

import type { OrderStatus } from "../types";

import { OrdersFilters } from "./OrdersFilters";
import { OrdersSearch } from "./OrdersSearch";

type Props = {
  search: string;
  status: OrderStatus | "all";
  onSearchChange: (value: string) => void;
  onStatusChange: (value: OrderStatus | "all") => void;
};

export function OrdersHeader({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: Props) {
  return (
    <div className="mb-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ClipboardList className="h-5 w-5" />
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Замовлення</h1>

          <p className="text-sm text-muted-foreground">
            Управління замовленнями клієнтів
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <OrdersSearch value={search} onChange={onSearchChange} />

        <OrdersFilters value={status} onChange={onStatusChange} />
      </div>
    </div>
  );
}
