import { useCallback } from "react";
import { signOut as signOutPrimitive } from "./api";
import { useUserStore } from "@entities/user";

export const useSignOut = () => {
  const setLoading = useUserStore((s) => s.setLoading);
  const isLoading = useUserStore((s) => s.isLoading);

  const signOut = useCallback(async () => {
    if (isLoading) return;
    setLoading(true);
    await signOutPrimitive();
    window.location.reload();
  }, [isLoading, setLoading]);

  return signOut;
};
