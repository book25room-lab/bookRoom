import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { errResponse, okResponse, type Response } from "@shared/firebase/lib";
import { auth } from "@shared/firebase/clientApp";

export async function signInWithGoogle(): Response<void> {
  const provider = new GoogleAuthProvider();

  try {
    const { user } = await signInWithPopup(auth, provider);

    return okResponse(undefined);
  } catch (e) {
    return errResponse(e);
  }
}
