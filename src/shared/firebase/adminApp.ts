import "server-only";

import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { isAdminUser } from "./admin-policy.mjs";

export function getAdminAuth() {
  const name = "book25-server";
  const app = getApps().find(app => app.name === name) ?? initializeApp({
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  }, name);
  return getAuth(app);
}

export async function verifyAdminToken(token?: string) {
  if (!token) return false;
  try {
    // Verify the signature, issuer, audience and expiry; never trust a decoded JWT.
    // Public-key verification does not require a service-account private key.
    return isAdminUser(await getAdminAuth().verifyIdToken(token));
  } catch {
    return false;
  }
}
