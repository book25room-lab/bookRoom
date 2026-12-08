import { createStore } from "zustand/vanilla";
import type { User } from "./types";

type UserStoreState = {
  user: User | null;
  isLoading: boolean;
};

type UserStoreActions = {
  setUser: (user: User | null) => void;
  setLoading: (value: boolean) => void;
};

export type UserStore = UserStoreState & UserStoreActions;

const DEFAULT_STATE: UserStoreState = {
  isLoading: true,
  user: null,
};

export const createUserStore = () => {
  return createStore<UserStore>()((set) => ({
    ...DEFAULT_STATE,
    setUser: (user) => {
      set(() => ({ user }));
    },
    setLoading: (isLoading) => {
      set(() => ({ isLoading }));
    },
  }));
};
