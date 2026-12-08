import { ChevronDown, Eye, MapPin } from "lucide-react";

import type { Order, OrderStatus } from "../types";

type Props = {
  order: Order;

  onStatusChange: (orderId: string, status: OrderStatus) => void;

  onOpenDetails: (order: Order) => void;
};

const STATUS_OPTIONS: {
  value: OrderStatus;
  label: string;
}[] = [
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

const STATUS_CLASSES: Record<OrderStatus, string> = {
  new: "border-blue-500/20 bg-blue-500/10 text-blue-600",

  processing: "border-yellow-500/20 bg-yellow-500/10 text-yellow-600",

  shipped: "border-purple-500/20 bg-purple-500/10 text-purple-600",

  completed: "border-green-500/20 bg-green-500/10 text-green-600",

  returned: "border-orange-500/20 bg-orange-500/10 text-orange-600",

  cancelled: "border-red-500/20 bg-red-500/10 text-red-600",
};

const formatPrice = (price: number) => `${price.toLocaleString("uk-UA")} ₴`;

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));

function getDeliveryProviderName(order: Order) {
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

function getDeliveryAddress(order: Order) {
  if (order.deliveryType === "courier") {
    return [
      order.region,
      order.city,
      order.street,
      order.houseNumber,
      order.apartment ? `кв. ${order.apartment}` : "",
    ]
      .filter(Boolean)
      .join(", ");
  }

  return [order.region, order.city].filter(Boolean).join(", ");
}

function getDeliveryNumber(order: Order) {
  if (order.deliveryType === "branch") {
    return order.branchNumber || "—";
  }

  if (order.deliveryType === "postomat") {
    return order.postomatNumber || "—";
  }

  return "—";
}

export function OrdersTableRow({
  order,
  onStatusChange,
  onOpenDetails,
}: Props) {
  return (
    <tr className="border-b transition-colors last:border-0 hover:bg-muted/30">
      <td className="px-5 py-4">
        <div>
          <p className="font-medium">{order.customerName}</p>

          <p className="mt-1 text-xs text-muted-foreground">
            Замовлення №{order.id}
          </p>
        </div>
      </td>

      <td className="px-5 py-4">
        <span className="text-sm">{order.phone}</span>
      </td>

      <td className="px-5 py-4">
        <div className="relative inline-block">
          <select
            value={order.status}
            onChange={(event) =>
              onStatusChange(order.id, event.target.value as OrderStatus)
            }
            className={[
              "h-9 appearance-none rounded-lg border px-3 pr-9 text-sm font-medium outline-none transition-colors",
              STATUS_CLASSES[order.status],
            ].join(" ")}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" />
        </div>
      </td>

      <td className="px-5 py-4">
        <span className="text-sm">{formatDate(order.date)}</span>
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div>
            <p className="text-sm font-medium">
              {order.items.length}{" "}
              {order.items.length === 1 ? "позиція" : "позицій"}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {order.items.reduce((sum, item) => sum + item.quantity, 0)} шт.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetails(order)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Переглянути замовлення"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </td>

      <td className="px-5 py-4">
        <div>
          <span className="font-semibold">{formatPrice(order.total)}</span>

          {order.discount > 0 && (
            <p className="mt-1 text-xs text-green-600">
              Знижка {formatPrice(order.discount)}
            </p>
          )}
        </div>
      </td>

      <td className="px-5 py-4">
        {order.deliveryProvider === "nova-poshta" ? (
          <div className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-red-600 text-[9px] font-black text-white">
              НП
            </span>

            <span className="text-sm font-medium">
              {getDeliveryProviderName(order)}
            </span>
          </div>
        ) : order.deliveryProvider === "ukr-poshta" ? (
          <div className="inline-flex items-center gap-2 rounded-lg border border-yellow-500/30 bg-yellow-400/10 px-3 py-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-yellow-400 text-[9px] font-black text-white">
              УП
            </span>

            <span className="text-sm font-medium">
              {getDeliveryProviderName(order)}
            </span>
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">Не вказано</span>
        )}
      </td>

      <td className="px-5 py-4">
        <span className="text-sm">{getDeliveryTypeName(order)}</span>
      </td>

      <td className="px-5 py-4">
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />

          <span className="max-w-[240px] text-sm">
            {getDeliveryAddress(order) || "—"}
          </span>
        </div>
      </td>

      <td className="px-5 py-4">
        <span className="text-sm font-medium">{getDeliveryNumber(order)}</span>
      </td>
    </tr>
  );
}
