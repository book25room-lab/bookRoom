import type { CreatedBook } from "@shared/firebase/addBook";

export type CartItem = {
  book: CreatedBook;
  quantity: number;
};

export type CartState = {
  items: CartItem[];
};

export type CartActions = {
  addToCart: (book: CreatedBook, quantity?: number) => void;
  removeFromCart: (bookId: string) => void;
  increaseQuantity: (bookId: string) => void;
  decreaseQuantity: (bookId: string) => void;
  updateQuantity: (bookId: string, quantity: number) => void;
  clearCart: () => void;
};

export type CartStore = CartState & CartActions;

export type CartInitState = Partial<CartState>;
