"use client";

import { Building2, Check, House, Truck } from "lucide-react";

import { Card, CardContent } from "@shared/ui/card";
import { Input } from "@shared/ui/input";
import { Label } from "@shared/ui/label";

import { useCheckout } from "../store/checkoutStore";

export function DeliveryAddress() {
  const delivery = useCheckout((state) => state.delivery);

  const setDeliveryType = useCheckout((state) => state.setDeliveryType);

  const setDeliveryAddress = useCheckout((state) => state.setDeliveryAddress);

  return (
    <Card className="rounded-3xl">
      <CardContent className="space-y-6 p-5 sm:p-6">
        <div>
          <h2 className="text-xl font-semibold">Адреса доставки</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Вкажіть адресу отримання замовлення
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {/* Відділення */}
          <button
            type="button"
            onClick={() => setDeliveryType("branch")}
            className={`relative flex min-h-[130px] flex-col items-start justify-between rounded-2xl border-2 p-5 text-left transition-all ${
              delivery.type === "branch"
                ? "border-neutral-400 bg-black text-white shadow-sm"
                : "border-neutral-700 bg-neutral-800 text-white hover:border-neutral-600 hover:bg-neutral-700"
            }`}
          >
            <div className="flex w-full items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-neutral-700">
                <Building2 className="h-5 w-5" />
              </div>

              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                  delivery.type === "branch"
                    ? "border-white bg-white text-black"
                    : "border-neutral-300 bg-transparent"
                }`}
              >
                {delivery.type === "branch" && <Check className="h-4 w-4" />}
              </div>
            </div>

            <div>
              <p className="font-semibold">Відділення</p>

              <p
                className={`mt-1 text-xs ${
                  delivery.type === "branch"
                    ? "text-neutral-300"
                    : "text-muted-foreground"
                }`}
              >
                Отримання у відділенні
              </p>
            </div>
          </button>

          {/* Поштомат */}
          <button
            type="button"
            onClick={() => setDeliveryType("postomat")}
            className={`relative flex min-h-[130px] flex-col items-start justify-between rounded-2xl border-2 p-5 text-left transition-all ${
              delivery.type === "postomat"
                ? "border-neutral-400 bg-black text-white shadow-sm"
                : "border-neutral-700 bg-neutral-800 text-white hover:border-neutral-600 hover:bg-neutral-700"
            }`}
          >
            <div className="flex w-full items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-neutral-700">
                <House className="h-5 w-5" />
              </div>

              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                  delivery.type === "postomat"
                    ? "border-white bg-white text-black"
                    : "border-neutral-300 bg-transparent"
                }`}
              >
                {delivery.type === "postomat" && <Check className="h-4 w-4" />}
              </div>
            </div>

            <div>
              <p className="font-semibold">Поштомат</p>

              <p
                className={`mt-1 text-xs ${
                  delivery.type === "postomat"
                    ? "text-neutral-300"
                    : "text-muted-foreground"
                }`}
              >
                Отримання у поштоматі
              </p>
            </div>
          </button>

          {/* Кур'єр */}
          <button
            type="button"
            onClick={() => setDeliveryType("courier")}
            className={`relative flex min-h-[130px] flex-col items-start justify-between rounded-2xl border-2 p-5 text-left transition-all ${
              delivery.type === "courier"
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
                  delivery.type === "courier"
                    ? "border-white bg-white text-black"
                    : "border-neutral-300 bg-transparent"
                }`}
              >
                {delivery.type === "courier" && <Check className="h-4 w-4" />}
              </div>
            </div>

            <div>
              <p className="font-semibold">Кур`єр</p>

              <p
                className={`mt-1 text-xs ${
                  delivery.type === "courier"
                    ? "text-neutral-300"
                    : "text-muted-foreground"
                }`}
              >
                Доставка за адресою
              </p>
            </div>
          </button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="region">Область</Label>

          <Input
            id="region"
            className="h-11 rounded-xl"
            placeholder="Львівська"
            value={delivery.region}
            onChange={(event) =>
              setDeliveryAddress({
                region: event.target.value,
              })
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="city">Місто</Label>

          <Input
            id="city"
            className="h-11 rounded-xl"
            placeholder="Львів"
            value={delivery.city}
            onChange={(event) =>
              setDeliveryAddress({
                city: event.target.value,
              })
            }
          />
        </div>

        {delivery.type === "branch" && (
          <div className="space-y-2">
            <Label htmlFor="branchNumber">Вкажіть номер відділення</Label>

            <Input
              id="branchNumber"
              className="h-11 rounded-xl"
              placeholder="Вкажіть номер відділення"
              inputMode="numeric"
              value={delivery.branchNumber}
              onChange={(event) =>
                setDeliveryAddress({
                  branchNumber: event.target.value,
                })
              }
            />
          </div>
        )}

        {delivery.type === "postomat" && (
          <div className="space-y-2">
            <Label htmlFor="postomatNumber">Вкажіть номер поштомату</Label>

            <Input
              id="postomatNumber"
              className="h-11 rounded-xl"
              placeholder="Вкажіть номер поштомату"
              inputMode="numeric"
              value={delivery.postomatNumber}
              onChange={(event) =>
                setDeliveryAddress({
                  postomatNumber: event.target.value,
                })
              }
            />
          </div>
        )}

        {delivery.type === "courier" && (
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="street">Вулиця</Label>

              <Input
                id="street"
                className="h-11 rounded-xl"
                placeholder="Наприклад, Хрещатик"
                value={delivery.street}
                onChange={(event) =>
                  setDeliveryAddress({
                    street: event.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="houseNumber">Номер будинку</Label>

              <Input
                id="houseNumber"
                className="h-11 rounded-xl"
                placeholder="10"
                inputMode="numeric"
                value={delivery.houseNumber}
                onChange={(event) =>
                  setDeliveryAddress({
                    houseNumber: event.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2 sm:col-span-3">
              <Label htmlFor="apartment">
                Номер квартири
                <span className="ml-1 text-muted-foreground">
                  (необов`язково)
                </span>
              </Label>

              <Input
                id="apartment"
                className="h-11 rounded-xl"
                placeholder="25"
                inputMode="numeric"
                value={delivery.apartment}
                onChange={(event) =>
                  setDeliveryAddress({
                    apartment: event.target.value,
                  })
                }
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
