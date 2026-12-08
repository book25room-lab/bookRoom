import { LayoutGrid, Table2 } from "lucide-react";
import type { ViewMode } from "../types";
type Props = { view: ViewMode; onChange: (view: ViewMode) => void };
export function StoreViewSwitcher({ view, onChange }: Props) {
  return (
    <div className="inline-flex w-fit items-center rounded-lg border bg-background p-1 shadow-sm">
      {" "}
      <button
        type="button"
        onClick={() => onChange("cards")}
        className={[
          "inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors",
          view === "cards"
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        ].join(" ")}
      >
        {" "}
        <LayoutGrid className="h-4 w-4" /> Картки{" "}
      </button>{" "}
      <button
        type="button"
        onClick={() => onChange("table")}
        className={[
          "inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors",
          view === "table"
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        ].join(" ")}
      >
        {" "}
        <Table2 className="h-4 w-4" /> Таблиця{" "}
      </button>{" "}
    </div>
  );
}
