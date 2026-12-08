"use client";

import { useEffect } from "react";
import { FirebaseError } from "firebase/app";
import { onIdTokenChanged } from "firebase/auth";
import { doc, runTransaction, serverTimestamp, updateDoc } from "firebase/firestore";
import { toast } from "sonner";
import { auth, db } from "@shared/firebase/clientApp";
import { getUserById, useUserStore } from "@entities/user";
import { useCartApi, type CartItem } from "@shared/components/cart/store/cartStore";
import { useCheckoutApi } from "@shared/components/checkout/store/checkoutStore";
import { getTokenDataFromUser, setToken, removeToken } from "@features/auth/session/lib";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setUser = useUserStore(s => s.setUser);
  const setLoading = useUserStore(s => s.setLoading);
  const cart = useCartApi();
  const checkout = useCheckoutApi();
  useEffect(() => {
    let version = 0;
    let stopCart: (() => void) | undefined;
    let pending = Promise.resolve();
    const unsubscribe = onIdTokenChanged(auth, async firebaseUser => {
      const current = ++version;
      stopCart?.();
      setLoading(true);
      setUser(null);
      removeToken();
      try {
        if (!firebaseUser) {
          if (cart.getState().ownerId) {
            cart.setState({ items: [], ownerId: null });
            checkout.getState().resetCheckout();
          }
          return;
        }
        const uid = firebaseUser.uid;
        const previous = cart.getState();
        const guestItems = previous.ownerId === null ? previous.items : [];
        // Keep the guest/current cart intact if Firestore rejects profile loading.
        // Clear another account's data immediately when switching accounts.
        if (previous.ownerId !== null && previous.ownerId !== uid) {
          cart.setState({ items: [], ownerId: uid });
        }
        checkout.getState().resetCheckout();
        const ref = doc(db, "users", uid);
        const data = await runTransaction(db, async transaction => {
          const snapshot = await transaction.get(ref);
          const existing = snapshot.data();
          const items: CartItem[] = Array.isArray(existing?.cart) ? existing.cart : [];
          for (const item of guestItems) {
            const found = items.find(i => i.book.id === item.book.id);
            if (found) found.quantity = Math.min(found.quantity + item.quantity, item.book.stockQuantity);
            else items.push(item);
          }
          const profile = {
            id: uid, email: firebaseUser.email ?? "",
            phoneNumber: firebaseUser.phoneNumber ?? null,
            displayName: firebaseUser.displayName ?? existing?.displayName ?? "",
            photoURL: firebaseUser.photoURL, cart: items,
            updatedAt: serverTimestamp(),
            ...(!snapshot.exists() ? { createdAt: serverTimestamp(), wishlist: [], defaultAddressId: null, orders: [] } : {}),
          };
          transaction.set(ref, profile, { merge: true });
          return { ...profile, customer: existing?.customer, delivery: existing?.delivery };
        });
        if (current !== version) return;
        cart.setState({ items: data.cart, ownerId: uid });
        checkout.getState().setCustomer({
          firstName: firebaseUser.displayName?.split(" ")[0] ?? "",
          email: firebaseUser.email ?? "",
          ...data.customer,
          ...(firebaseUser.phoneNumber ? { phone: firebaseUser.phoneNumber } : {}),
        });
        if (data.delivery) checkout.getState().setDeliveryAddress(data.delivery);
        const [profile, error] = await getUserById(uid);
        if (!profile) throw new Error(error ?? "Profile unavailable");
        const token = await getTokenDataFromUser(firebaseUser);
        if (current !== version) return;
        await setToken(token.token);
        if (current !== version) return;
        setUser({ ...profile, isAdmin: token.isAdmin });
        stopCart = cart.subscribe((state, previousState) => {
          if (state.items === previousState.items || state.ownerId !== uid) return;
          // Serialize writes so rapid quantity changes cannot overwrite newer data.
          const items = JSON.parse(JSON.stringify(state.items));
          pending = pending.then(async () => {
            if (auth.currentUser?.uid === uid) await updateDoc(ref, { cart: items, updatedAt: serverTimestamp() });
          }).catch(() => { toast.error("Не вдалося зберегти кошик. Перевірте з’єднання."); });
        });
      } catch (error) {
        if (current === version) {
          const denied = error instanceof FirebaseError && error.code === "permission-denied";
          console.error("Firebase profile initialization failed", error);
          toast.error(denied
            ? "Firestore відхилив доступ до профілю. Перевірте опубліковані правила та налаштування проєкту."
            : "Не вдалося завантажити профіль. Оновіть сторінку та спробуйте ще раз.");
        }
      } finally {
        if (current === version) setLoading(false);
      }
    });
    return () => { ++version; unsubscribe(); stopCart?.(); };
  }, [cart, checkout, setLoading, setUser]);
  return <>{children}</>;
}
