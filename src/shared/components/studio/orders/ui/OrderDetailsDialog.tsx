import {
  CreditCard,
  Mail,
  MapPin,
  Package,
  Phone,
  Truck,
  User,
  X,
} from "lucide-react";

import { paymentLabels } from "@shared/payments/client";
import { PaymentAdminActions } from "@shared/payments/PaymentAdminActions";
import type { Order } from "../types";

type Props = {
  order: Order | null;
  open: boolean;
  onClose: () => void;
};

const formatPrice = (price: number) => `${price.toLocaleString("uk-UA")} ₴`;

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));

function getDeliveryName(order: Order) {
  if (order.deliveryProvider === "nova-poshta") {
    return "Нова пошта";
  }

  if (order.deliveryProvider === "ukr-poshta") {
    return "Укрпошта";
  }

  return "Не вказано";
}

function getDeliveryTypeName(order: Order) {
  if (order.deliveryType === "branch") {
    return "Відділення";
  }

  if (order.deliveryType === "postomat") {
    return "Поштомат";
  }

  if (order.deliveryType === "courier") {
    return "Кур'єр";
  }

  return "Не вказано";
}

function getPaymentName(order: Order) {
  if (order.paymentMethod === "online") return "Онлайн (LiqPay)";
  if (order.paymentMethod === "cash_on_delivery") {
    return "Оплата при отриманні";
  }

  if (order.paymentMethod === "google_pay") {
    return "Google Pay";
  }

  if (order.paymentMethod === "apple_pay") {
    return "Apple Pay";
  }

  return "Не вказано";
}

function getPaymentStatusName(status: string) { return paymentLabels[status] ?? "Очікує оплати"; }

function getDeliveryStatusName(status: string) {
  if (status === "shipped") {
    return "Відправлено";
  }

  if (status === "delivered") {
    return "Отримано";
  }

  return "Очікує";
}

function getDeliveryAddress(order: Order) {
  const location = [order.region, order.city].filter(Boolean).join(", ");

  if (order.deliveryType === "branch") {
    return [
      location,
      order.branchNumber ? `Відділення №${order.branchNumber}` : "",
    ]
      .filter(Boolean)
      .join(", ");
  }

  if (order.deliveryType === "postomat") {
    return [
      location,
      order.postomatNumber ? `Поштомат №${order.postomatNumber}` : "",
    ]
      .filter(Boolean)
      .join(", ");
  }

  if (order.deliveryType === "courier") {
    const address = [
      order.street,
      order.houseNumber,
      order.apartment ? `кв. ${order.apartment}` : "",
    ]
      .filter(Boolean)
      .join(", ");

    return [location, address].filter(Boolean).join(", ");
  }

  return location || "Не вказано";
}

export function OrderDetailsDialog({ order, open, onClose }: Props) {
  if (!open || !order) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-3xl overflow-hidden rounded-xl border bg-background shadow-xl">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold">Замовлення №{order.id}</h2>

            <p className="text-sm text-muted-foreground">
              {formatDate(order.date)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Закрити"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-5">
          <div className="mb-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                <User className="h-4 w-4 text-muted-foreground" />
                Покупець
              </div>

              <p className="font-medium">{order.customerName}</p>

              <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-4 w-4" />
                {order.phone}
              </div>

              {order.email && (
                <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  {order.email}
                </div>
              )}
            </div>

            <div className="rounded-lg border p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                <Truck className="h-4 w-4 text-muted-foreground" />
                Доставка
              </div>

              <p className="font-medium">{getDeliveryName(order)}</p>

              <p className="mt-1 text-sm text-muted-foreground">
                {getDeliveryTypeName(order)}
              </p>

              <div className="mt-3 flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />

                <p className="text-sm">{getDeliveryAddress(order)}</p>
              </div>

              <p className="mt-3 text-sm">
                Статус доставки:{" "}
                <span className="font-medium">
                  {getDeliveryStatusName(order.deliveryStatus)}
                </span>
              </p>
            </div>
          </div>

          <div className="mb-5 rounded-lg border p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              Оплата
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Спосіб оплати</p>

                <p className="mt-1 text-sm font-medium">
                  {getPaymentName(order)}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Статус оплати</p>

                <p className="mt-1 text-sm font-medium">
                  {getPaymentStatusName(order.paymentStatus)}
                  {order.paymentMethod === "online" && <PaymentAdminActions orderId={order.id} />}
                </p>
              </div>
            </div>
          </div>

          {order.comment && (
            <div className="mb-5 rounded-lg border p-4">
              <p className="mb-2 text-sm font-medium">Коментар</p>

              <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                {order.comment}
              </p>
            </div>
          )}

          <div className="mb-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Package className="h-4 w-4" />
              Товари
            </h3>

            <div className="overflow-hidden rounded-lg border">
              {order.items.map((item, index) => (
                <div
                  key={item.id}
                  className={[
                    "flex items-center justify-between gap-4 p-4",
                    index !== order.items.length - 1 ? "border-b" : "",
                  ].join(" ")}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-16 w-11 shrink-0 rounded object-cover"
                      />
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {item.title}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.author}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.quantity} шт. × {formatPrice(item.price)}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="text-sm font-semibold">
                      {formatPrice(item.quantity * item.price)}
                    </span>

                    {item.regularPrice > item.price && (
                      <p className="mt-1 text-xs text-muted-foreground line-through">
                        {formatPrice(item.quantity * item.regularPrice)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-muted/40 p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Сума без знижки</span>

                <span>{formatPrice(order.subtotal)}</span>
              </div>

              {order.discount > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Знижка</span>

                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}

              <div className="flex items-center justify-between border-t pt-3">
                <span className="font-medium">Загальна сума</span>

                <span className="text-xl font-bold">
                  {formatPrice(order.total)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
