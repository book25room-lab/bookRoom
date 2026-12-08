import type { Metadata } from "next";
import {
  ThemeProvider,
  AuthProvider,
  TooltipProvider,
  UserProvider,
} from "@app/providers";
import { LandingLayout } from "@app/layouts/Landing";
import { geistSans, geistMono } from "@app/styles/fonts";

import "@app/styles/globals.css";
import { CartProvider } from "@shared/components/cart/store/cartStore";
import { CheckoutProvider } from "@shared/components/checkout/store/checkoutStore";
import { UserStoreProvider } from "@entities/user";

export const metadata: Metadata = {
  title: "Книжкова кімната",
  icons: { icon: "/images/brand/book-room.svg", shortcut: "/images/brand/book-room.svg" },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider>
          <TooltipProvider>
            <UserStoreProvider>
              <CartProvider initState={{}}>
                <CheckoutProvider initState={{}}>
                  <AuthProvider>
                  <LandingLayout>{children}</LandingLayout>
                  </AuthProvider>
                </CheckoutProvider>
              </CartProvider>
            </UserStoreProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
