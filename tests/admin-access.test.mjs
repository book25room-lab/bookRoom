import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PRIMARY_ADMIN_UID, isAdminUser } from "../src/shared/firebase/admin-policy.mjs";

test("only the reserved UID with a boolean admin claim is accepted", () => {
  assert.equal(isAdminUser({ uid: PRIMARY_ADMIN_UID, admin: true }), true);
  for (const user of [null, undefined, {}, { uid: PRIMARY_ADMIN_UID },
    { uid: PRIMARY_ADMIN_UID, admin: false }, { uid: PRIMARY_ADMIN_UID, admin: "true" },
    { uid: "another-user", admin: true }]) assert.equal(isAdminUser(user), false);
});

test("deployed rule sources reserve the same admin UID", () => {
  for (const file of ["firestore.rules", "storage.rules"]) {
    const rules = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    assert.ok(rules.includes(`request.auth.uid == "${PRIMARY_ADMIN_UID}"`));
    assert.ok(rules.includes("request.auth.token.admin == true"));
  }
});
