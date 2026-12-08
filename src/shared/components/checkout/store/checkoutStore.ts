"use client";

import { createStore } from "zustand/vanilla";
import { persist } from "zustand/middleware";

import { createZustandContext } from "@shared/utils/create-zustand-context";

export type PaymentMethod = "cash_on_delivery" | "online";

export type DeliveryProvider = "nova-poshta" | "ukr-poshta";

export type DeliveryType = "branch" | "postomat" | "courier";

export interface CheckoutCustomer {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  comment: string;
}

export interface CheckoutDelivery {
  provider: DeliveryProvider;
  type: DeliveryType;

  region: string;
  city: string;

  branchNumber: string;
  postomatNumber: string;

  street: string;
  houseNumber: string;
  apartment: string;
}

export interface CheckoutStore {
  customer: CheckoutCustomer;
  delivery: CheckoutDelivery;
  paymentMethod: PaymentMethod;

  setCustomer: (customer: Partial<CheckoutCustomer>) => void;

  setDeliveryType: (type: DeliveryType) => void;

  setDeliveryProvider: (provider: DeliveryProvider) => void;

  setDeliveryAddress: (address: Partial<CheckoutDelivery>) => void;

  setPaymentMethod: (paymentMethod: PaymentMethod) => void;

  resetCheckout: () => void;
}

export interface CheckoutInitState {
  customer?: Partial<CheckoutCustomer>;
  delivery?: Partial<CheckoutDelivery>;
  paymentMethod?: PaymentMethod;
}

const DEFAULT_CUSTOMER: CheckoutCustomer = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  comment: "",
};

const DEFAULT_DELIVERY: CheckoutDelivery = {
  provider: "nova-poshta",
  type: "branch",

  region: "",
  city: "",

  branchNumber: "",
  postomatNumber: "",

  street: "",
  houseNumber: "",
  apartment: "",
};

const createCheckoutStore = (initState: CheckoutInitState) =>
  createStore<CheckoutStore>()(
    persist(
      (set) => ({
        customer: {
          ...DEFAULT_CUSTOMER,
          ...initState.customer,
        },

        delivery: {
          ...DEFAULT_DELIVERY,
          ...initState.delivery,
        },

        paymentMethod: initState.paymentMethod ?? "cash_on_delivery",

        setCustomer: (customer) => {
          set((state) => ({
            customer: {
              ...state.customer,
              ...customer,
            },
          }));
        },

        setDeliveryType: (type) => {
          set((state) => ({
            delivery: {
              ...state.delivery,
              type,
            },
          }));
        },

        setDeliveryProvider: (provider) => {
          set((state) => ({
            delivery: {
              ...state.delivery,
              provider,
            },
          }));
        },

        setDeliveryAddress: (address) => {
          set((state) => ({
            delivery: {
              ...state.delivery,
              ...address,
            },
          }));
        },

        setPaymentMethod: (paymentMethod) => {
          set({
            paymentMethod,
          });
        },

        resetCheckout: () => {
          set({
            customer: {
              ...DEFAULT_CUSTOMER,
            },

            delivery: {
              ...DEFAULT_DELIVERY,
            },

            paymentMethod: "cash_on_delivery",
          });
        },
      }),
      {
        name: "bookstore-checkout",
        version: 1,
        migrate: (persisted) => ({ ...(persisted as CheckoutStore), paymentMethod: "cash_on_delivery" as const }),
      },
    ),
  );

export const {
  Provider: CheckoutProvider,
  useStore: useCheckout,
  useStoreApi: useCheckoutApi,
} = createZustandContext<CheckoutStore, CheckoutInitState>(
  createCheckoutStore,
  "CheckoutContext",
);
