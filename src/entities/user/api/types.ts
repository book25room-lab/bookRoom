import type { ToModel } from "@shared/firebase/lib";
import type { Timestamp } from "firebase/firestore";

export type UserDoc = {
  email: string;
  phoneNumber: string | null;
  displayName: string;
  photoURL: string | null;
  createdAt: Timestamp;
  wishlist: string[];
  cart: import("@shared/components/cart/types").CartItem[];
  orders: string[];
  defaultAddressId: string | null;
};

export type UserModel = ToModel<
  UserDoc,
  {
    createdAt: string;
  }
>;
