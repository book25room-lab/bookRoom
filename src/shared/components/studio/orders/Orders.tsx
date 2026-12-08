"use client";

import { useEffect, useMemo, useState } from "react";

import { toast } from "sonner";

import type { Order, OrderStatus } from "./types";

import { getOrders, updateOrderStatus } from "@shared/firebase/orders";

import { OrdersHeader } from "./ui/OrdersHeader";
import { OrdersTable } from "./ui/OrdersTable";

const ITEMS_PER_PAGE = 8;

export function Orders() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");

  const [currentPage, setCurrentPage] = useState(1);

  const [orders, setOrders] = useState<Order[]>([]);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const firebaseOrders = await getOrders();

        setOrders(firebaseOrders);
      } catch (error) {
        console.error("Failed to load orders:", error);

        setError("Не вдалося завантажити замовлення");

        toast.error("Не вдалося завантажити замовлення");
      } finally {
        setIsLoading(false);
      }
    };

    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        order.customerName.toLowerCase().includes(query) ||
        order.phone.toLowerCase().includes(query) ||
        order.id.toLowerCase().includes(query);

      const matchesStatus = status === "all" || order.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, status]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ITEMS_PER_PAGE),
  );

  const currentOrders = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;

    const end = start + ITEMS_PER_PAGE;

    return filteredOrders.slice(start, end);
  }, [currentPage, filteredOrders]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (value: OrderStatus | "all") => {
    setStatus(value);
    setCurrentPage(1);
  };

  const handleOrderStatusChange = async (
    orderId: string,
    newStatus: OrderStatus,
  ) => {
    const previousOrders = orders;
    const previousSelectedOrder = selectedOrder;

    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: newStatus,
            }
          : order,
      ),
    );

    setSelectedOrder((currentOrder) => {
      if (!currentOrder || currentOrder.id !== orderId) {
        return currentOrder;
      }

      return {
        ...currentOrder,
        status: newStatus,
      };
    });

    try {
      await updateOrderStatus(orderId, newStatus);

      toast.success("Статус замовлення оновлено");
    } catch (error) {
      console.error("Failed to update order status:", error);

      setOrders(previousOrders);
      setSelectedOrder(previousSelectedOrder);

      toast.error("Не вдалося оновити статус замовлення");
    }
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) {
      return;
    }

    setCurrentPage(page);
  };

  return (
    <main className="min-h-full bg-muted/20 p-4 md:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1800px]">
        <OrdersHeader
          search={search}
          status={status}
          onSearchChange={handleSearchChange}
          onStatusChange={handleStatusFilterChange}
        />

        {isLoading ? (
          <div className="flex min-h-[300px] items-center justify-center rounded-xl border bg-background shadow-sm">
            <p className="text-sm text-muted-foreground">
              Завантаження замовлень...
            </p>
          </div>
        ) : error ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border bg-background px-6 text-center shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              ⚠️
            </div>

            <h2 className="text-lg font-semibold">
              Не вдалося завантажити замовлення
            </h2>

            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Перевірте підключення до Firebase та спробуйте оновити сторінку.
            </p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border bg-background px-6 text-center shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              🔍
            </div>

            <h2 className="text-lg font-semibold">Замовлення не знайдено</h2>

            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              За заданими параметрами не знайдено жодного замовлення.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatus("all");
                setCurrentPage(1);
              }}
              className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Скинути фільтри
            </button>
          </div>
        ) : (
          <OrdersTable
            orders={currentOrders}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredOrders.length}
            itemsPerPage={ITEMS_PER_PAGE}
            selectedOrder={selectedOrder}
            onPageChange={handlePageChange}
            onStatusChange={handleOrderStatusChange}
            onOpenDetails={setSelectedOrder}
            onCloseDetails={() => setSelectedOrder(null)}
          />
        )}
      </div>
    </main>
  );
}
