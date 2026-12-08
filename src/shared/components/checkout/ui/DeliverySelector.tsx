"use client";

import { Check, Truck } from "lucide-react";

import { Card, CardContent } from "@shared/ui/card";

import { useCheckout } from "../store/checkoutStore";

export function DeliverySelector() {
  const selectedProvider = useCheckout((state) => state.delivery.provider);

  const setDeliveryProvider = useCheckout((state) => state.setDeliveryProvider);

  return (
    <Card className="rounded-3xl">
      <CardContent className="space-y-6 p-5 sm:p-6">
        <div>
          <h2 className="text-xl font-semibold">Спосіб доставки</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Оберіть зручний для вас спосіб отримання замовлення
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Нова Пошта */}
          <button
            type="button"
            onClick={() => setDeliveryProvider("nova-poshta")}
            className={`relative flex min-h-[130px] flex-col items-start justify-between rounded-2xl border-2 p-5 text-left transition-all ${
              selectedProvider === "nova-poshta"
                ? "border-neutral-400 bg-black text-white shadow-sm"
                : "border-neutral-700 bg-neutral-800 text-white hover:border-neutral-600 hover:bg-neutral-700"
            }`}
          >
            <div className="flex w-full items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-neutral-700">
                <Truck className="h-5 w-5" />
              </div>

              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                  selectedProvider === "nova-poshta"
                    ? "border-white bg-white text-black"
                    : "border-neutral-300 bg-transparent"
                }`}
              >
                {selectedProvider === "nova-poshta" && (
                  <Check className="h-4 w-4" />
                )}
              </div>
            </div>

            <div>
              <p className="font-semibold">Нова Пошта</p>

              <p
                className={`mt-1 text-xs ${
                  selectedProvider === "nova-poshta"
                    ? "text-neutral-300"
                    : "text-muted-foreground"
                }`}
              >
                Відділення або поштомат
              </p>
            </div>
          </button>

          {/* Укрпошта */}
          <button
            type="button"
            onClick={() => setDeliveryProvider("ukr-poshta")}
            className={`relative flex min-h-[130px] flex-col items-start justify-between rounded-2xl border-2 p-5 text-left transition-all ${
              selectedProvider === "ukr-poshta"
                ? "border-neutral-400 bg-black text-white shadow-sm"
                : "border-neutral-700 bg-neutral-800 text-white hover:border-neutral-600 hover:bg-neutral-700"
            }`}
          >
            <div className="flex w-full items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-neutral-700">
                <Truck className="h-5 w-5" />
              </div>

              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                  selectedProvider === "ukr-poshta"
                    ? "border-white bg-white text-black"
                    : "border-neutral-300 bg-transparent"
                }`}
              >
                {selectedProvider === "ukr-poshta" && (
                  <Check className="h-4 w-4" />
                )}
              </div>
            </div>

            <div>
              <p className="font-semibold">Укрпошта</p>

              <p
                className={`mt-1 text-xs ${
                  selectedProvider === "ukr-poshta"
                    ? "text-neutral-300"
                    : "text-muted-foreground"
                }`}
              >
                Відділення Укрпошти
              </p>
            </div>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
