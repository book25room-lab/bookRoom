"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@entities/user";
import { Spinner } from "@shared/ui/spinner";

export function AdminGuard({ children }: { children: ReactNode }) {
  const user = useUserStore(s => s.user);
  const loading = useUserStore(s => s.isLoading);
  const router = useRouter();
  useEffect(() => {
    if (!loading && !user?.isAdmin) router.replace("/");
  }, [loading, user?.isAdmin, router]);
  if (loading) return <div className="flex justify-center p-12" role="status" aria-label="Завантаження"><Spinner /></div>;
  if (!user?.isAdmin) return null;
  return children;
}
