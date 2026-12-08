export type OrderStatus =
  | "new"
  | "processing"
  | "shipped"
  | "completed"
  | "returned"
  | "cancelled";

export type DeliveryProvider = "nova-poshta" | "ukr-poshta";

export type DeliveryType = "branch" | "postomat" | "courier";

export type PaymentMethod = "cash_on_delivery" | "online" | "google_pay" | "apple_pay";

export type PaymentStatus = "pending" | "paid" | "failed";

export type DeliveryStatus = "pending" | "shipped" | "delivered";

export type OrderItem = {
  id: string;

  title: string;
  author: string;
  image: string;

  quantity: number;

  price: number;
  regularPrice: number;
};

export type Order = {
  id: string;

  customerName: string;

  phone: string;
  email: string;
  comment: string;

  status: OrderStatus;

  date: string;

  items: OrderItem[];

  subtotal: number;
  discount: number;
  total: number;

  deliveryProvider: DeliveryProvider | null;

  deliveryType: DeliveryType | null;

  region: string;
  city: string;

  branchNumber: string;
  postomatNumber: string;

  street: string;
  houseNumber: string;
  apartment: string;

  deliveryPoint: string;

  paymentMethod: PaymentMethod;

  paymentStatus: string;
  deliveryStatus: string;
};
