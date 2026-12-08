import { collection, doc, type Firestore } from "firebase/firestore";
import { COLLECTIONS, createConverter } from "@shared/firebase/lib";
import type { UserDoc, UserModel } from "./types";

const userConverter = createConverter<UserDoc, UserModel>({
  createdAt: (ts) => ts.toDate().toISOString(),
});

export const usersCol = (db: Firestore) =>
  collection(db, COLLECTIONS.USERS).withConverter(userConverter);

export const userDoc = (uid: string, db: Firestore) =>
  doc(db, COLLECTIONS.USERS, uid).withConverter(userConverter);
