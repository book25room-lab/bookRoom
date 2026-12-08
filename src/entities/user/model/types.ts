import { z } from "zod";

export const UserSchema = z.object({
  id: z.string(),
  email: z.string(),
  phoneNumber: z.string().nullable().default(null),
  displayName: z.string(),
  photoURL: z.string().nullable(),
  wishlist: z.array(z.string()),
  defaultAddressId: z.string().nullable(),

  createdAt: z.string(),
  isAdmin: z.boolean(),
});

export type User = z.infer<typeof UserSchema>;
