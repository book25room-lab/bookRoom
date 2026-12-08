import { SESSION_COOKIE_NAME } from "@shared/firebase/lib";
import { deleteCookie, setCookie } from "cookies-next";

export const setToken = async (token: string) => {
  await setCookie(SESSION_COOKIE_NAME, token, {
    path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 3600,
  });
};

export const removeToken = async () => {
  await deleteCookie(SESSION_COOKIE_NAME, { path: "/" });
};
