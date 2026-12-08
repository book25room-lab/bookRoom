"use client";

import React, { createContext, useContext, useState } from "react";
import { useStore as useZustand } from "zustand";
import type { StoreApi } from "zustand/vanilla";

type ProviderProps<InitState> = InitState extends undefined
  ? { children: React.ReactNode }
  : { children: React.ReactNode; initState: InitState };

type BaseStoreFactory<S> = () => StoreApi<S>;
type StoreFactoryWithInitialState<InitState, S> = (
  initState: InitState,
) => StoreApi<S>;

type StoreFactory<InitState, S> = InitState extends undefined
  ? BaseStoreFactory<S>
  : StoreFactoryWithInitialState<InitState, S>;

export const createZustandContext = <S, InitState = undefined>(
  createStoreFactory: StoreFactory<InitState, S>,
  name: string = "ZustandContext",
) => {
  type Store = StoreApi<S>;
  const Context = createContext<Store | undefined>(undefined);

  const Provider: React.FC<ProviderProps<InitState>> = (props) => {
    const [store] = useState<Store>(() => {
      if ("initState" in props) return createStoreFactory(props.initState);

      return (createStoreFactory as BaseStoreFactory<S>)();
    });
    return <Context.Provider value={store}>{props.children}</Context.Provider>;
  };

  function useStore<R>(selector: (s: S) => R): R {
    const store = useContext(Context);
    if (!store) {
      throw new Error(
        `useStore must be used within the corresponding Provider (${name})`,
      );
    }
    return useZustand(store, selector);
  }

  function useStoreApi(): Store {
    const store = useContext(Context);
    if (!store) {
      throw new Error(
        `useStoreApi must be used within the corresponding Provider (${name})`,
      );
    }
    return store;
  }

  return { Provider, useStore, useStoreApi, Context } as const;
};
