import { Package } from "lucide-react";
import type { ViewMode } from "../types";
import { StoreSearch } from "./StoreSearch";
import { StoreViewSwitcher } from "./StoreViewSwitcher";

type Props = {
  view: ViewMode;
  search: string;
  onSearchChange: (value: string) => void;
  onViewChange: (view: ViewMode) => void;
};

export function StoreHeader({
  view,
  search,
  onSearchChange,
  onViewChange,
}: Props) {
  return (
    <div className="mb-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Package className="h-5 w-5" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Склад</h1>

            <p className="text-sm text-muted-foreground">
              Управління залишками та продажами книг
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <StoreSearch value={search} onChange={onSearchChange} />

          <StoreViewSwitcher view={view} onChange={onViewChange} />
        </div>
      </div>
    </div>
  );
}
