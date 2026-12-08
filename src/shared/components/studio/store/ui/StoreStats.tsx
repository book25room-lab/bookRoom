import { AlertTriangle, BookOpen, Package, TrendingUp } from "lucide-react";

import { LOW_STOCK_THRESHOLD } from "../types";

type Book = {
  stockQuantity: number;
  soldQuantity: number;
};

type Props = {
  books: Book[];
  lowStockOnly: boolean;
  onToggleLowStock: () => void;
};

export function StoreStats({ books, lowStockOnly, onToggleLowStock }: Props) {
  const totalStock = books.reduce((sum, book) => sum + book.stockQuantity, 0);

  const totalSold = books.reduce((sum, book) => sum + book.soldQuantity, 0);

  const lowStock = books.filter((book) => book.stockQuantity <= LOW_STOCK_THRESHOLD).length;

  const stats = [
    {
      label: "В асортименті",
      value: books.length,
      description: "Найменувань книг",
      icon: BookOpen,
      iconClass: "bg-blue-500/10 text-blue-600",
    },
    {
      label: "На складі",
      value: totalStock,
      description: "Примірників",
      icon: Package,
      iconClass: "bg-green-500/10 text-green-600",
    },
    {
      label: "Продано",
      value: totalSold,
      description: "Всього примірників",
      icon: TrendingUp,
      iconClass: "bg-purple-500/10 text-purple-600",
    },
    {
      label: "Увага",
      value: lowStock,
      description: "Книг закінчується",
      icon: AlertTriangle,
      iconClass: "bg-orange-500/10 text-orange-600",
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const interactive = stat.icon === AlertTriangle;
        const Container = interactive ? "button" : "div";

        return (
          <Container
            key={stat.label}
            type={interactive ? "button" : undefined}
            onClick={interactive ? onToggleLowStock : undefined}
            aria-pressed={interactive ? lowStockOnly : undefined}
            aria-label={interactive ? `Книг закінчується: ${lowStock}. Показати книги із залишком до ${LOW_STOCK_THRESHOLD} включно` : undefined}
            className={[
              "rounded-xl border bg-background p-5 text-left shadow-sm",
              interactive ? "cursor-pointer transition-colors hover:border-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500" : "",
              interactive && lowStockOnly ? "border-orange-500 bg-orange-500/10 ring-1 ring-orange-500" : "",
            ].join(" ")}
          >
            <div className="mb-3 flex items-center justify-between">
              <div
                className={[
                  "flex h-9 w-9 items-center justify-center rounded-lg",
                  stat.iconClass,
                ].join(" ")}
              >
                <Icon className="h-4 w-4" />
              </div>

              <span className="text-xs text-muted-foreground">
                {stat.label}
              </span>
            </div>

            <p className="text-2xl font-semibold">{stat.value}</p>

            <p className="mt-1 text-sm text-muted-foreground">
              {stat.description}
            </p>
          </Container>
        );
      })}
    </div>
  );
}
