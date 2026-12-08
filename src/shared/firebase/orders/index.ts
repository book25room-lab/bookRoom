import {
  writeBatch,
  arrayUnion,
  collection,
  doc,
  getDocs,
  getDoc,
  orderBy,
  onSnapshot,
  where,
  type QueryDocumentSnapshot,
  query,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "@shared/firebase/clientApp";
import type { CartItem } from "@shared/components/cart/types";

export type OrderStatus =
  | "new"
  | "processing"
  | "shipped"
  | "completed"
  | "returned"
  | "cancelled";

export type PaymentMethod = "cash_on_delivery" | "online" | "google_pay" | "apple_pay";

export type DeliveryProvider = "nova-poshta" | "ukr-poshta";

export type DeliveryType = "branch" | "postomat" | "courier";

export interface CreateOrderData {
  items: CartItem[];

  customer: {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    comment: string;
  };

  delivery: {
    provider: DeliveryProvider;
    type: DeliveryType;

    region: string;
    city: string;

    branchNumber: string;
    postomatNumber: string;

    street: string;
    houseNumber: string;
    apartment: string;
  };

  paymentMethod: PaymentMethod;
}

function getDateValue(value: unknown): string {
  if (!value) {
    return new Date().toISOString();
  }

  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate().toISOString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === "string") {
    return value;
  }

  return new Date().toISOString();
}

function getDeliveryProvider(value: unknown): DeliveryProvider | null {
  if (value === "nova-poshta" || value === "ukr-poshta") {
    return value;
  }

  return null;
}

function getDeliveryType(value: unknown): DeliveryType | null {
  if (value === "branch" || value === "postomat" || value === "courier") {
    return value;
  }

  return null;
}

function getOrderStatus(value: unknown): OrderStatus {
  if (
    value === "new" ||
    value === "processing" ||
    value === "shipped" ||
    value === "completed" ||
    value === "returned" ||
    value === "cancelled"
  ) {
    return value;
  }

  return "new";
}

function getPaymentMethod(value: unknown): PaymentMethod {
  if (
    value === "cash_on_delivery" ||
    value === "online" ||
    value === "google_pay" ||
    value === "apple_pay"
  ) {
    return value;
  }

  return "cash_on_delivery";
}

export async function createOrder({
  items,
  customer,
  delivery,
  paymentMethod,
}: CreateOrderData) {
  const user = auth.currentUser;
  if (!user) throw new Error("Увійдіть для оформлення замовлення");
  if (paymentMethod !== "cash_on_delivery") throw new Error("Онлайн-замовлення створюються лише сервером");
  if (!items.length) throw new Error("Кошик порожній");
  items = await Promise.all(items.map(async item => {
    const snapshot = await getDoc(doc(db, "books", item.book.id));
    if (!snapshot.exists() || snapshot.data().isHidden === true) throw new Error(`Книга «${item.book.title}» більше не доступна. Видаліть її з кошика.`);
    const book = { ...snapshot.data(), id: snapshot.id } as typeof item.book;
    if (!Number.isInteger(item.quantity) || item.quantity <= 0 || item.quantity > book.stockQuantity) {
      throw new Error("Недостатньо книг на складі");
    }
    return { book, quantity: item.quantity };
  }));
  const orderItems = items.map((item) => {
    const book = item.book;

    const hasDiscount =
      book.discountPrice > 0 && book.discountPrice < book.price;

    const currentPrice = hasDiscount ? book.discountPrice : book.price;

    return {
      bookId: book.id,
      title: book.title,
      author: book.author,
      image: book.image,

      quantity: item.quantity,

      price: currentPrice,
      regularPrice: book.price,
    };
  });

  const subtotal = items.reduce(
    (sum, item) => sum + item.book.price * item.quantity,
    0,
  );

  const total = items.reduce((sum, item) => {
    const hasDiscount =
      item.book.discountPrice > 0 && item.book.discountPrice < item.book.price;

    const price = hasDiscount ? item.book.discountPrice : item.book.price;

    return sum + price * item.quantity;
  }, 0);

  const discount = subtotal - total;

  const orderData = {
    userId: user.uid,
    items: orderItems,

    subtotal,
    discount,
    total,

    status: "new" as const,

    paymentStatus: "pending",
    deliveryStatus: "pending",

    paymentMethod,

    inventoryApplied: false,

    customer: {
      firstName: customer.firstName,
      lastName: customer.lastName,
      phone: customer.phone,
      email: customer.email,
      comment: customer.comment,
    },

    delivery: {
      provider: delivery.provider,
      type: delivery.type,

      address: {
        region: delivery.region,
        city: delivery.city,

        branchNumber: delivery.branchNumber,
        postomatNumber: delivery.postomatNumber,

        street: delivery.street,
        houseNumber: delivery.houseNumber,
        apartment: delivery.apartment,
      },
    },

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = doc(collection(db, "orders"));
  const batch = writeBatch(db);
  batch.set(docRef, orderData);
  batch.update(doc(db, "users", user.uid), {
    orders: arrayUnion(docRef.id), cart: [], customer, delivery,
    updatedAt: serverTimestamp(),
  });
  await batch.commit();

  return {
    id: docRef.id,
    ...orderData,
  };
}

export async function getOrders() {
  const ordersQuery = query(
    collection(db, "orders"),
    orderBy("createdAt", "desc"),
  );

  const snapshot = await getDocs(ordersQuery);

  return snapshot.docs.map(mapOrder);
}

function mapOrder(document: QueryDocumentSnapshot) {
    const data = document.data();

    const customer =
      data.customer && typeof data.customer === "object" ? data.customer : {};

    const delivery =
      data.delivery && typeof data.delivery === "object" ? data.delivery : {};

    const address =
      delivery.address && typeof delivery.address === "object"
        ? delivery.address
        : {};

    const deliveryProvider = getDeliveryProvider(delivery.provider);

    const deliveryType = getDeliveryType(delivery.type);

    const region = typeof address.region === "string" ? address.region : "";

    const city = typeof address.city === "string" ? address.city : "";

    const branchNumber =
      typeof address.branchNumber === "string" ? address.branchNumber : "";

    const postomatNumber =
      typeof address.postomatNumber === "string" ? address.postomatNumber : "";

    const street = typeof address.street === "string" ? address.street : "";

    const houseNumber =
      typeof address.houseNumber === "string" ? address.houseNumber : "";

    const apartment =
      typeof address.apartment === "string" ? address.apartment : "";

    let deliveryPoint = "";

    if (deliveryType === "branch") {
      deliveryPoint = branchNumber;
    }

    if (deliveryType === "postomat") {
      deliveryPoint = postomatNumber;
    }

    if (deliveryType === "courier") {
      deliveryPoint = [street, houseNumber, apartment ? `кв. ${apartment}` : ""]
        .filter(Boolean)
        .join(", ");
    }

    const items = Array.isArray(data.items)
      ? data.items.map((item) => ({
          id: typeof item.bookId === "string" ? item.bookId : "",

          title: typeof item.title === "string" ? item.title : "",

          author: typeof item.author === "string" ? item.author : "",

          image: typeof item.image === "string" ? item.image : "",

          quantity: typeof item.quantity === "number" ? item.quantity : 0,

          price: typeof item.price === "number" ? item.price : 0,

          regularPrice:
            typeof item.regularPrice === "number"
              ? item.regularPrice
              : typeof item.price === "number"
                ? item.price
                : 0,
        }))
      : [];

    const firstName =
      typeof customer.firstName === "string" ? customer.firstName : "";

    const lastName =
      typeof customer.lastName === "string" ? customer.lastName : "";

    const customerName = [firstName, lastName].filter(Boolean).join(" ");

    return {
      id: document.id,

      customerName,

      phone: typeof customer.phone === "string" ? customer.phone : "",

      email: typeof customer.email === "string" ? customer.email : "",

      comment: typeof customer.comment === "string" ? customer.comment : "",

      status: getOrderStatus(data.status),

      date: getDateValue(data.createdAt),

      items,

      subtotal: typeof data.subtotal === "number" ? data.subtotal : 0,

      discount: typeof data.discount === "number" ? data.discount : 0,

      total: typeof data.total === "number" ? data.total : 0,

      deliveryProvider,
      deliveryType,

      region,
      city,

      branchNumber,
      postomatNumber,

      street,
      houseNumber,
      apartment,

      deliveryPoint,

      paymentMethod: getPaymentMethod(data.paymentMethod),

      paymentStatus:
        typeof data.paymentStatus === "string" ? data.paymentStatus : "pending",

      deliveryStatus:
        typeof data.deliveryStatus === "string"
          ? data.deliveryStatus
          : "pending",
    };

}

export function subscribeUserOrders(
  uid: string,
  onOrders: (orders: ReturnType<typeof mapOrder>[]) => void,
  onError: (error: Error) => void,
) {
  if (auth.currentUser?.uid !== uid) throw new Error("Authentication required");
  // Filter on the server; Firestore rules cannot filter other customers' orders.
  // Sort locally to avoid requiring an additional composite index.
  return onSnapshot(query(collection(db, "orders"), where("userId", "==", uid)), snapshot => {
    const orders = snapshot.docs.map(mapOrder);
    orders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    onOrders(orders);
  }, onError);
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const orderRef = doc(db, "orders", orderId);

  const existing = await getDoc(orderRef);
  if (existing.data()?.paymentMethod === "online") {
    const { paymentRequest } = await import("@shared/payments/client");
    await paymentRequest("/api/orders/status", { orderId, status });
    return;
  }

  await runTransaction(db, async (transaction) => {
    /*
     * 1. Получаем заказ.
     */
    const orderSnapshot = await transaction.get(orderRef);

    if (!orderSnapshot.exists()) {
      throw new Error("Замовлення не знайдено");
    }

    const orderData = orderSnapshot.data();

    const inventoryApplied = orderData.inventoryApplied === true;

    const shouldApplyInventory = status === "completed" && !inventoryApplied;

    const shouldRestoreInventory = status === "returned" && inventoryApplied;

    const shouldUpdateBooks = shouldApplyInventory || shouldRestoreInventory;

    const booksToUpdate: {
      bookRef: ReturnType<typeof doc>;

      stockQuantity: number;
      soldQuantity: number;

      orderedQuantity: number;
    }[] = [];

    if (shouldUpdateBooks) {
      const items = Array.isArray(orderData.items) ? orderData.items : [];

      const quantitiesByBook = new Map<string, number>();

      for (const item of items) {
        const bookId = typeof item.bookId === "string" ? item.bookId : "";

        const quantity = typeof item.quantity === "number" ? item.quantity : 0;

        if (!bookId || !Number.isFinite(quantity) || quantity <= 0) {
          continue;
        }

        quantitiesByBook.set(
          bookId,
          (quantitiesByBook.get(bookId) ?? 0) + quantity,
        );
      }

      /*
       * Сначала читаем ВСЕ книги.
       *
       * Это важно для Firestore transaction:
       * все чтения выполняем до записей.
       */
      for (const [bookId, orderedQuantity] of quantitiesByBook) {
        const bookRef = doc(db, "books", bookId);

        const bookSnapshot = await transaction.get(bookRef);

        if (!bookSnapshot.exists()) {
          // Deleted titles remain in order snapshots but no longer have inventory.
          continue;
        }

        const bookData = bookSnapshot.data();

        const stockQuantity = Math.max(0, Number(bookData.stockQuantity) || 0);

        const soldQuantity = Math.max(0, Number(bookData.soldQuantity) || 0);

        if (shouldApplyInventory && stockQuantity < orderedQuantity) {
          throw new Error(
            `Недостатньо книг "${bookId}" на складі. ` +
              `Доступно: ${stockQuantity}, потрібно: ${orderedQuantity}`,
          );
        }

        if (shouldRestoreInventory && soldQuantity < orderedQuantity) {
          throw new Error(`Некоректний soldQuantity для книги "${bookId}".`);
        }

        booksToUpdate.push({
          bookRef,

          stockQuantity,
          soldQuantity,

          orderedQuantity,
        });
      }
    }

    if (shouldApplyInventory) {
      for (const book of booksToUpdate) {
        transaction.update(book.bookRef, {
          stockQuantity: book.stockQuantity - book.orderedQuantity,

          soldQuantity: book.soldQuantity + book.orderedQuantity,

          updatedAt: serverTimestamp(),
        });
      }
    }

    if (shouldRestoreInventory) {
      for (const book of booksToUpdate) {
        transaction.update(book.bookRef, {
          stockQuantity: book.stockQuantity + book.orderedQuantity,

          soldQuantity: book.soldQuantity - book.orderedQuantity,

          updatedAt: serverTimestamp(),
        });
      }
    }

    transaction.update(orderRef, {
      status,

      updatedAt: serverTimestamp(),

      ...(shouldApplyInventory
        ? {
            inventoryApplied: true,
          }
        : {}),

      ...(shouldRestoreInventory
        ? {
            inventoryApplied: false,
          }
        : {}),
    });
  });
}
