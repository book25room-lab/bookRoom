"use client";

import { createZustandContext } from "@shared/utils/create-zustand-context";
import { createUserStore, type UserStore } from "../model";

export const {
  Provider: UserStoreProvider,
  useStore: useUserStore,
  useStoreApi: useUserStoreApi,
} = createZustandContext<UserStore>(() => {
  return createUserStore();
}, "UserStore");
