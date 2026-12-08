"use client";

import { Card, CardContent } from "@shared/ui/card";
import { Input } from "@shared/ui/input";
import { Label } from "@shared/ui/label";
import { Textarea } from "@shared/ui/textarea";

import { useCheckout } from "../store/checkoutStore";

export function CheckoutContactForm() {
  const customer = useCheckout((state) => state.customer);
  const setCustomer = useCheckout((state) => state.setCustomer);

  return (
    <Card className="rounded-3xl">
      <CardContent className="space-y-6 p-5 sm:p-6">
        <div>
          <h2 className="text-xl font-semibold">Контактні дані</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Вкажіть дані, за якими з вами можна зв`язатися
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="firstName">Ім`я</Label>

            <Input
              id="firstName"
              placeholder="Іван"
              className="h-11 rounded-xl"
              value={customer.firstName}
              onChange={(event) =>
                setCustomer({
                  firstName: event.target.value,
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lastName">Прізвище</Label>

            <Input
              id="lastName"
              placeholder="Петренко"
              className="h-11 rounded-xl"
              value={customer.lastName}
              onChange={(event) =>
                setCustomer({
                  lastName: event.target.value,
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Номер телефону</Label>

            <Input
              id="phone"
              type="tel"
              placeholder="+380 67 123 45 67"
              className="h-11 rounded-xl"
              value={customer.phone}
              onChange={(event) =>
                setCustomer({
                  phone: event.target.value,
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>

            <Input
              id="email"
              type="email"
              placeholder="example@gmail.com"
              className="h-11 rounded-xl"
              value={customer.email}
              onChange={(event) =>
                setCustomer({
                  email: event.target.value,
                })
              }
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="comment">
            Коментар до замовлення
            <span className="ml-1 text-muted-foreground">(необов`язково)</span>
          </Label>

          <Textarea
            id="comment"
            placeholder="Наприклад: зателефонувати перед доставкою..."
            rows={4}
            className="resize-none rounded-xl"
            value={customer.comment}
            onChange={(event) =>
              setCustomer({
                comment: event.target.value,
              })
            }
          />
        </div>
      </CardContent>
    </Card>
  );
}
