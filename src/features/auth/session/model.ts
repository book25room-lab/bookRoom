"use client";

import { useEffect } from "react";
import { getTokenDataFromUser, setToken, removeToken } from "./lib";
import {
  createUser,
  getUserById,
  USER_NOT_FOUND_ERROR_MSG,
  useUserStore,
} from "@entities/user";
import { onIdTokenChanged } from "./api";

export const useSessionListener = () => {
  const setUser = useUserStore((s) => s.setUser);
  const setLoading = useUserStore((s) => s.setLoading);

  useEffect(() => {
    const unsubscribe = onIdTokenChanged(async (user) => {
      if (!user) {
        removeToken();
        setUser(null);
        setLoading(false);
        return;
      }

      const [appUser, error] = await getUserById(user.uid);

      if (!appUser && error === USER_NOT_FOUND_ERROR_MSG) {
        await createUser({
          id: user.uid,
          email: user.email as string,
          displayName: user.displayName as string,
          photoURL: user.photoURL,
        });
        const [appUser] = await getUserById(user.uid);
        if (appUser) {
          const { token, isAdmin } = await getTokenDataFromUser(user);
          setUser({ ...appUser, isAdmin });
          setToken(token);
          setLoading(false);
        }
      } else if (appUser) {
        const { token, isAdmin } = await getTokenDataFromUser(user);
        setUser({ ...appUser, isAdmin });
        setToken(token);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, [setLoading, setUser]);
};
