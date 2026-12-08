import {
  getDoc,
  serverTimestamp,
  setDoc,
  type Firestore,
} from "firebase/firestore";
import { db as clientDB } from "@shared/firebase/clientApp";
import { errResponse, okResponse } from "@shared/firebase/lib";
import { userDoc } from "./_refs";
import { type User } from "../model";

type CreateUserParams = Pick<User, "id" | "email" | "displayName" | "photoURL">;

export const createUser = async (
  params: CreateUserParams,
  db: Firestore = clientDB,
) => {
  try {
    const { email, displayName, photoURL, id } = params;
    const ref = userDoc(id, db);
    const snap = await getDoc(ref);

    if (snap.exists()) throw new Error("User is already exists");

    await setDoc(ref, {
      id,
      email,
      phoneNumber: null,
      displayName,
      photoURL,
      defaultAddressId: null,
      wishlist: [],
      cart: [],
      orders: [],

      createdAt: serverTimestamp(),
    });
    return okResponse(undefined);
  } catch (e) {
    return errResponse(e);
  }
};
