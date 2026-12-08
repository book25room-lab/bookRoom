import type { Order, OrderStatus } from "../types";

import { OrderDetailsDialog } from "./OrderDetailsDialog";
import { OrdersPagination } from "./OrdersPagination";
import { OrdersTableRow } from "./OrdersTableRow";

type Props = {
  orders: Order[];

  currentPage: number;
  totalPages: number;

  totalItems: number;
  itemsPerPage: number;

  selectedOrder: Order | null;

  onPageChange: (page: number) => void;

  onStatusChange: (orderId: string, status: OrderStatus) => void;

  onOpenDetails: (order: Order) => void;

  onCloseDetails: () => void;
};

export function OrdersTable({
  orders,

  currentPage,
  totalPages,

  totalItems,
  itemsPerPage,

  selectedOrder,

  onPageChange,
  onStatusChange,

  onOpenDetails,
  onCloseDetails,
}: Props) {
  return (
    <div className="overflow-hidden rounded-xl border bg-background shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1400px] border-collapse">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Клієнт
              </th>

              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Телефон
              </th>

              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Статус
              </th>

              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Дата
              </th>

              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Замовлення
              </th>

              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Сума
              </th>

              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Перевізник
              </th>

              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Тип доставки
              </th>

              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Адреса
              </th>

              <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                №
              </th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <OrdersTableRow
                key={order.id}
                order={order}
                onStatusChange={onStatusChange}
                onOpenDetails={onOpenDetails}
              />
            ))}
          </tbody>
        </table>
      </div>

      <OrdersPagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={onPageChange}
      />

      <OrderDetailsDialog
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onClose={onCloseDetails}
      />
    </div>
  );
}
