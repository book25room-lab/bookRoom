"use client";

import { useUserStore } from "@entities/user";
import { useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import Image from "next/image";
import { Toaster } from "sonner";

import { Layout } from "@shared/ui/layout";
import { SidebarProvider } from "@shared/ui/sidebar";

import { Sidebar } from "./ui/Sidebar";
import { UserDropdownMenu } from "./ui/UserDropdownMenu";
import { SidebarTrigger } from "./ui/SidebarTrigger";
import { HomeFooter } from "@shared/components/homePage/ui/HomeFooter";
import { BookSearch } from "@shared/components/bookSearch/BookSearch";
import { useCart } from "@shared/components/cart/store/cartStore";

type Props = {
  children?: React.ReactNode;
};

export const LandingLayout: React.FC<Props> = ({ children }) => {
  const isAdmin = useUserStore(s => s.user?.isAdmin === true);
  const cartQuantity = useCart(s => s.items.reduce((sum, item) => sum + item.quantity, 0));
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <SidebarProvider defaultOpen={isSidebarOpen}>
      <Toaster position="bottom-right" />

      <Layout
        headerClassName="justify-between"
        renderHeader={
          <>
            <div className="flex items-center justify-center gap-1.5">
              {isAdmin && <SidebarTrigger
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              />}

              <Link href="/" aria-label="Книжкова кімната — головна" className="flex shrink-0 items-center gap-2">
                <Image src="/images/brand/book-room.svg" alt="" width={52} height={52} className="h-11 w-11 sm:h-13 sm:w-13" />

                <span className="hidden text-base font-bold leading-tight sm:block lg:text-lg">
                  Книжкова<br />кімната
                </span>
              </Link>
            </div>

            <div className="flex flex-1 items-center justify-center">
              <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
                <div className="relative ml-auto max-w-xl flex-1">
                  <BookSearch />
                </div>

                <Link
                  href="/cart"
                  aria-label={`Кошик. Кількість товарів: ${cartQuantity}`}
                  className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-neutral-200 transition hover:bg-neutral-800 hover:text-white"
                >
                  <ShoppingBag className="h-5 w-5" />
                  {cartQuantity > 0 && (
                    <span aria-hidden="true" className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-700 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-background">
                      {cartQuantity > 99 ? "99+" : cartQuantity}
                    </span>
                  )}
                </Link>
              </div>

              <Link href="/about" className="mr-3 shrink-0 text-xs font-medium underline-offset-4 hover:underline sm:mr-5 sm:text-sm">Про нас</Link>
              <UserDropdownMenu />
            </div>
          </>
        }
      >
        {isAdmin && <Sidebar />}

        {children}
        <HomeFooter />
      </Layout>
    </SidebarProvider>
  );
};
