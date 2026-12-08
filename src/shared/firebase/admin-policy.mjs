export const PRIMARY_ADMIN_UID = "Z4KA2u48vHTJXviwF8b0fY62MF23";

/** @param {{ uid?: string, admin?: unknown } | null | undefined} user */
export function isAdminUser(user) {
  return user?.uid === PRIMARY_ADMIN_UID && user?.admin === true;
}
