import { isAdminUser } from "@shared/firebase/admin-policy.mjs";
import type { User } from "firebase/auth";

type TokenData = {
  token: string;
  isAdmin: boolean;
};

export const getTokenDataFromUser = async (user: User): Promise<TokenData> => {
  const idTokenResult = await user.getIdTokenResult();

  return {
    token: idTokenResult.token,
    isAdmin: isAdminUser({ uid: user.uid, admin: idTokenResult.claims.admin }),
  };
};
