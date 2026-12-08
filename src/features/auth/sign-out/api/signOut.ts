import { auth } from "@shared/firebase/clientApp";
import { errResponse, okResponse, type Response } from "@shared/firebase/lib";

export async function signOut(): Response<void> {
  try {
    await auth.signOut();
    return okResponse(undefined);
  } catch (e) {
    return errResponse(e);
  }
}
