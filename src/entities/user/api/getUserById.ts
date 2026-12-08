import { getDoc, type Firestore } from "firebase/firestore";
import { db as clientDB } from "@shared/firebase/clientApp";
import { errResponse, okResponse, type Response } from "@shared/firebase/lib";
import { UserSchema, type User } from "../model";
import { userDoc } from "./_refs";

export const USER_NOT_FOUND_ERROR_MSG = "User not found";

export async function getUserById(
  uid: string,
  db: Firestore = clientDB,
): Response<User> {
  try {
    const snap = await getDoc(userDoc(uid, db));
    if (!snap.exists()) return errResponse(new Error(USER_NOT_FOUND_ERROR_MSG));

    const parsed = UserSchema.safeParse({
      ...snap.data(),
      isAdmin: false,
    });

    if (!parsed.success) return errResponse(new Error(parsed.error.message));

    return okResponse(parsed.data);
  } catch (e) {
    return errResponse(e);
  }
}
