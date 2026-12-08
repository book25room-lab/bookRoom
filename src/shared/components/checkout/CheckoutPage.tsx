import {
  CheckoutSummary,
  CheckoutContactForm,
  DeliverySelector,
  DeliveryAddress,
  CheckoutFooter,
} from "@shared/components/checkout";

import { PaymentSelector } from "./ui/PaymentSelector";

export default function CheckoutPage() {
  return (
    <main className="min-h-screen">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Оформлення замовлення
          </h1>

          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Заповніть контактні дані та оберіть спосіб доставки
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <div className="space-y-6">
            <CheckoutContactForm />

            <DeliverySelector />

            <DeliveryAddress />

            <PaymentSelector />
          </div>

          <div className="space-y-6 lg:sticky lg:top-6">
            <CheckoutSummary />

            <CheckoutFooter />
          </div>
        </div>
      </div>
    </main>
  );
}
