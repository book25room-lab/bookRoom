import { useUserStore } from "@entities/user";
import { useCallback } from "react";
import { signInWithGoogle } from "./api";

export const useSignIn = () => {
  const setLoading = useUserStore((s) => s.setLoading);
  const isLoading = useUserStore((s) => s.isLoading);

  const signIn = useCallback(async () => {
    if (isLoading) return;
    setLoading(true);
    await signInWithGoogle();
    setLoading(false);
  }, [isLoading, setLoading]);

  return signIn;
};
