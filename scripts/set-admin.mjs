import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { PRIMARY_ADMIN_UID } from "../src/shared/firebase/admin-policy.mjs";

// Deliberately requires a project: never mutate the default staging project by mistake.
const projectId = process.argv[2];
if (!projectId) {
  console.error("Usage: npm run firebase:set-admin -- book25-d8d0d");
  process.exit(1);
}

try {
  const auth = getAuth(initializeApp({ projectId, credential: applicationDefault() }));
  const target = await auth.getUser(PRIMARY_ADMIN_UID);
  if (target.disabled) throw new Error("The target Firebase Authentication account is disabled.");
  // Read all users before changing roles. Preserve unrelated custom claims.
  const otherAdmins = [];
  let pageToken;
  do {
    const page = await auth.listUsers(1000, pageToken);
    otherAdmins.push(...page.users.filter(user => user.uid !== target.uid && user.customClaims?.admin === true));
    pageToken = page.pageToken;
  } while (pageToken);
  for (const user of otherAdmins) {
    const claims = { ...user.customClaims };
    delete claims.admin;
    await auth.setCustomUserClaims(user.uid, claims);
    await auth.revokeRefreshTokens(user.uid);
    console.log(`Removed admin claim: ${user.uid}`);
  }
  await auth.setCustomUserClaims(target.uid, { ...target.customClaims, admin: true });
  console.log(`Admin assigned: ${target.uid} in ${projectId}. Sign out and sign in again.`);
} catch (error) {
  console.error("Admin assignment failed:", error instanceof Error ? error.message : "Unknown error");
  process.exitCode = 1;
}
