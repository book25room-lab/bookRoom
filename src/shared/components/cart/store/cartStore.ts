"use client";

import { createStore } from "zustand/vanilla";
import { persist } from "zustand/middleware";

import { createZustandContext } from "@shared/utils/create-zustand-context";
import type { CreatedBook } from "@shared/firebase/addBook";

export interface CartItem {
  book: CreatedBook;
  quantity: number;
}

export interface CartStore {
  ownerId: string | null;
  items: CartItem[];

  addToCart: (book: CreatedBook, quantity?: number) => void;

  removeFromCart: (bookId: string) => void;

  updateQuantity: (bookId: string, quantity: number) => void;

  increaseQuantity: (bookId: string) => void;

  decreaseQuantity: (bookId: string) => void;

  clearCart: () => void;
}

interface CartInitState {
  items?: CartItem[];
}

const createCartStore = (initState: CartInitState) =>
  createStore<CartStore>()(
    persist(
      (set) => ({
        items: initState.items ?? [],
        ownerId: null,

        addToCart: (book, quantity = 1) => {
          if (book.stockQuantity <= 0) {
            return;
          }

          const safeQuantity = Math.min(
            Math.max(1, Math.floor(quantity)),
            book.stockQuantity,
          );

          set((state) => {
            const existingItem = state.items.find(
              (item) => item.book.id === book.id,
            );

            if (existingItem) {
              const nextQuantity = Math.min(
                existingItem.quantity + safeQuantity,
                book.stockQuantity,
              );

              return {
                items: state.items.map((item) =>
                  item.book.id === book.id
                    ? {
                        ...item,
                        book,
                        quantity: nextQuantity,
                      }
                    : item,
                ),
              };
            }

            return {
              items: [
                ...state.items,
                {
                  book,
                  quantity: safeQuantity,
                },
              ],
            };
          });
        },

        removeFromCart: (bookId) => {
          set((state) => ({
            items: state.items.filter((item) => item.book.id !== bookId),
          }));
        },

        updateQuantity: (bookId, quantity) => {
          set((state) => ({
            items: state.items
              .map((item) => {
                if (item.book.id !== bookId) {
                  return item;
                }

                const maxQuantity = Math.max(0, item.book.stockQuantity);

                const nextQuantity = Math.min(
                  Math.max(1, Math.floor(quantity)),
                  maxQuantity,
                );

                return {
                  ...item,
                  quantity: nextQuantity,
                };
              })
              .filter((item) => item.book.stockQuantity > 0),
          }));
        },

        increaseQuantity: (bookId) => {
          set((state) => ({
            items: state.items.map((item) => {
              if (item.book.id !== bookId) {
                return item;
              }

              if (item.quantity >= item.book.stockQuantity) {
                return item;
              }

              return {
                ...item,
                quantity: item.quantity + 1,
              };
            }),
          }));
        },

        decreaseQuantity: (bookId) => {
          set((state) => ({
            items: state.items
              .map((item) => {
                if (item.book.id !== bookId) {
                  return item;
                }

                return {
                  ...item,
                  quantity: item.quantity - 1,
                };
              })
              .filter((item) => item.quantity > 0),
          }));
        },

        clearCart: () => {
          set({
            items: [],
          });
        },
      }),
      {
        name: "bookstore-cart",
      },
    ),
  );

export const {
  Provider: CartProvider,
  useStore: useCart,
  useStoreApi: useCartApi,
} = createZustandContext<CartStore, CartInitState>(
  createCartStore,
  "CartContext",
);
